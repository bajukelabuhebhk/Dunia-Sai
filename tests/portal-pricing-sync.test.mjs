import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { FOUNDERS_LIMIT, SCHOOL_HOLIDAY_PROMO_END, buildCatalog } from '../servers/lesen-core/catalog.js';

const ROOT = new URL('..', import.meta.url).pathname;

function checkInlineScripts(relPath) {
  const html = readFileSync(join(ROOT, relPath), 'utf8');
  const re = /<script(?![^>]*\bsrc=)(?![^>]*type=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  let count = 0;
  while ((m = re.exec(html)) !== null) {
    new vm.Script(m[1], { filename: `${relPath}#script${++count}` });
  }
  return { html, count };
}

test('Portal JS files and inline scripts have zero syntax errors', () => {
  new vm.Script(readFileSync(join(ROOT, 'site.js'), 'utf8'), { filename: 'site.js' });
  new vm.Script(readFileSync(join(ROOT, 'shared/js/config.js'), 'utf8'), { filename: 'shared/js/config.js' });
  assert.ok(checkInlineScripts('app/index.html').count >= 1);
  assert.ok(checkInlineScripts('remaja/index.html').count >= 1);
  assert.ok(checkInlineScripts('promo/template.html').count >= 1);
});

test('config.js, catalog.json, and lesen-core/catalog.js pricing ladder stay strictly synced', () => {
  const ctx = { encodeURIComponent };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(ROOT, 'shared/js/config.js'), 'utf8'), ctx);
  const DS = ctx.DS;
  const json = JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8'));
  const apiFounders = buildCatalog({ foundersSold: 0, nowMs: Date.parse('2026-12-20T00:00:00+08:00') });
  const apiStd = buildCatalog({ foundersSold: FOUNDERS_LIMIT, nowMs: Date.parse('2027-01-15T00:00:00+08:00') });

  assert.equal(DS.FOUNDERS_LIMIT, FOUNDERS_LIMIT);
  assert.equal(DS.SCHOOL_HOLIDAY_PROMO_END, SCHOOL_HOLIDAY_PROMO_END);
  assert.equal(DS.PAKEJ.price * 100, apiFounders.plans.pakej_semua_founders.priceSen);
  assert.equal(DS.PAKEJ.regularPrice * 100, apiStd.plans.pakej_semua_std.priceSen);
  assert.equal(json.bundle.regularPriceRM, 80);
  assert.equal(json.bundle.foundersLimit, 49);

  assert.equal(DS.PAS_CUTI.price * 100, apiFounders.plans.pas_cuti.priceSen);
  assert.equal(DS.PAS_CUTI.promoDurationDays, apiFounders.plans.pas_cuti.durationDays);
  assert.equal(DS.PAS_CUTI.regularDurationDays, apiStd.plans.pas_cuti.durationDays);
  assert.equal(json.holidayPass.priceRM, 10);
  assert.equal(json.holidayPass.promoEndsAt, SCHOOL_HOLIDAY_PROMO_END);

  const cilik = DS.COMBOS.find((c) => c.id === 'kombo_cilik');
  const keluarga = DS.COMBOS.find((c) => c.id === 'kombo_keluarga');
  assert.equal(cilik.price * 100, apiFounders.plans.kombo_cilik_founders.priceSen);
  assert.equal(cilik.regularPrice * 100, apiStd.plans.kombo_cilik_std.priceSen);
  assert.equal(keluarga.price * 100, apiFounders.plans.kombo_keluarga_founders.priceSen);
  assert.equal(keluarga.regularPrice * 100, apiStd.plans.kombo_keluarga_std.priceSen);

  const sekolah = DS.PAKEJ_TEMA.find((p) => p.id === 'sekolah');
  const stem = DS.PAKEJ_TEMA.find((p) => p.id === 'stem');
  assert.equal(Math.round(sekolah.price * 100), apiFounders.plans.pakej_rendah.priceSen);
  assert.ok(sekolah.games.includes('taman-sekata'));
  assert.equal(Math.round(stem.price * 100), apiFounders.plans.pakej_stem.priceSen);
  assert.ok(stem.games.includes('robot-rumble-3d'));
});

test('Portal pages wire DSCloud, live Founders UI, Instant DuitNow QR, and async activation', () => {
  const idx = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const app = readFileSync(join(ROOT, 'app/index.html'), 'utf8');
  const rem = readFileSync(join(ROOT, 'remaja/index.html'), 'utf8');
  const promo = readFileSync(join(ROOT, 'promo/template.html'), 'utf8');

  for (const [name, html] of [['index.html', idx], ['app/index.html', app], ['remaja/index.html', rem], ['promo/template.html', promo]]) {
    assert.ok(html.includes('/shared/js/ds-cloud-license.js'), `${name} must load ds-cloud-license.js`);
  }

  for (const planId of ['semua', 'kombo_cilik', 'kombo_keluarga', 'pas_cuti', 'tadika', 'jawi', 'sekolah', 'stem', 'kotakcilik', 'robot3d', 'custom', 'tanya']) {
    assert.ok(idx.includes(`data-plan-id="${planId}"`), `index.html missing data-plan-id="${planId}"`);
  }
  assert.ok(idx.includes('id="founders-live-count"'));
  assert.ok(idx.includes('id="qr-start-btn"'));
  assert.ok(idx.includes('id="qr-pay-view"'));
  assert.ok(idx.includes('id="qr-success-view"'));

  assert.ok(app.includes('activateAsync'));
  assert.ok(app.includes('deactivateCode'));
  assert.ok(rem.includes('activateAsync'));
  assert.ok(rem.includes('createQrOrder'));
  assert.ok(rem.includes('claimQrOrder'));
  assert.ok(rem.includes('deactivateCode'));
});
