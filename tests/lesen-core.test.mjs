import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FOUNDERS_LIMIT,
  SCHOOL_HOLIDAY_PROMO_END,
  ALL_GAME_SLOTS,
  isSchoolHolidayPromo,
  buildCatalog,
  getPlan,
  resolveCustomPlan,
} from '../servers/lesen-core/catalog.js';
import {
  generateKeyPairB64,
  signOfflineToken,
  verifyOfflineToken,
  randomCode,
  randomOrderId,
  constantTimeEqual,
} from '../servers/lesen-core/crypto.js';

test('School holiday promo switches pas_cuti from 7 days to 2 days after cutoff at RM10', () => {
  const duringMs = Date.parse('2026-12-20T12:00:00+08:00');
  const lastSecMs = Date.parse(SCHOOL_HOLIDAY_PROMO_END);
  const afterMs = Date.parse('2027-01-11T00:00:00+08:00');

  assert.equal(isSchoolHolidayPromo(duringMs), true);
  assert.equal(isSchoolHolidayPromo(lastSecMs), true);
  assert.equal(isSchoolHolidayPromo(afterMs), false);

  const planDuring = getPlan('pas_cuti', { foundersSold: 0, nowMs: duringMs });
  assert.equal(planDuring.priceSen, 1000);
  assert.equal(planDuring.durationDays, 7);
  assert.equal(planDuring.startOnActivate, true);
  assert.equal(planDuring.maxDevices, 1);
  assert.equal(planDuring.games.length, 12);

  const planAfter = getPlan('pas_cuti', { foundersSold: 0, nowMs: afterMs });
  assert.equal(planAfter.priceSen, 1000);
  assert.equal(planAfter.durationDays, 2);
  assert.equal(planAfter.startOnActivate, true);
  assert.equal(planAfter.maxDevices, 1);
});

test('Founders 49-slot promo switches RM50/69/79 to RM80/99/109 once 49 sold', () => {
  assert.equal(FOUNDERS_LIMIT, 49);

  const beforeCap = buildCatalog({ foundersSold: 48 });
  assert.equal(beforeCap.foundersActive, true);
  assert.equal(beforeCap.foundersRemaining, 1);
  assert.equal(beforeCap.plans.pakej_semua_founders.priceSen, 5000);
  assert.equal(beforeCap.plans.kombo_cilik_founders.priceSen, 6900);
  assert.equal(beforeCap.plans.kombo_keluarga_founders.priceSen, 7900);
  assert.equal(beforeCap.plans.pakej_semua_std, undefined);

  const atCap = buildCatalog({ foundersSold: 49 });
  assert.equal(atCap.foundersActive, false);
  assert.equal(atCap.foundersRemaining, 0);
  assert.equal(atCap.plans.pakej_semua_founders, undefined);
  assert.equal(atCap.plans.pakej_semua_std.priceSen, 8000);
  assert.equal(atCap.plans.kombo_cilik_std.priceSen, 9900);
  assert.equal(atCap.plans.kombo_keluarga_std.priceSen, 10900);
});

test('Thematic combos, standalone flagships, and custom picks match approved catalog', () => {
  const { plans } = buildCatalog({ foundersSold: 0 });
  assert.equal(plans.pakej_tadika.priceSen, 1990);
  assert.deepEqual(plans.pakej_tadika.games, [1, 2, 5]);
  assert.equal(plans.pakej_jawi.priceSen, 1990);
  assert.deepEqual(plans.pakej_jawi.games, [1, 10]);
  assert.equal(plans.pakej_rendah.priceSen, 3490);
  assert.deepEqual(plans.pakej_rendah.games, [3, 4, 6, 8, 13]);
  assert.equal(plans.pakej_stem.priceSen, 2990);
  assert.deepEqual(plans.pakej_stem.games, [8, 9, 11, 12]);
  assert.equal(plans.kotak_cilik.priceSen, 2990);
  assert.deepEqual(plans.kotak_cilik.games, [15]);
  assert.equal(plans.ashes_veyr.priceSen, 1490);
  assert.deepEqual(plans.ashes_veyr.games, [14]);
  assert.equal(plans.rr_combo.priceSen, 1990);
  assert.deepEqual(plans.rr_combo.games, [11, 12]);

  assert.equal(Object.keys(ALL_GAME_SLOTS).length, 14);

  const custom = resolveCustomPlan([1, 2, 12]);
  assert.deepEqual(custom.games, [1, 2, 11, 12]); // slot 12 auto-includes slot 11
  assert.equal(custom.priceSen, 990 + 500 + 1990);
});

test('Ed25519 offline token sign & verify enforces signature, deviceId, and expiry', () => {
  const kp = generateKeyPairB64();
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    v: 1,
    sub: 'DS-PAKEJ-AB12-CD34',
    plan: 'pakej_semua_founders',
    name: 'Pakej Lengkap 12 Game',
    dev: 'dev-112233445566',
    games: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13],
    maxDev: 5,
    prov: true,
    iat: nowSec,
    exp: nowSec + 86400,
  };
  const tok = signOfflineToken(payload, kp.secretKey);
  assert.ok(tok.startsWith('DST1.'));

  const okRes = verifyOfflineToken(tok, kp.publicKey, { deviceId: 'dev-112233445566', nowSec: nowSec + 10 });
  assert.equal(okRes.ok, true);
  assert.deepEqual(okRes.payload.games, payload.games);

  const devMismatch = verifyOfflineToken(tok, kp.publicKey, { deviceId: 'dev-other-phone', nowSec: nowSec + 10 });
  assert.equal(devMismatch.ok, false);
  assert.equal(devMismatch.reason, 'device-mismatch');

  const expired = verifyOfflineToken(tok, kp.publicKey, { deviceId: 'dev-112233445566', nowSec: nowSec + 86401 });
  assert.equal(expired.ok, false);
  assert.equal(expired.reason, 'expired');

  // Tampering with payload fails signature check
  const parts = tok.split('.');
  const forged = `${parts[0]}.${parts[1].slice(0, -2)}AA.${parts[2]}`;
  const badSig = verifyOfflineToken(forged, kp.publicKey, { deviceId: 'dev-112233445566', nowSec });
  assert.equal(badSig.ok, false);

  // Permanent token (exp: null) stays valid far in the future
  const permTok = signOfflineToken({ ...payload, prov: false, exp: null }, kp.secretKey);
  const permOk = verifyOfflineToken(permTok, kp.publicKey, { deviceId: 'dev-112233445566', nowSec: nowSec + 99999999 });
  assert.equal(permOk.ok, true);

  // Random code & order ID formats + constantTimeEqual
  assert.match(randomCode('DS-PAKEJ'), /^DS-PAKEJ-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
  assert.match(randomOrderId(), /^DSQR-[2-9A-HJ-NP-Z]{6}$/);
  assert.equal(constantTimeEqual('abc123', 'abc123'), true);
  assert.equal(constantTimeEqual('abc123', 'abc124'), false);
  assert.equal(constantTimeEqual('abc', 'abcd'), false);
});

test('servers/lesen-core/nacl-esm.js has zero Node require() calls (Cloudflare Pages esbuild safe)', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../servers/lesen-core/nacl-esm.js', import.meta.url), 'utf8');
  assert.equal(src.includes('require("crypto")'), false);
  assert.equal(src.includes("require('crypto')"), false);
});
