import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

import { onRequest } from '../functions/api/lesen/[[path]].js';
import { generateKeyPairB64, verifyOfflineToken } from '../servers/lesen-core/crypto.js';

function createMockD1() {
  const sqlite = new DatabaseSync(':memory:');
  function wrapStmt(sql, params = []) {
    return {
      bind(...args) {
        return wrapStmt(sql, args);
      },
      async first() {
        const row = sqlite.prepare(sql).get(...params);
        return row === undefined ? null : row;
      },
      async all() {
        const results = sqlite.prepare(sql).all(...params);
        return { results };
      },
      async run() {
        const info = sqlite.prepare(sql).run(...params);
        return { success: true, meta: { changes: info.changes } };
      },
    };
  }
  return {
    prepare(sql) {
      return wrapStmt(sql);
    },
    async batch(stmts) {
      const out = [];
      for (const s of stmts) out.push(await s.run());
      return out;
    },
  };
}

function makeEnv(nowMsOverride = null) {
  const kp = generateKeyPairB64();
  return {
    kp,
    env: {
      DB: createMockD1(),
      DS_SIGN_KEY: kp.secretKey,
      DS_ADMIN_KEY: 'test-admin-secret-key-0123456789abcdef',
      __NOW_MS: nowMsOverride,
    },
  };
}

async function callApi(env, method, subPath, body = null, headers = {}) {
  const url = `https://dunia-sai.pages.dev/api/lesen/${subPath}`;
  const reqHeaders = new Headers({ Origin: 'https://dunia-sai.pages.dev', ...headers });
  if (body !== null) reqHeaders.set('Content-Type', 'application/json');
  const req = new Request(url, {
    method,
    headers: reqHeaders,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const res = await onRequest({ request: req, env });
  const json = await res.json();
  return { status: res.status, json, headers: res.headers };
}

test('Full DuitNow QR happy path: unique sen -> 24h provisional -> 1-click approve -> 5 devices -> 6th blocked -> reset', async () => {
  const { kp, env } = makeEnv(Date.parse('2026-12-20T10:00:00+08:00'));

  // 1. Health & Catalog
  const health = await callApi(env, 'GET', 'health');
  assert.equal(health.status, 200);
  assert.equal(health.json.dbReady, true);
  assert.equal(health.json.foundersRemaining, 49);

  const cat = await callApi(env, 'GET', 'catalog');
  assert.equal(cat.status, 200);
  assert.equal(cat.json.foundersActive, true);
  assert.equal(cat.json.plans.pakej_semua_founders.priceSen, 5000);
  assert.equal(cat.json.plans.pas_cuti.durationDays, 7);

  // 2. Create QR order with +RM10 voluntary tip
  const create = await callApi(env, 'POST', 'qr/create', {
    planId: 'pakej_semua_founders',
    tipSen: 1000,
    deviceId: 'dev-parent-phone-01',
    deviceLabel: 'Chrome Android',
    affCode: 'AINA',
  });
  assert.equal(create.status, 200);
  assert.equal(create.json.baseSen, 5000);
  assert.equal(create.json.tipSen, 1000);
  assert.ok(create.json.uniqueSen >= 6001 && create.json.uniqueSen <= 6099);
  assert.equal(create.json.optimisticEligible, true);

  // 3. Claim QR -> instant 24h provisional offline token (1 device)
  const claim = await callApi(env, 'POST', 'qr/claim', {
    orderId: create.json.orderId,
    deviceId: 'dev-parent-phone-01',
    payerName: 'Pn. Siti',
    paymentRef: 'MAE 998811',
  });
  assert.equal(claim.status, 200);
  assert.equal(claim.json.optimistic, true);
  assert.ok(claim.json.code.startsWith('DS-PAKEJ-'));
  assert.ok(claim.json.token.startsWith('DST1.'));

  const vProv = verifyOfflineToken(claim.json.token, kp.publicKey, {
    deviceId: 'dev-parent-phone-01',
    nowSec: Math.floor(Date.parse('2026-12-20T10:05:00+08:00') / 1000),
  });
  assert.equal(vProv.ok, true);
  assert.equal(vProv.payload.prov, true);
  assert.equal(vProv.payload.maxDev, 1);
  assert.equal(typeof vProv.payload.exp, 'number');

  // Second device blocked while still provisional (maxDevices = 1)
  const act2Before = await callApi(env, 'POST', 'activate', {
    code: claim.json.code,
    deviceId: 'dev-tablet-02',
  });
  assert.equal(act2Before.status, 409);
  assert.equal(act2Before.json.error, 'DEVICE_LIMIT');

  // 4. Admin rejects unauthorized call, then approves with X-Admin-Key
  const unauth = await callApi(env, 'GET', 'admin/list');
  assert.equal(unauth.status, 403);

  const approve = await callApi(
    env,
    'POST',
    'admin/qr-approve',
    { orderId: create.json.orderId },
    { 'X-Admin-Key': env.DS_ADMIN_KEY },
  );
  assert.equal(approve.status, 200);
  assert.equal(approve.json.status, 'approved');

  // Founders remaining decremented to 48!
  const catAfter = await callApi(env, 'GET', 'catalog');
  assert.equal(catAfter.json.foundersSold, 1);
  assert.equal(catAfter.json.foundersRemaining, 48);

  // 5. Re-activate device 1 -> upgraded to permanent offline token (exp: null, maxDev: 5)
  const act1Perm = await callApi(env, 'POST', 'activate', {
    code: claim.json.code,
    deviceId: 'dev-parent-phone-01',
  });
  assert.equal(act1Perm.status, 200);
  assert.equal(act1Perm.json.provisional, false);
  assert.equal(act1Perm.json.maxDevices, 5);
  const vPerm = verifyOfflineToken(act1Perm.json.token, kp.publicKey, { deviceId: 'dev-parent-phone-01' });
  assert.equal(vPerm.ok, true);
  assert.equal(vPerm.payload.exp, null);
  assert.equal(vPerm.payload.prov, false);

  // Devices 2..5 succeed; device 6 hits 409 DEVICE_LIMIT
  for (let i = 2; i <= 5; i++) {
    const r = await callApi(env, 'POST', 'activate', { code: claim.json.code, deviceId: `dev-family-0${i}` });
    assert.equal(r.status, 200);
    assert.equal(r.json.devicesUsed, i);
  }
  const act6 = await callApi(env, 'POST', 'activate', { code: claim.json.code, deviceId: 'dev-stranger-06' });
  assert.equal(act6.status, 409);
  assert.equal(act6.json.error, 'DEVICE_LIMIT');

  // 6. Admin reset-devices frees all slots
  const reset = await callApi(
    env,
    'POST',
    'admin/reset-devices',
    { code: claim.json.code },
    { 'X-Admin-Key': env.DS_ADMIN_KEY },
  );
  assert.equal(reset.status, 200);
  const actAfterReset = await callApi(env, 'POST', 'activate', { code: claim.json.code, deviceId: 'dev-new-ipad' });
  assert.equal(actAfterReset.status, 200);
  assert.equal(actAfterReset.json.devicesUsed, 1);
});

test('Fraud QR reject revokes provisional code and blocks device from future optimistic unlock', async () => {
  const { env } = makeEnv(Date.parse('2026-12-20T10:00:00+08:00'));
  const c1 = await callApi(env, 'POST', 'qr/create', { planId: 'ashes_veyr', deviceId: 'dev-scammer-01' });
  const cl = await callApi(env, 'POST', 'qr/claim', {
    orderId: c1.json.orderId,
    deviceId: 'dev-scammer-01',
    payerName: 'Fake Buyer',
    paymentRef: 'FAKE 123',
  });
  assert.equal(cl.json.optimistic, true);

  const rej = await callApi(
    env,
    'POST',
    'admin/qr-reject',
    { orderId: c1.json.orderId, blockDevice: true },
    { 'X-Admin-Key': env.DS_ADMIN_KEY },
  );
  assert.equal(rej.status, 200);
  assert.equal(rej.json.blocked, true);

  const actRevoked = await callApi(env, 'POST', 'activate', { code: cl.json.code, deviceId: 'dev-scammer-01' });
  assert.equal(actRevoked.status, 403);
  assert.equal(actRevoked.json.error, 'REVOKED');

  // Next QR attempt from same device is NOT eligible for optimistic instant unlock
  const c2 = await callApi(env, 'POST', 'qr/create', { planId: 'ashes_veyr', deviceId: 'dev-scammer-01' });
  assert.equal(c2.json.optimisticEligible, false);
});

test('Founders 49-slot exhaustion blocks 50th RM50 order and switches to RM80 automatically', async () => {
  const { env } = makeEnv(Date.parse('2026-12-20T10:00:00+08:00'));
  // Issue 49 paid Founders licenses via admin/issue
  for (let i = 0; i < 49; i++) {
    const iss = await callApi(
      env,
      'POST',
      'admin/issue',
      { planId: 'pakej_semua_founders', buyerRef: `Founder #${i + 1}`, priceSen: 5000 },
      { 'X-Admin-Key': env.DS_ADMIN_KEY },
    );
    assert.equal(iss.status, 200);
  }
  const cat = await callApi(env, 'GET', 'catalog');
  assert.equal(cat.json.foundersActive, false);
  assert.equal(cat.json.foundersRemaining, 0);
  assert.equal(cat.json.plans.pakej_semua_std.priceSen, 8000);

  const blocked50 = await callApi(env, 'POST', 'qr/create', {
    planId: 'pakej_semua_founders',
    deviceId: 'dev-late-buyer',
  });
  assert.equal(blocked50.status, 409);
  assert.equal(blocked50.json.error, 'FOUNDERS_SOLD_OUT');

  const okStd = await callApi(env, 'POST', 'qr/create', {
    planId: 'pakej_semua_std',
    deviceId: 'dev-late-buyer',
  });
  assert.equal(okStd.status, 200);
  assert.equal(okStd.json.baseSen, 8000);
});

test('RM10 pas_cuti issues 7-day deferred timer during holiday and 48h after 10 Jan 2027', async () => {
  // During school holiday
  const { env: envHol } = makeEnv(Date.parse('2026-12-22T09:00:00+08:00'));
  const iss7 = await callApi(
    envHol,
    'POST',
    'admin/issue',
    { planId: 'pas_cuti', buyerRef: 'Holiday Parent' },
    { 'X-Admin-Key': envHol.DS_ADMIN_KEY },
  );
  assert.equal(iss7.status, 200);
  assert.equal(iss7.json.durationDays, 7);
  assert.equal(iss7.json.expiresAt, null); // deferred until activation!

  const act7 = await callApi(envHol, 'POST', 'activate', { code: iss7.json.code, deviceId: 'dev-hol-01' });
  assert.equal(act7.status, 200);
  const diffDays7 = (Date.parse(act7.json.license.expiresAt) - Date.parse('2026-12-22T09:00:00+08:00')) / 86400000;
  assert.ok(Math.abs(diffDays7 - 7) < 0.01);

  // After school holiday (11 Jan 2027)
  const { env: envPost } = makeEnv(Date.parse('2027-01-11T09:00:00+08:00'));
  const iss2 = await callApi(
    envPost,
    'POST',
    'admin/issue',
    { planId: 'pas_cuti', buyerRef: 'Normal Parent' },
    { 'X-Admin-Key': envPost.DS_ADMIN_KEY },
  );
  assert.equal(iss2.status, 200);
  assert.equal(iss2.json.durationDays, 2);
  assert.equal(iss2.json.priceSen, 1000);

  const act2 = await callApi(envPost, 'POST', 'activate', { code: iss2.json.code, deviceId: 'dev-norm-01' });
  assert.equal(act2.status, 200);
  const diffDays2 = (Date.parse(act2.json.license.expiresAt) - Date.parse('2027-01-11T09:00:00+08:00')) / 86400000;
  assert.ok(Math.abs(diffDays2 - 2) < 0.01);
});

test('Hardening: tightened admin CORS, holiday cutoff on late approval, non-optimistic deferred timer & NaN/affCode safety', async () => {
  const { env } = makeEnv(Date.parse('2027-01-10T22:00:00+08:00'));

  // 1. Admin CORS allows Origin: null (file://) and https://dunia-sai.pages.dev, rejects https://evil.example
  const rNull = await onRequest({
    request: new Request('https://dunia-sai.pages.dev/api/lesen/admin/list', {
      method: 'OPTIONS',
      headers: { Origin: 'null' },
    }),
    env,
  });
  assert.equal(rNull.headers.get('Access-Control-Allow-Origin'), 'null');

  const rEvil = await onRequest({
    request: new Request('https://dunia-sai.pages.dev/api/lesen/admin/list', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example' },
    }),
    env,
  });
  assert.equal(rEvil.headers.get('Access-Control-Allow-Origin'), null);

  // 2. pas_cuti created on 10 Jan 2027 (holiday promo = 7 days), claimed on 10 Jan, approved on 11 Jan -> keeps 7 days!
  const ord1 = await callApi(env, 'POST', 'qr/create', {
    planId: 'pas_cuti',
    deviceId: 'dev-cutoff-01',
    tipSen: 'not-a-number',
    affCode: 'USTAZAH_AINA',
  });
  assert.equal(ord1.status, 200);
  assert.equal(ord1.json.tipSen, 0);

  const cl1 = await callApi(env, 'POST', 'qr/claim', {
    orderId: ord1.json.orderId,
    deviceId: 'dev-cutoff-01',
    payerName: 'Puan Aina',
    paymentRef: 'MAE 100100',
  });
  assert.equal(cl1.status, 200);
  assert.equal(cl1.json.optimistic, true);

  // Second order on same device while 1st is pending -> optimistic: false
  const ord2 = await callApi(env, 'POST', 'qr/create', {
    planId: 'pas_cuti',
    deviceId: 'dev-cutoff-01',
    affCode: 'USTAZAH_AINA',
  });
  const cl2 = await callApi(env, 'POST', 'qr/claim', {
    orderId: ord2.json.orderId,
    deviceId: 'dev-cutoff-01',
    payerName: 'Puan Aina',
    paymentRef: 'MAE 100200',
  });
  assert.equal(cl2.status, 200);
  assert.equal(cl2.json.optimistic, false);
  assert.equal(cl2.json.code, undefined);

  // Advance clock past holiday cutoff to 11 Jan 2027 10:00 and approve both
  env.__NOW_MS = Date.parse('2027-01-11T10:00:00+08:00');
  const ap1 = await callApi(env, 'POST', 'admin/qr-approve', { orderId: ord1.json.orderId }, { 'X-Admin-Key': env.DS_ADMIN_KEY });
  assert.equal(ap1.status, 200);
  const diffDays1 = (Date.parse(ap1.json.expiresAt) - Date.parse('2027-01-10T22:00:00+08:00')) / 86400000;
  assert.ok(Math.abs(diffDays1 - 7) < 0.05, `Expected 7 days from holiday order, got ${diffDays1}`);

  // Non-optimistic pas_cuti approved after cutoff must preserve deferred startOnActivate (expiresAt === null until first /activate)
  const ap2 = await callApi(env, 'POST', 'admin/qr-approve', { orderId: ord2.json.orderId }, { 'X-Admin-Key': env.DS_ADMIN_KEY });
  assert.equal(ap2.status, 200);
  assert.equal(ap2.json.expiresAt, null);

  // Confirm affCode with underscore preserved cleanly in admin/list
  const list = await callApi(env, 'GET', 'admin/list', null, { 'X-Admin-Key': env.DS_ADMIN_KEY });
  assert.ok(list.json.affiliates.some((a) => a.affCode === 'USTAZAH_AINA'));
});
