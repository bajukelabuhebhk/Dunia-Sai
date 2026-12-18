#!/usr/bin/env node
/*
 * Run after adding or changing any file:  node tools/kemas-kini.mjs
 *
 * 1. Adds the Dunia Sai home button and app manifest to every game in /app/<id>/index.html (once).
 * 2. Validates Single Source of Truth across shared/js/config.js, catalog.json, shared/js/lesen-lib.js,
 *    /app/<id>/ folders, and /img/ covers so no drift reaches production (ready for 30+ games).
 * 3. Checks Cloudflare Pages file-size safety (warns > 15 MiB, blocks >= 24.5 MiB hard ceiling).
 * 4. Writes per-game manifests (/app/<id>/manifest-files.json) AND root /files.json.
 * 5. Updates VERSION in /sw.js so installed PWAs pick up changed files incrementally.
 * 6. Regenerates the live catalog table inside README.md (between CATALOG:START / CATALOG:END).
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MARK = '<!-- dunia-sai -->';
const OLD_SNIPPET = `${MARK}<link rel="manifest" href="/manifest.json"><script src="/shared/js/balik.js" defer></script>`;
const SNIPPET = `${MARK}<link rel="manifest" href="/manifest.json"><script src="/shared/js/ds-cloud-license.js"></script><script src="/shared/js/balik.js" defer></script>`;
const WARN_BYTES = 15 * 1024 * 1024;       // 15 MiB early warning threshold
const HARD_LIMIT_BYTES = 24.5 * 1024 * 1024; // Cloudflare Pages 25 MiB hard ceiling safety stop

// Same list as .assetsignore, plus files the service worker handles itself
const ignore = new Set(
  readFileSync(join(ROOT, '.assetsignore'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
);
for (const f of ['files.json', 'manifest-files.json', 'sw.js', '_headers', '_redirects', '_routes.json', '.assetsignore', 'package.json']) {
  ignore.add(f);
}
// The owner's pages are never cached by buyers' apps; /pantau-app is its own Pages project
ignore.add('pantau');
ignore.add('pantau-app');

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const abs = join(dir, name);
    const rel = relative(ROOT, abs).split(sep).join('/');
    if (ignore.has(rel) || ignore.has(name) || name === '.DS_Store') continue;
    if (statSync(abs).isDirectory()) walk(abs, out);
    else out.push(rel);
  }
  return out;
}

// The URL Cloudflare serves a file at: folders end in /, .html is dropped
function urlOf(rel) {
  let p = '/' + rel.split('/').map(encodeURIComponent).join('/');
  if (p.endsWith('/index.html')) return p.slice(0, -10);
  if (p.endsWith('.html')) return p.slice(0, -5);
  return p;
}

function loadPortalState() {
  const ctx = {
    console, Uint8Array, Int32Array, Uint16Array, Float64Array, Date, Math, JSON, Object, Array, Number, String, RegExp, Error, TypeError, Set,
    encodeURIComponent,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  };
  ctx.self = ctx;
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(ROOT, 'shared/js/lesen-lib.js'), 'utf8'), ctx);
  vm.runInContext(readFileSync(join(ROOT, 'shared/js/config.js'), 'utf8'), ctx);
  const catalog = JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8'));
  return { DS: ctx.DS, KJL2: ctx.KJL2, catalog };
}

// 1. Home button + Cloud/Offline license engine in each game
const games = readdirSync(join(ROOT, 'app')).filter((d) => existsSync(join(ROOT, 'app', d, 'index.html'))).sort();
for (const id of games) {
  const file = join(ROOT, 'app', id, 'index.html');
  const html = readFileSync(file, 'utf8');
  if (html.includes(SNIPPET)) continue;
  if (html.includes(OLD_SNIPPET)) {
    writeFileSync(file, html.replace(OLD_SNIPPET, SNIPPET));
    console.log(`↑ enjin lesen cloud/offline ditambah: app/${id}/`);
    continue;
  }
  if (html.includes(MARK)) continue;
  const at = html.search(/<\/head>/i);
  if (at < 0) throw new Error(`app/${id}/index.html has no </head>`);
  writeFileSync(file, html.slice(0, at) + SNIPPET + html.slice(at));
  console.log(`+ butang 🏠 & enjin lesen ditambah: app/${id}/`);
}

// 2. Single Source of Truth validation (config.js <-> catalog.json <-> lesen-lib.js <-> disk)
const { DS, KJL2, catalog } = loadPortalState();
const ssotErrors = [];
const dsIds = new Set(DS.GAMES.map((g) => g.id));
const catById = new Map(catalog.games.map((g) => [g.id, g]));

for (const dirId of games) {
  if (!dsIds.has(dirId)) ssotErrors.push(`Folder app/${dirId}/ wujud tetapi tiada dalam shared/js/config.js (DS.GAMES)`);
}
for (const g of DS.GAMES) {
  if (!existsSync(join(ROOT, 'app', g.id, 'index.html'))) {
    ssotErrors.push(`config.js menyenaraikan '${g.id}' tetapi app/${g.id}/index.html tidak wujud`);
  }
  const imgRel = String(g.img || '').replace(/^\//, '').split('?')[0];
  if (!imgRel || !existsSync(join(ROOT, imgRel))) {
    ssotErrors.push(`Gambar kulit '${g.img}' bagi '${g.id}' tidak wujud`);
  }
  const cg = catById.get(g.id);
  if (!cg) {
    ssotErrors.push(`'${g.id}' wujud dalam config.js tetapi tiada dalam catalog.json`);
  } else {
    if (Math.abs((g.price || 0) - (cg.priceRM || 0)) > 0.001) {
      ssotErrors.push(`Percanggahan harga '${g.id}': config.js=${g.price} vs catalog.json=${cg.priceRM}`);
    }
    const p1 = g.portal || 'cilik';
    const p2 = cg.portal || 'cilik';
    if (p1 !== p2) {
      ssotErrors.push(`Percanggahan portal '${g.id}': config.js='${p1}' vs catalog.json='${p2}'`);
    }
  }
  if (g.lic && g.lic.pk2 && !KJL2.GAMES[g.lic.pk2]) {
    ssotErrors.push(`Slot PK2 #${g.lic.pk2} bagi '${g.id}' tiada dalam shared/js/lesen-lib.js (KJL2.GAMES)`);
  }
}
for (const cg of catalog.games) {
  if (!dsIds.has(cg.id)) ssotErrors.push(`'${cg.id}' wujud dalam catalog.json tetapi tiada dalam config.js`);
}
const kidsCount = DS.GAMES.filter((g) => (g.portal || 'cilik') === 'cilik').length;
const teenCount = DS.GAMES.filter((g) => (g.portal || 'cilik') === 'remaja').length;
if (catalog.bundle.totalCatalogCount !== DS.GAMES.length) {
  ssotErrors.push(`catalog.json totalCatalogCount=${catalog.bundle.totalCatalogCount} != DS.GAMES.length=${DS.GAMES.length}`);
}
if (catalog.bundle.kidsCatalogCount != null && catalog.bundle.kidsCatalogCount !== kidsCount) {
  ssotErrors.push(`catalog.json kidsCatalogCount=${catalog.bundle.kidsCatalogCount} != ${kidsCount}`);
}
if (catalog.bundle.teenCatalogCount != null && catalog.bundle.teenCatalogCount !== teenCount) {
  ssotErrors.push(`catalog.json teenCatalogCount=${catalog.bundle.teenCatalogCount} != ${teenCount}`);
}
if (ssotErrors.length) {
  console.error('❌ RALAT KESELARASAN KATALOG (Single Source of Truth):');
  for (const e of ssotErrors) console.error('   - ' + e);
  process.exit(1);
}

// 3. Walk files, enforce Cloudflare Pages size limits, and build files.json + per-game manifests
const list = { core: { files: {}, bytes: 0 }, games: {} };
for (const id of games) list.games[id] = { files: {}, bytes: 0 };

const sizeWarnings = [];
const sizeErrors = [];
for (const rel of walk(ROOT)) {
  const buf = readFileSync(join(ROOT, rel));
  if (buf.length >= HARD_LIMIT_BYTES) {
    sizeErrors.push({ rel, bytes: buf.length });
  } else if (buf.length >= WARN_BYTES) {
    sizeWarnings.push({ rel, bytes: buf.length });
  }
  const hash = createHash('sha256').update(buf).digest('hex').slice(0, 12);
  const m = rel.match(/^app\/([^/]+)\//);
  const group = m && list.games[m[1]] ? list.games[m[1]] : list.core;
  group.files[urlOf(rel)] = hash;
  group.bytes += buf.length;
}

const mib = (n) => (n / 1048576).toFixed(2) + ' MiB';
if (sizeErrors.length) {
  console.error('❌ RALAT HAD SAIZ CLOUDFLARE PAGES (melebihi 24.5 MiB / had keras 25 MiB):');
  for (const item of sizeErrors) console.error(`   - ${item.rel}: ${mib(item.bytes)}`);
  process.exit(1);
}

// Per-game modular manifest (/app/<id>/manifest-files.json)
for (const id of games) {
  const g = list.games[id];
  const gVer = createHash('sha256').update(JSON.stringify(g.files)).digest('hex').slice(0, 10);
  const manifest = {
    id,
    version: gVer,
    bytes: g.bytes,
    fileCount: Object.keys(g.files).length,
    files: g.files,
  };
  writeFileSync(join(ROOT, 'app', id, 'manifest-files.json'), JSON.stringify(manifest, null, 1) + '\n');
}

// Root files.json + sw.js VERSION
const swPath = join(ROOT, 'sw.js');
const sw = readFileSync(swPath, 'utf8');
const swCode = sw.replace(/const VERSION = '[^']*';/, '');
const version = createHash('sha256').update(JSON.stringify(list) + swCode).digest('hex').slice(0, 10);
writeFileSync(join(ROOT, 'files.json'), JSON.stringify({ version, ...list }, null, 1) + '\n');

const next = sw.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`);
if (next === sw && !sw.includes(`'${version}'`)) throw new Error('VERSION line not found in sw.js');
writeFileSync(swPath, next);

// 4. Auto-sync README.md catalog section (between <!-- CATALOG:START --> and <!-- CATALOG:END -->)
const readmePath = join(ROOT, 'README.md');
if (existsSync(readmePath)) {
  const readme = readFileSync(readmePath, 'utf8');
  const startTag = '<!-- CATALOG:START -->';
  const endTag = '<!-- CATALOG:END -->';
  const sIdx = readme.indexOf(startTag);
  const eIdx = readme.indexOf(endTag);
  if (sIdx >= 0 && eIdx > sIdx) {
    const usedSlots = DS.GAMES.map((g) => g.lic && g.lic.pk2).filter(Boolean);
    const maxSlot = Math.max(14, ...usedSlots);
    const freeSlotsCount = Math.max(0, 32 - maxSlot);
    const totalBytes = list.core.bytes + Object.values(list.games).reduce((a, g) => a + g.bytes, 0);
    const rows = DS.GAMES.map((g) => {
      const stats = list.games[g.id] || { files: {}, bytes: 0 };
      const portalLbl = (g.portal || 'cilik') === 'remaja' ? 'Zon Remaja (`/remaja/`)' : 'Laman Cilik (`/`)';
      const slotLbl = g.lic && g.lic.pk2 ? `#${g.lic.pk2}` : 'Percuma';
      const priceLbl = g.price === 0 ? 'Percuma' : g.sekali ? `Bonus ${g.sekali}` : g.hargaLabel || DS.rm(g.price);
      const packLbl = g.pakej ? 'Pakej RM50' : g.sekali ? 'Bonus RM50' : g.price === 0 ? 'Percuma Selamanya' : 'Berasingan';
      return `| **${g.name}** (\`${g.id}\`) | ${portalLbl} | ${g.age} | ${slotLbl} | ${priceLbl} | ${packLbl} | ${g.free} | ${(stats.bytes / 1048576).toFixed(1)} MB (${Object.keys(stats.files).length} fail) |`;
    });
    const warnLine = sizeWarnings.length
      ? `\n> ⚠️ **Amaran Saiz Fail (> 15 MiB, had keras Cloudflare 25 MiB):** ${sizeWarnings.map((w) => `\`${w.rel}\` (${mib(w.bytes)})`).join(', ')}.\n`
      : '';
    const block = [
      startTag,
      `_Dijana automatik daripada \`shared/js/config.js\` & \`catalog.json\` oleh \`node tools/kemas-kini.mjs\` (cutoff: **${DS.catalogCutoffLabelMs}** · SW \`${version}\`)._`,
      '',
      `- **Jumlah Katalog Ekosistem:** **${DS.GAMES.length} permainan** (${kidsCount} di *Laman Cilik* \`/\` + ${teenCount} di *Zon Remaja* \`/remaja/\`).`,
      `- **Pakej Lengkap Laman Cilik:** **${DS.PAKEJ.name} · ${DS.rm(DS.PAKEJ.price)}** (nilai asal ${DS.rm(DS.pakejWorth(DS.PAKEJ))}, 5 peranti sekeluarga, + bonus *Street Venture* + 4 game percuma selamanya).`,
      `- **Kapasiti Slot \`PK2\` (32-bit):** Slot aktif sehingga \`#${maxSlot}\` (**${freeSlotsCount} slot kosong \`#${maxSlot + 1}–#32\`** sedia untuk game baharu).`,
      `- **Jumlah Saiz Aset Diterbitkan:** ${(totalBytes / 1048576).toFixed(1)} MB (teras ${(list.core.bytes / 1048576).toFixed(1)} MB + ${games.length} folder permainan).`,
      warnLine,
      '| Permainan (`id`) | Portal | Umur | Slot PK2 | Harga | Status Pakej | Had Demo | Saiz Offline |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      ...rows,
      endTag,
    ].join('\n');
    const updatedReadme = readme.slice(0, sIdx) + block + readme.slice(eIdx + endTag.length);
    writeFileSync(readmePath, updatedReadme);
  }
}

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
console.log(`✓ Semakan Single Source of Truth LULUS (${DS.GAMES.length} game: ${kidsCount} Laman Cilik + ${teenCount} Zon Remaja)`);
console.log(`files.json: core ${Object.keys(list.core.files).length} fail (${mb(list.core.bytes)})`);
for (const id of games) console.log(`  ${id}: ${Object.keys(list.games[id].files).length} fail (${mb(list.games[id].bytes)})`);
console.log(`sw.js VERSION = ${version}`);
if (sizeWarnings.length) {
  console.warn('⚠️ AMARAN SAIZ FAIL (> 15 MiB — hampir had keras 25 MiB Cloudflare Pages):');
  for (const w of sizeWarnings) console.warn(`   - ${w.rel}: ${mib(w.bytes)}`);
}
