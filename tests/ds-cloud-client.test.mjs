import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import { generateKeyPairB64, signOfflineToken } from '../servers/lesen-core/crypto.js';

const REPO = '/home/afiq/.gemini/antigravity/scratch/Dunia-Sai-repo';

function createBrowserEnv({ publicKey, fetchImpl, nowMs } = {}) {
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
  const ctx = {
    console,
    Uint8Array,
    Int32Array,
    Uint16Array,
    Float64Array,
    Date: nowMs
      ? class FakeDate extends Date {
          constructor(...a) {
            super(...(a.length ? a : [nowMs]));
          }
          static now() {
            return nowMs;
          }
        }
      : Date,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
    RegExp,
    Error,
    TypeError,
    Set,
    Map,
    Promise,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    setTimeout,
    clearTimeout,
    encodeURIComponent,
    decodeURIComponent,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    crypto: globalThis.crypto,
    localStorage,
    navigator: { userAgent: 'TestBrowser/1.0', onLine: true },
    location: { origin: 'https://dunia-sai.pages.dev', pathname: '/app/', search: '', hash: '' },
    document: { addEventListener: () => {}, dispatchEvent: () => {} },
    CustomEvent: class CustomEvent {
      constructor(type, init) {
        this.type = type;
        this.detail = init?.detail;
      }
    },
    dispatchEvent: () => {},
    addEventListener: () => {},
    fetch: fetchImpl || (async () => { throw new Error('offline'); }),
    __DS_CLOUD_PUBKEY_OVERRIDE: publicKey,
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(REPO, 'shared/js/ds-cloud-license.js'), 'utf8'), ctx);
  return { ctx, store };
}

test('DSCloud verifies offline tokens synchronously, rejects expired & wrong-device tokens, and supports multiple simultaneous licenses', () => {
  const kp = generateKeyPairB64();
  const baseNow = Date.parse('2026-12-20T12:00:00+08:00');
  const nowSec = Math.floor(baseNow / 1000);
  const { ctx, store } = createBrowserEnv({ publicKey: kp.publicKey, nowMs: baseNow });

  const devId = ctx.DSCloud.getDeviceId();
  assert.ok(devId.startsWith('dev-'));
  assert.equal(ctx.DSCloud.hasGame(1), false);

  // Store 2 simultaneous valid tokens (Pakej 12 Game + Kotak Cilik #15) + 1 expired token (Ashes #14) + 1 wrong-device token
  const tokPakej = signOfflineToken(
    { v: 1, sub: 'DS-PAKEJ-AAAA-BBBB', plan: 'pakej_semua_founders', name: 'Pakej 12 Game', dev: devId, games: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13], maxDev: 5, prov: false, iat: nowSec, exp: null },
    kp.secretKey,
  );
  const tokKotak = signOfflineToken(
    { v: 1, sub: 'DS-KOTAK-CCCC-DDDD', plan: 'kotak_cilik', name: 'Kotak Cilik S.A.I', dev: devId, games: [15], maxDev: 5, prov: false, iat: nowSec, exp: null },
    kp.secretKey,
  );
  const tokExpiredAshes = signOfflineToken(
    { v: 1, sub: 'DS-VEYR-EEEE-FFFF', plan: 'ashes_veyr', name: 'Ashes of the Veyr', dev: devId, games: [14], maxDev: 1, prov: true, iat: nowSec - 90000, exp: nowSec - 10 },
    kp.secretKey,
  );
  const tokStolenAshes = signOfflineToken(
    { v: 1, sub: 'DS-VEYR-GGGG-HHHH', plan: 'ashes_veyr', name: 'Ashes of the Veyr', dev: 'dev-other-phone-9999', games: [14], maxDev: 5, prov: false, iat: nowSec, exp: null },
    kp.secretKey,
  );
  const tokNoDevAshes = signOfflineToken(
    { v: 1, sub: 'DS-VEYR-NODEV-0001', plan: 'ashes_veyr', name: 'Ashes of the Veyr', games: [14], maxDev: 5, prov: false, iat: nowSec, exp: null },
    kp.secretKey,
  );

  ctx.DSCloud.storeToken(tokPakej);
  ctx.DSCloud.storeToken(tokKotak);
  ctx.DSCloud.storeToken(tokExpiredAshes);
  ctx.DSCloud.storeToken(tokStolenAshes);
  assert.equal(ctx.DSCloud.verifyToken(tokNoDevAshes).reason, 'device-mismatch');
  ctx.DSCloud.storeToken(tokNoDevAshes);

  // Synchronous offline checks (ZERO network!)
  assert.equal(ctx.DSCloud.hasGame(1), true);
  assert.equal(ctx.DSCloud.hasGame(13), true);
  assert.equal(ctx.DSCloud.hasGame(15), true);
  assert.equal(ctx.DSCloud.hasGame(14), false); // both Ashes tokens invalid (expired + wrong device)
  assert.equal(ctx.DSCloud.getGameInfo(15).code, 'DS-KOTAK-CCCC-DDDD');

  // Removing 1 code keeps the other valid license intact
  ctx.DSCloud.removeCodeLocal('DS-KOTAK-CCCC-DDDD');
  assert.equal(ctx.DSCloud.hasGame(15), false);
  assert.equal(ctx.DSCloud.hasGame(1), true);
  assert.ok(store.get('ds_cloud_tokens_v1'));
});

test('DSCloud.extractCode extracts DS-... short codes from full WhatsApp messages', () => {
  const kp = generateKeyPairB64();
  const { ctx } = createBrowserEnv({ publicKey: kp.publicKey });
  assert.equal(ctx.DSCloud.extractCode('Terima kasih! Kod anda: DS-PAKEJ-7K9M-2P4Q (5 peranti)'), 'DS-PAKEJ-7K9M-2P4Q');
  assert.equal(ctx.DSCloud.extractCode('ds-veyr-ab23-cd45'), 'DS-VEYR-AB23-CD45');
  assert.equal(ctx.DSCloud.extractCode('PK2-ABCDEF-123456'), null);
});

test('DSCloud.reconcileAll removes revoked provisional token when online, and keeps valid tokens when offline', async () => {
  const kp = generateKeyPairB64();
  const baseNow = Date.parse('2026-12-20T12:00:00+08:00');
  const nowSec = Math.floor(baseNow / 1000);

  let mode = 'offline';
  const { ctx } = createBrowserEnv({
    publicKey: kp.publicKey,
    nowMs: baseNow,
    fetchImpl: async (_url, opts) => {
      if (mode === 'offline') throw new Error('network down');
      const body = JSON.parse(opts.body);
      if (body.code === 'DS-VEYR-REV1-0001') {
        return { ok: false, status: 403, async json() { return { error: 'REVOKED' }; } };
      }
      return { ok: true, status: 200, async json() { return { ok: true, token: tokPakej }; } };
    },
  });
  const devId = ctx.DSCloud.getDeviceId();
  const tokPakej = signOfflineToken(
    { v: 1, sub: 'DS-PAKEJ-KEEP-0001', plan: 'pakej_semua_founders', name: 'Pakej 12 Game', dev: devId, games: [1, 2], maxDev: 5, prov: false, iat: nowSec, exp: null },
    kp.secretKey,
  );
  const tokProv = signOfflineToken(
    { v: 1, sub: 'DS-VEYR-REV1-0001', plan: 'ashes_veyr', name: 'Ashes', dev: devId, games: [14], maxDev: 1, prov: true, iat: nowSec, exp: nowSec + 86400 },
    kp.secretKey,
  );
  ctx.DSCloud.storeToken(tokPakej);
  ctx.DSCloud.storeToken(tokProv);

  // Offline reconcile must NOT wipe anything
  await ctx.DSCloud.reconcileAll({ force: true });
  assert.equal(ctx.DSCloud.hasGame(1), true);
  assert.equal(ctx.DSCloud.hasGame(14), true);

  // Online reconcile revokes ONLY the revoked token, keeping Pakej intact
  mode = 'online';
  await ctx.DSCloud.reconcileAll({ force: true });
  assert.equal(ctx.DSCloud.hasGame(14), false);
  assert.equal(ctx.DSCloud.hasGame(1), true);
});
