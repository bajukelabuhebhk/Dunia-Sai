/*
 * One paste unlocks every game a code is good for.
 * Supports BOTH modern Cloudflare D1 short codes (DS-... via DSCloud offline Ed25519 tokens)
 * and legacy offline PK2-/v1 codes. Needs ds-cloud-license.js (optional), lesen-lib.js, and config.js.
 */
(function (global) {
  const DS = global.DS;

  // The licence text in a paste (DS-... short code, PK2-, v1, or whole WhatsApp message)
  function pick(text) {
    if (global.DSCloud) {
      const ds = global.DSCloud.extractCode(text);
      if (ds) return ds;
    }
    return (global.KJL2 && global.KJL2.find(text)) || (global.KJL && global.KJL.extract(text)) || String(text || '').trim();
  }

  // Same rules as the game's own checkLicence()
  function checkFor(game, text) {
    const L = game.lic;
    if (!L) return { ok: false, reason: 'other-game' };  // free game, no code
    try {
      const pk2 = global.KJL2 && global.KJL2.find(text);
      if (pk2) {
        if (!L.pk2) return { ok: false, reason: 'not-in-bundle' };
        return global.KJL2.verify(pk2, L.pk2, DS.LICENCE_KEYS, [], global.nacl);
      }
      if (!L.v1) return { ok: false, reason: 'other-game' };
      return global.KJL.verify(text, L.v1, DS.LICENCE_KEYS, [], global.nacl, !!L.pk1);
    } catch (e) {
      return { ok: false, reason: 'error' };
    }
  }

  function read(key) { try { return global.localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, v) { try { global.localStorage.setItem(key, v); return true; } catch (e) { return false; } }

  // Is this game's full version open on this device? (Cloud Ed25519 offline token OR legacy PK2/v1)
  function isFull(game) {
    if (!game || !game.lic) return true;  // free game
    if (global.DSCloud && game.lic.pk2 && global.DSCloud.hasGame(game.lic.pk2)) return true;
    const t = read(game.lic.store);
    return !!t && checkFor(game, t).ok;
  }

  // Synchronous legacy PK2/v1 activation
  function activate(text) {
    const code = pick(text);
    const out = { unlocked: [], already: [], reason: null };
    const writtenStores = new Set();
    let firstFail = null;
    for (const g of DS.GAMES) {
      const r = checkFor(g, code);
      if (!r.ok) { if (!firstFail || r.reason === 'signature' || r.reason === 'blocked') firstFail = r.reason; continue; }
      if (g.lic && writtenStores.has(g.lic.store)) { out.unlocked.push(g); continue; }
      if (isFull(g)) { out.already.push(g); continue; }
      if (g.lic && write(g.lic.store, r.text)) {
        writtenStores.add(g.lic.store);
        out.unlocked.push(g);
      }
    }
    if (!out.unlocked.length && !out.already.length) out.reason = firstFail || 'format';
    return out;
  }

  // Unified async activation: handles DS-... short codes via Cloudflare D1 + falls back to PK2-/v1
  async function activateAsync(text) {
    const dsCode = global.DSCloud && global.DSCloud.extractCode(text);
    if (dsCode) {
      const before = new Set(DS.GAMES.filter((g) => g.lic && isFull(g)).map((g) => g.id));
      const res = await global.DSCloud.activateCode(dsCode);
      if (!res.ok) {
        return { unlocked: [], already: [], reason: res.error || 'error', message: res.message, cloud: res };
      }
      const gamesSet = new Set(res.games || []);
      const unlocked = [];
      const already = [];
      for (const g of DS.GAMES) {
        if (!g.lic || !g.lic.pk2 || !gamesSet.has(g.lic.pk2)) continue;
        if (before.has(g.id)) already.push(g);
        else unlocked.push(g);
      }
      return { unlocked, already, reason: null, cloud: res };
    }
    return activate(text);
  }

  global.DSLesen = { pick, checkFor, isFull, activate, activateAsync };
})(typeof window !== 'undefined' ? window : globalThis);
