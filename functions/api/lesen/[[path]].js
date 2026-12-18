import {
  FOUNDERS_LIMIT,
  SCHOOL_HOLIDAY_PROMO_END,
  DUITNOW_RECIPIENT,
  DUITNOW_BANK,
  isSchoolHolidayPromo,
  buildCatalog,
  getPlan,
  resolveCustomPlan,
} from '../../../servers/lesen-core/catalog.js';
import {
  signOfflineToken,
  derivePublicKeyB64,
  randomCode,
  randomOrderId,
  constantTimeEqual,
} from '../../../servers/lesen-core/crypto.js';

const INIT_DBS = new WeakSet();

const SCHEMA_STMTS = [
  `CREATE TABLE IF NOT EXISTS ds_licenses (
    code TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    games_json TEXT NOT NULL,
    max_devices INTEGER NOT NULL DEFAULT 5,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','revoked')),
    duration_days INTEGER,
    start_on_activate INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT,
    provisional INTEGER NOT NULL DEFAULT 0,
    is_founders INTEGER NOT NULL DEFAULT 0,
    price_sen INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL DEFAULT 'manual',
    order_id TEXT,
    buyer_ref TEXT,
    aff_code TEXT,
    meta_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ds_activations (
    id TEXT PRIMARY KEY,
    license_code TEXT NOT NULL,
    device_id TEXT NOT NULL,
    device_label TEXT,
    activated_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    revoked_at TEXT,
    UNIQUE(license_code, device_id)
  )`,
  `CREATE TABLE IF NOT EXISTS ds_qr_orders (
    order_id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    games_json TEXT NOT NULL,
    base_sen INTEGER NOT NULL,
    tip_sen INTEGER NOT NULL DEFAULT 0,
    unique_sen INTEGER NOT NULL,
    device_id TEXT NOT NULL,
    device_label TEXT,
    payer_name TEXT,
    payment_ref TEXT,
    aff_code TEXT,
    status TEXT NOT NULL DEFAULT 'awaiting_claim' CHECK(status IN ('awaiting_claim','pending_verify','approved','rejected','expired')),
    license_code TEXT,
    provisional_until TEXT,
    created_at TEXT NOT NULL,
    claimed_at TEXT,
    reviewed_at TEXT,
    review_note TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS ds_blocked_devices (
    device_id TEXT PRIMARY KEY,
    reason TEXT,
    order_id TEXT,
    blocked_at TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS idx_ds_act_code ON ds_activations(license_code, revoked_at)',
  'CREATE INDEX IF NOT EXISTS idx_ds_qr_status ON ds_qr_orders(status, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_ds_qr_sen ON ds_qr_orders(unique_sen, status, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_ds_qr_dev ON ds_qr_orders(device_id, status)',
  'CREATE INDEX IF NOT EXISTS idx_ds_lic_founders ON ds_licenses(is_founders, status, provisional)',
];

async function ensureSchema(db) {
  if (!db || INIT_DBS.has(db)) return;
  await db.batch(SCHEMA_STMTS.map((s) => db.prepare(s)));
  INIT_DBS.add(db);
}

function getNowMs(env) {
  return typeof env?.__NOW_MS === 'number' ? env.__NOW_MS : Date.now();
}

function addMsISO(nowMs, deltaMs) {
  return new Date(nowMs + deltaMs).toISOString();
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const u = new URL(origin);
    const h = u.hostname.toLowerCase();
    if (h === 'dunia-sai.pages.dev' || h.endsWith('.dunia-sai.pages.dev')) {
      return u.protocol === 'https:';
    }
    if (h === 'duniasai.com' || h === 'www.duniasai.com') {
      return u.protocol === 'https:';
    }
    if (h === 'localhost' || h === '127.0.0.1') {
      return u.protocol === 'http:' || u.protocol === 'https:';
    }
    return false;
  } catch {
    return false;
  }
}

function corsHeaders(request, subPath) {
  const origin = request.headers.get('Origin') || '';
  const openCors =
    subPath === 'health' ||
    subPath === 'catalog' ||
    subPath === 'public-key';
  const isAdmin = subPath.startsWith('admin/');
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Key',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (openCors) {
    headers['Access-Control-Allow-Origin'] = '*';
  } else if (isAdmin && (origin === 'null' || isAllowedOrigin(origin))) {
    headers['Access-Control-Allow-Origin'] = origin;
  } else if (isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonResponse(request, subPath, data, status = 200, cacheControl = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      ...corsHeaders(request, subPath),
    },
  });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function parseJsonSafe(raw, fallback) {
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function cleanAffCode(raw) {
  const s = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
  return s.length >= 2 ? s : null;
}

function getAdminSecret(env) {
  return env?.DS_ADMIN_KEY || env?.ADMIN_API_KEY || '';
}

function requireAdmin(request, env) {
  const secret = getAdminSecret(env);
  if (!secret) return false;
  const key = request.headers.get('X-Admin-Key') || '';
  return constantTimeEqual(key, secret);
}

async function countFoundersSold(db) {
  const row = await db
    .prepare("SELECT COUNT(*) AS cnt FROM ds_licenses WHERE is_founders = 1 AND status = 'active' AND provisional = 0 AND price_sen > 0")
    .first();
  return Number(row?.cnt || 0);
}

async function isOptimisticEligible(db, deviceId) {
  const blocked = await db
    .prepare('SELECT device_id FROM ds_blocked_devices WHERE device_id = ?')
    .bind(deviceId)
    .first();
  if (blocked) return false;
  const prior = await db
    .prepare("SELECT COUNT(*) AS cnt FROM ds_qr_orders WHERE device_id = ? AND status IN ('pending_verify','rejected')")
    .bind(deviceId)
    .first();
  return Number(prior?.cnt || 0) === 0;
}

function buildSignedToken({ lic, games, deviceId, nowMs, signKey }) {
  const iat = Math.floor(nowMs / 1000);
  const exp = lic.expires_at ? Math.floor(Date.parse(lic.expires_at) / 1000) : null;
  return signOfflineToken(
    {
      v: 1,
      sub: lic.code,
      plan: lic.plan_id,
      name: lic.plan_name,
      dev: deviceId,
      games,
      maxDev: Number(lic.max_devices || 5),
      prov: Boolean(lic.provisional),
      iat,
      exp,
    },
    signKey,
  );
}

async function issueLicenseRow(db, env, opts) {
  const nowMs = getNowMs(env);
  const nowIso = new Date(nowMs).toISOString();
  const isProv = typeof opts.provisionalHours === 'number' && opts.provisionalHours > 0;
  const durationDays = typeof opts.durationDays === 'number' ? opts.durationDays : null;
  const startOnActivate = !isProv && Boolean(opts.startOnActivate) && durationDays !== null;

  let expiresAt = null;
  if (isProv) {
    expiresAt = addMsISO(nowMs, opts.provisionalHours * 3600000);
  } else if (!startOnActivate && durationDays !== null) {
    expiresAt = addMsISO(nowMs, durationDays * 86400000);
  }

  const maxDevices = isProv ? 1 : Number(opts.maxDevices || 5);
  const codeTag = String(opts.codeTag || 'GAME').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'GAME';
  const code = randomCode(`DS-${codeTag}`);
  const gamesJson = JSON.stringify(opts.games);
  const metaJson = JSON.stringify(opts.meta || {});

  await db
    .prepare(
      `INSERT INTO ds_licenses
       (code, plan_id, plan_name, games_json, max_devices, status, duration_days, start_on_activate, expires_at, provisional, is_founders, price_sen, source, order_id, buyer_ref, aff_code, meta_json, created_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      code,
      opts.planId,
      opts.planName,
      gamesJson,
      maxDevices,
      durationDays,
      startOnActivate ? 1 : 0,
      expiresAt,
      isProv ? 1 : 0,
      opts.isFounders ? 1 : 0,
      Math.max(0, Math.round(Number(opts.priceSen || 0))),
      opts.source || 'manual',
      opts.orderId || null,
      opts.buyerRef ? String(opts.buyerRef).slice(0, 120) : null,
      cleanAffCode(opts.affCode),
      metaJson,
      nowIso,
    )
    .run();

  return {
    code,
    planId: opts.planId,
    planName: opts.planName,
    games: opts.games,
    maxDevices,
    durationDays,
    startOnActivate,
    expiresAt,
    provisional: isProv,
    isFounders: Boolean(opts.isFounders),
    priceSen: Math.max(0, Math.round(Number(opts.priceSen || 0))),
  };
}

async function bindDeviceAndSign(db, env, lic, deviceId, deviceLabel) {
  const nowMs = getNowMs(env);
  const nowIso = new Date(nowMs).toISOString();

  // Start deferred timer on first activation (e.g. 7-day holiday pass / 48h pass)
  if (!lic.expires_at && !lic.provisional && lic.start_on_activate && typeof lic.duration_days === 'number') {
    const firstExp = addMsISO(nowMs, lic.duration_days * 86400000);
    await db
      .prepare('UPDATE ds_licenses SET expires_at = ? WHERE code = ? AND expires_at IS NULL')
      .bind(firstExp, lic.code)
      .run();
    const refreshed = await db.prepare('SELECT expires_at FROM ds_licenses WHERE code = ?').bind(lic.code).first();
    if (refreshed) lic.expires_at = refreshed.expires_at;
  }

  if (lic.expires_at && nowMs > Date.parse(lic.expires_at)) {
    return { errorStatus: 403, error: 'EXPIRED', message: 'Tempoh aktif lesen ini telah tamat.' };
  }

  const existing = await db
    .prepare('SELECT id, revoked_at FROM ds_activations WHERE license_code = ? AND device_id = ?')
    .bind(lic.code, deviceId)
    .first();

  const countRow = await db
    .prepare('SELECT COUNT(*) AS cnt FROM ds_activations WHERE license_code = ? AND revoked_at IS NULL')
    .bind(lic.code)
    .first();
  let devicesUsed = Number(countRow?.cnt || 0);

  if (existing && !existing.revoked_at) {
    await db
      .prepare('UPDATE ds_activations SET last_seen_at = ?, device_label = ? WHERE id = ?')
      .bind(nowIso, deviceLabel || null, existing.id)
      .run();
  } else {
    if (devicesUsed >= Number(lic.max_devices || 5)) {
      return {
        errorStatus: 409,
        error: 'DEVICE_LIMIT',
        message: `Had ${lic.max_devices} peranti telah penuh. Nyahaktif peranti lama dahulu atau hubungi admin.`,
        devicesUsed,
        maxDevices: Number(lic.max_devices || 5),
      };
    }
    if (existing) {
      await db
        .prepare('UPDATE ds_activations SET revoked_at = NULL, activated_at = ?, last_seen_at = ?, device_label = ? WHERE id = ?')
        .bind(nowIso, nowIso, deviceLabel || null, existing.id)
        .run();
    } else {
      await db
        .prepare('INSERT INTO ds_activations (id, license_code, device_id, device_label, activated_at, last_seen_at, revoked_at) VALUES (?, ?, ?, ?, ?, ?, NULL)')
        .bind(crypto.randomUUID(), lic.code, deviceId, deviceLabel || null, nowIso, nowIso)
        .run();
    }
    devicesUsed += 1;
  }

  const games = parseJsonSafe(lic.games_json, []);
  const token = buildSignedToken({ lic, games, deviceId, nowMs, signKey: env.DS_SIGN_KEY });

  return {
    ok: true,
    token,
    devicesUsed,
    maxDevices: Number(lic.max_devices || 5),
    provisional: Boolean(lic.provisional),
    orderId: lic.order_id || null,
    license: {
      code: lic.code,
      planId: lic.plan_id,
      planName: lic.plan_name,
      games,
      provisional: Boolean(lic.provisional),
      orderId: lic.order_id || null,
      durationDays: lic.duration_days || null,
      startOnActivate: Boolean(lic.start_on_activate),
      expiresAt: lic.expires_at || null,
      maxDevices: Number(lic.max_devices || 5),
    },
  };
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const subPath = url.pathname.replace(/^\/api\/lesen\/?/, '').replace(/\/+$/, '');

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(request, subPath) });
  }

  if (!env?.DB) {
    return jsonResponse(request, subPath, { error: 'DB_MISSING', message: 'Pangkalan data Cloudflare D1 (DB) belum disambung.' }, 503);
  }

  try {
    await ensureSchema(env.DB);
    const nowMs = getNowMs(env);

    if (request.method === 'GET' && subPath === 'health') {
      const ping = await env.DB.prepare('SELECT 1 AS ok').first();
      const foundersSold = await countFoundersSold(env.DB);
      return jsonResponse(request, subPath, {
        ok: true,
        service: 'dunia-sai-lesen',
        dbReady: Boolean(ping && ping.ok === 1),
        signReady: Boolean(env.DS_SIGN_KEY),
        adminReady: Boolean(getAdminSecret(env)),
        foundersSold,
        foundersRemaining: Math.max(0, FOUNDERS_LIMIT - foundersSold),
        foundersLimit: FOUNDERS_LIMIT,
        schoolHolidayPromo: isSchoolHolidayPromo(nowMs),
        schoolHolidayEndsAt: SCHOOL_HOLIDAY_PROMO_END,
      });
    }

    if (request.method === 'GET' && subPath === 'public-key') {
      if (!env.DS_SIGN_KEY) return jsonResponse(request, subPath, { error: 'SIGNING_KEY_MISSING' }, 503);
      return jsonResponse(request, subPath, { ok: true, publicKey: derivePublicKeyB64(env.DS_SIGN_KEY) });
    }

    if (request.method === 'GET' && subPath === 'catalog') {
      const foundersSold = await countFoundersSold(env.DB);
      const cat = buildCatalog({ foundersSold, nowMs });
      return jsonResponse(request, subPath, { ok: true, qrReady: true, ...cat });
    }

    if (request.method === 'POST' && subPath === 'qr/create') {
      const body = await readJson(request);
      const planId = String(body?.planId || '').trim();
      const deviceId = String(body?.deviceId || '').trim().slice(0, 80);
      const deviceLabel = String(body?.deviceLabel || '').trim().slice(0, 120);
      const affCode = cleanAffCode(body?.affCode);
      const rawTipNum = Number(body?.tipSen || 0);
      const tipSenRaw = Number.isFinite(rawTipNum) ? Math.max(0, Math.min(50000, Math.round(rawTipNum))) : 0;
      // Only accept clean ringgit voluntary tips (0, 1000, 2000, or custom multiple of 100)
      const tipSen = Math.floor(tipSenRaw / 100) * 100;

      if (!deviceId || deviceId.length < 8) {
        return jsonResponse(request, subPath, { error: 'INVALID_DEVICE', message: 'ID peranti pelayar tidak sah.' }, 400);
      }

      const foundersSold = await countFoundersSold(env.DB);
      const cat = buildCatalog({ foundersSold, nowMs });
      let plan = null;
      if (planId === 'custom_mix' && Array.isArray(body?.customGames)) {
        plan = resolveCustomPlan(body.customGames);
      } else {
        plan = cat.plans[planId] || null;
        if (!plan && planId.endsWith('_founders')) {
          return jsonResponse(
            request,
            subPath,
            {
              error: 'FOUNDERS_SOLD_OUT',
              message: 'Maaf, kesemua 49 slot Harga Pengasas telah habis. Harga telah dikemas kini kepada harga biasa — sila tekan semula untuk meneruskan.',
              foundersRemaining: 0,
            },
            409,
          );
        }
      }
      if (!plan) {
        return jsonResponse(request, subPath, { error: 'UNKNOWN_PLAN', message: 'Pelan tidak sah.' }, 400);
      }

      const optimisticEligible = await isOptimisticEligible(env.DB, deviceId);
      const targetBaseTotal = plan.priceSen + tipSen;
      const gamesJson = JSON.stringify(plan.games);
      const cutoff30m = addMsISO(nowMs, -30 * 60000);

      const existing = await env.DB
        .prepare(
          `SELECT order_id, unique_sen, base_sen, tip_sen
           FROM ds_qr_orders
           WHERE status = 'awaiting_claim' AND device_id = ? AND plan_id = ? AND games_json = ? AND tip_sen = ? AND created_at > ?
           ORDER BY created_at DESC LIMIT 1`,
        )
        .bind(deviceId, plan.id, gamesJson, tipSen, cutoff30m)
        .first();

      if (existing) {
        await env.DB
          .prepare('UPDATE ds_qr_orders SET device_label = ?, aff_code = COALESCE(?, aff_code) WHERE order_id = ?')
          .bind(deviceLabel || null, affCode, existing.order_id)
          .run();
        return jsonResponse(request, subPath, {
          ok: true,
          reused: true,
          orderId: existing.order_id,
          planId: plan.id,
          planName: plan.name,
          games: plan.games,
          baseSen: existing.base_sen,
          tipSen: existing.tip_sen,
          uniqueSen: existing.unique_sen,
          amountFormatted: (existing.unique_sen / 100).toFixed(2),
          recipientName: DUITNOW_RECIPIENT,
          bankName: DUITNOW_BANK,
          optimisticEligible,
          durationDays: plan.durationDays || null,
          startOnActivate: Boolean(plan.startOnActivate),
          maxDevices: plan.maxDevices || 5,
        });
      }

      const cutoff24h = addMsISO(nowMs, -86400000);
      const usedRows = (
        await env.DB
          .prepare(
            `SELECT unique_sen FROM ds_qr_orders
             WHERE status IN ('awaiting_claim','pending_verify') AND created_at > ? AND unique_sen BETWEEN ? AND ?`,
          )
          .bind(cutoff24h, targetBaseTotal + 1, targetBaseTotal + 99)
          .all()
      ).results || [];
      const used = new Set(usedRows.map((r) => Number(r.unique_sen)));

      let uniqueSen = null;
      for (let off = 1; off <= 49; off++) {
        if (!used.has(targetBaseTotal + off)) {
          uniqueSen = targetBaseTotal + off;
          break;
        }
      }
      if (uniqueSen === null) {
        for (let off = 51; off <= 99; off++) {
          if (!used.has(targetBaseTotal + off)) {
            uniqueSen = targetBaseTotal + off;
            break;
          }
        }
      }
      if (uniqueSen === null) {
        uniqueSen = targetBaseTotal + 1 + Math.floor(Math.random() * 49);
      }

      const orderId = randomOrderId();
      const nowIso = new Date(nowMs).toISOString();
      await env.DB
        .prepare(
          `INSERT INTO ds_qr_orders
           (order_id, plan_id, plan_name, games_json, base_sen, tip_sen, unique_sen, device_id, device_label, aff_code, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'awaiting_claim', ?)`,
        )
        .bind(orderId, plan.id, plan.name, gamesJson, plan.priceSen, tipSen, uniqueSen, deviceId, deviceLabel || null, affCode, nowIso)
        .run();

      return jsonResponse(request, subPath, {
        ok: true,
        reused: false,
        orderId,
        planId: plan.id,
        planName: plan.name,
        games: plan.games,
        baseSen: plan.priceSen,
        tipSen,
        uniqueSen,
        amountFormatted: (uniqueSen / 100).toFixed(2),
        recipientName: DUITNOW_RECIPIENT,
        bankName: DUITNOW_BANK,
        optimisticEligible,
        durationDays: plan.durationDays || null,
        startOnActivate: Boolean(plan.startOnActivate),
        maxDevices: plan.maxDevices || 5,
      });
    }

    if (request.method === 'POST' && subPath === 'qr/claim') {
      const body = await readJson(request);
      const orderId = String(body?.orderId || '').trim().toUpperCase();
      const deviceId = String(body?.deviceId || '').trim().slice(0, 80);
      const payerName = String(body?.payerName || '').trim().slice(0, 100);
      const paymentRef = String(body?.paymentRef || '').trim().slice(0, 100);

      if (!orderId || !deviceId) {
        return jsonResponse(request, subPath, { error: 'INVALID_REQUEST', message: 'orderId dan deviceId diperlukan.' }, 400);
      }
      if (payerName.length < 2 || paymentRef.length < 3) {
        return jsonResponse(
          request,
          subPath,
          { error: 'MISSING_PROOF', message: 'Sila masukkan nama pembayar dan rujukan resit / masa bayaran.' },
          400,
        );
      }
      if (!env.DS_SIGN_KEY) {
        return jsonResponse(request, subPath, { error: 'SIGNING_KEY_MISSING', message: 'Kunci tandatangan pelayan belum ditetapkan.' }, 503);
      }

      const row = await env.DB.prepare('SELECT * FROM ds_qr_orders WHERE order_id = ?').bind(orderId).first();
      if (!row) return jsonResponse(request, subPath, { error: 'NOT_FOUND', message: 'Pesanan QR tidak ditemui.' }, 404);
      if (row.device_id !== deviceId) {
        return jsonResponse(request, subPath, { error: 'DEVICE_MISMATCH', message: 'Pesanan ini terikat pada peranti asal lain.' }, 403);
      }
      if (row.status === 'pending_verify' || row.status === 'approved') {
        let token = null;
        if (row.license_code) {
          const lic = await env.DB.prepare('SELECT * FROM ds_licenses WHERE code = ?').bind(row.license_code).first();
          if (lic && lic.status === 'active') {
            const act = await bindDeviceAndSign(env.DB, env, lic, deviceId, row.device_label);
            if (act.ok) token = act.token;
          }
        }
        return jsonResponse(request, subPath, {
          ok: true,
          status: row.status,
          optimistic: Boolean(row.license_code),
          orderId: row.order_id,
          code: row.license_code || null,
          token,
          provisionalUntil: row.provisional_until || null,
        });
      }
      if (row.status !== 'awaiting_claim') {
        return jsonResponse(request, subPath, { error: 'INVALID_STATUS', message: 'Pesanan ini telah ditutup atau ditolak.' }, 400);
      }

      const foundersSold = await countFoundersSold(env.DB);
      const games = parseJsonSafe(row.games_json, []);
      const plan = getPlan(row.plan_id, { foundersSold, nowMs }) || resolveCustomPlan(games);
      const eligible = await isOptimisticEligible(env.DB, deviceId);
      const nowIso = new Date(nowMs).toISOString();

      if (eligible) {
        const issued = await issueLicenseRow(env.DB, env, {
          planId: row.plan_id,
          planName: row.plan_name,
          codeTag: plan ? plan.codeTag : 'PILIH',
          games,
          maxDevices: plan ? plan.maxDevices : 5,
          durationDays: plan ? plan.durationDays : null,
          startOnActivate: Boolean(plan && plan.startOnActivate),
          provisionalHours: 24,
          isFounders: Boolean(plan && plan.isFounders),
          priceSen: Number(row.base_sen || 0) + Number(row.tip_sen || 0),
          source: 'qr',
          orderId,
          buyerRef: `${payerName} · Ref:${paymentRef}`,
          affCode: row.aff_code,
          meta: {
            provisional: true,
            orderId,
            uniqueSen: row.unique_sen,
            baseSen: row.base_sen,
            tipSen: row.tip_sen,
            payerName,
            paymentRef,
          },
        });

        await env.DB
          .prepare(
            `UPDATE ds_qr_orders
             SET status = 'pending_verify', payer_name = ?, payment_ref = ?, license_code = ?, provisional_until = ?, claimed_at = ?
             WHERE order_id = ?`,
          )
          .bind(payerName, paymentRef, issued.code, issued.expiresAt, nowIso, orderId)
          .run();

        const licRow = await env.DB.prepare('SELECT * FROM ds_licenses WHERE code = ?').bind(issued.code).first();
        const act = await bindDeviceAndSign(env.DB, env, licRow, deviceId, row.device_label);

        return jsonResponse(request, subPath, {
          ok: true,
          status: 'pending_verify',
          optimistic: true,
          orderId,
          code: issued.code,
          token: act.ok ? act.token : null,
          license: act.ok ? act.license : null,
          provisionalUntil: issued.expiresAt,
        });
      }

      await env.DB
        .prepare("UPDATE ds_qr_orders SET status = 'pending_verify', payer_name = ?, payment_ref = ?, claimed_at = ? WHERE order_id = ?")
        .bind(payerName, paymentRef, nowIso, orderId)
        .run();

      return jsonResponse(request, subPath, {
        ok: true,
        status: 'pending_verify',
        optimistic: false,
        orderId,
        message: 'Maklumat bayaran diterima dan sedang disahkan oleh admin.',
      });
    }

    if (request.method === 'GET' && subPath.startsWith('qr/status/')) {
      const orderId = decodeURIComponent(subPath.slice('qr/status/'.length)).trim().toUpperCase();
      if (!orderId) return jsonResponse(request, subPath, { error: 'MISSING_ORDER_ID' }, 400);
      const row = await env.DB.prepare('SELECT * FROM ds_qr_orders WHERE order_id = ?').bind(orderId).first();
      if (!row) return jsonResponse(request, subPath, { error: 'NOT_FOUND', message: 'Pesanan QR tidak ditemui.' }, 404);
      const reqDev = url.searchParams.get('deviceId') || '';
      const matchDev = Boolean(reqDev && reqDev === row.device_id);
      return jsonResponse(request, subPath, {
        ok: true,
        orderId: row.order_id,
        status: row.status,
        planId: row.plan_id,
        planName: row.plan_name,
        uniqueSen: row.unique_sen,
        amountFormatted: (Number(row.unique_sen || 0) / 100).toFixed(2),
        code: matchDev && row.status !== 'rejected' ? (row.license_code || null) : null,
        reviewedAt: row.reviewed_at || null,
      });
    }

    if (request.method === 'POST' && subPath === 'activate') {
      const body = await readJson(request);
      const rawCode = String(body?.code || '').trim().toUpperCase();
      const mCode = rawCode.match(/DS-[A-Z0-9]+-[A-Z0-9]{4}-[A-Z0-9]{4}/);
      const code = mCode ? mCode[0] : rawCode;
      const deviceId = String(body?.deviceId || '').trim().slice(0, 80);
      const deviceLabel = String(body?.deviceLabel || '').trim().slice(0, 120);

      if (!code || !deviceId || deviceId.length < 8) {
        return jsonResponse(request, subPath, { error: 'INVALID_REQUEST', message: 'Kod lesen dan ID peranti sah diperlukan.' }, 400);
      }
      if (!env.DS_SIGN_KEY) {
        return jsonResponse(request, subPath, { error: 'SIGNING_KEY_MISSING', message: 'Kunci tandatangan pelayan belum ditetapkan.' }, 503);
      }

      const lic = await env.DB.prepare('SELECT * FROM ds_licenses WHERE code = ?').bind(code).first();
      if (!lic) return jsonResponse(request, subPath, { error: 'INVALID_CODE', message: 'Kod lesen tidak ditemui.' }, 404);
      if (lic.status !== 'active') {
        return jsonResponse(request, subPath, { error: 'REVOKED', message: 'Kod lesen ini telah dibatalkan.' }, 403);
      }

      const result = await bindDeviceAndSign(env.DB, env, lic, deviceId, deviceLabel);
      if (result.errorStatus) {
        return jsonResponse(request, subPath, result, result.errorStatus);
      }
      return jsonResponse(request, subPath, result);
    }

    if (request.method === 'POST' && subPath === 'deactivate') {
      const body = await readJson(request);
      const code = String(body?.code || '').trim().toUpperCase();
      const deviceId = String(body?.deviceId || '').trim();
      if (!code || !deviceId) return jsonResponse(request, subPath, { error: 'INVALID_REQUEST' }, 400);
      await env.DB
        .prepare('UPDATE ds_activations SET revoked_at = ? WHERE license_code = ? AND device_id = ? AND revoked_at IS NULL')
        .bind(new Date(nowMs).toISOString(), code, deviceId)
        .run();
      return jsonResponse(request, subPath, { ok: true });
    }

    // ---------- ADMIN ROUTES ----------
    if (subPath.startsWith('admin/')) {
      if (!requireAdmin(request, env)) {
        return jsonResponse(request, subPath, { error: 'FORBIDDEN', message: 'Admin API Key tidak sah.' }, 403);
      }

      if (request.method === 'GET' && subPath === 'admin/list') {
        const foundersSold = await countFoundersSold(env.DB);
        const rows = (
          await env.DB
            .prepare(
              `SELECT l.*,
                      (SELECT COUNT(*) FROM ds_activations a WHERE a.license_code = l.code AND a.revoked_at IS NULL) AS devices_used
               FROM ds_licenses l
               ORDER BY l.created_at DESC
               LIMIT 250`,
            )
            .all()
        ).results || [];

        const items = rows.map((r) => ({
          code: r.code,
          planId: r.plan_id,
          planName: r.plan_name,
          games: parseJsonSafe(r.games_json, []),
          devicesUsed: Number(r.devices_used || 0),
          maxDevices: Number(r.max_devices || 5),
          status: r.status,
          durationDays: r.duration_days || null,
          startOnActivate: Boolean(r.start_on_activate),
          expiresAt: r.expires_at || null,
          provisional: Boolean(r.provisional),
          isFounders: Boolean(r.is_founders),
          priceSen: Number(r.price_sen || 0),
          source: r.source || 'manual',
          orderId: r.order_id || null,
          buyerRef: r.buyer_ref || '',
          affCode: r.aff_code || '',
          createdAt: r.created_at,
        }));

        const qrRows = (
          await env.DB
            .prepare(
              `SELECT * FROM ds_qr_orders
               WHERE status IN ('pending_verify','approved','rejected')
               ORDER BY COALESCE(claimed_at, created_at) DESC
               LIMIT 150`,
            )
            .all()
        ).results || [];

        const qrOrders = qrRows.map((q) => ({
          orderId: q.order_id,
          planId: q.plan_id,
          planName: q.plan_name,
          games: parseJsonSafe(q.games_json, []),
          baseSen: Number(q.base_sen || 0),
          tipSen: Number(q.tip_sen || 0),
          uniqueSen: Number(q.unique_sen || 0),
          amountFormatted: (Number(q.unique_sen || 0) / 100).toFixed(2),
          deviceId: q.device_id,
          deviceLabel: q.device_label || '',
          payerName: q.payer_name || '',
          paymentRef: q.payment_ref || '',
          affCode: q.aff_code || '',
          status: q.status,
          licenseCode: q.license_code || null,
          provisionalUntil: q.provisional_until || null,
          createdAt: q.created_at,
          claimedAt: q.claimed_at || null,
          reviewedAt: q.reviewed_at || null,
          reviewNote: q.review_note || '',
        }));

        const sumQrRow = await env.DB
          .prepare("SELECT COALESCE(SUM(unique_sen), 0) AS total FROM ds_qr_orders WHERE status = 'approved'")
          .first();
        const sumAllRow = await env.DB
          .prepare("SELECT COALESCE(SUM(price_sen), 0) AS total FROM ds_licenses WHERE status = 'active' AND provisional = 0")
          .first();

        // 20% affiliate summary from confirmed active D1 licenses
        const affMap = {};
        for (const it of items) {
          if (!it.affCode || it.status !== 'active' || it.provisional || it.priceSen <= 0) continue;
          if (!affMap[it.affCode]) {
            affMap[it.affCode] = { affCode: it.affCode, salesCount: 0, salesSen: 0, commissionSen: 0 };
          }
          affMap[it.affCode].salesCount += 1;
          affMap[it.affCode].salesSen += it.priceSen;
          affMap[it.affCode].commissionSen += Math.round(it.priceSen * 0.2);
        }

        return jsonResponse(request, subPath, {
          ok: true,
          qrReady: true,
          recipientName: DUITNOW_RECIPIENT,
          foundersSold,
          foundersRemaining: Math.max(0, FOUNDERS_LIMIT - foundersSold),
          foundersLimit: FOUNDERS_LIMIT,
          schoolHolidayPromo: isSchoolHolidayPromo(nowMs),
          schoolHolidayEndsAt: SCHOOL_HOLIDAY_PROMO_END,
          stats: {
            totalActive: items.filter((x) => x.status === 'active').length,
            qrIssued: items.filter((x) => x.source === 'qr').length,
            manualIssued: items.filter((x) => x.source === 'manual').length,
            provisionalCount: items.filter((x) => x.status === 'active' && x.provisional).length,
            pendingQr: qrOrders.filter((q) => q.status === 'pending_verify').length,
            approvedQrSen: Number(sumQrRow?.total || 0),
            confirmedRevenueSen: Number(sumAllRow?.total || 0),
          },
          items,
          qrOrders,
          affiliates: Object.values(affMap).sort((a, b) => b.commissionSen - a.commissionSen),
        });
      }

      if (request.method === 'POST' && subPath === 'admin/issue') {
        const body = await readJson(request);
        const foundersSold = await countFoundersSold(env.DB);
        let plan = null;
        if (body?.planId === 'custom_mix' && Array.isArray(body?.customGames)) {
          plan = resolveCustomPlan(body.customGames);
        } else {
          plan = getPlan(body?.planId, { foundersSold, nowMs });
        }
        if (!plan) return jsonResponse(request, subPath, { error: 'UNKNOWN_PLAN', message: 'Pelan tidak sah.' }, 400);

        const parsedPrice = Number(body?.priceSen);
        const priceSen = body?.priceSen !== undefined && body?.priceSen !== null && body?.priceSen !== '' && Number.isFinite(parsedPrice)
          ? Math.max(0, Math.round(parsedPrice))
          : plan.priceSen;
        const parsedDev = Number(body?.maxDevices);
        const maxDevices = body?.maxDevices !== undefined && body?.maxDevices !== null && body?.maxDevices !== '' && Number.isFinite(parsedDev)
          ? Math.max(1, Math.min(50, Math.round(parsedDev)))
          : plan.maxDevices;
        const durationDays = body?.durationDays !== undefined ? body.durationDays : plan.durationDays;
        const startOnActivate = body?.startOnActivate !== undefined ? Boolean(body.startOnActivate) : Boolean(plan.startOnActivate);

        const issued = await issueLicenseRow(env.DB, env, {
          planId: plan.id,
          planName: body?.planName ? String(body.planName).slice(0, 100) : plan.name,
          codeTag: plan.codeTag,
          games: plan.games,
          maxDevices,
          durationDays,
          startOnActivate,
          isFounders: Boolean(plan.isFounders && priceSen > 0),
          priceSen,
          source: 'manual',
          buyerRef: body?.buyerRef || body?.note || 'Penjana Admin',
          affCode: body?.affCode,
          meta: { note: String(body?.note || '').slice(0, 200) },
        });
        return jsonResponse(request, subPath, { ok: true, ...issued });
      }

      if (request.method === 'POST' && subPath === 'admin/qr-approve') {
        const body = await readJson(request);
        const orderId = String(body?.orderId || '').trim().toUpperCase();
        if (!orderId) return jsonResponse(request, subPath, { error: 'MISSING_ORDER_ID' }, 400);

        const order = await env.DB.prepare('SELECT * FROM ds_qr_orders WHERE order_id = ?').bind(orderId).first();
        if (!order) return jsonResponse(request, subPath, { error: 'NOT_FOUND', message: 'Pesanan QR tidak ditemui.' }, 404);
        if (order.status === 'approved') {
          return jsonResponse(request, subPath, { ok: true, alreadyApproved: true, orderId, code: order.license_code });
        }

        const foundersSold = await countFoundersSold(env.DB);
        const games = parseJsonSafe(order.games_json, []);
        const orderTimeMs = order.created_at ? Date.parse(order.created_at) : nowMs;
        const plan = getPlan(order.plan_id, { foundersSold, nowMs: Number.isFinite(orderTimeMs) ? orderTimeMs : nowMs }) || resolveCustomPlan(games);
        const fullMaxDevices = plan ? Number(plan.maxDevices || 5) : 5;
        const nowIso = new Date(nowMs).toISOString();

        let fullExpiresAt = null;
        if (plan && typeof plan.durationDays === 'number' && (order.license_code || !plan.startOnActivate)) {
          const baseStartMs = order.claimed_at ? Date.parse(order.claimed_at) : nowMs;
          const fullExpMs = Math.max(
            baseStartMs + plan.durationDays * 86400000,
            nowMs + Math.max(1, plan.durationDays - 1) * 86400000,
          );
          fullExpiresAt = new Date(fullExpMs).toISOString();
        }

        let finalCode = order.license_code || null;
        if (finalCode) {
          const existingLic = await env.DB.prepare('SELECT meta_json FROM ds_licenses WHERE code = ?').bind(finalCode).first();
          const updatedMeta = {
            ...parseJsonSafe(existingLic?.meta_json, {}),
            provisional: false,
            approvedAt: nowIso,
          };
          await env.DB
            .prepare("UPDATE ds_licenses SET status = 'active', provisional = 0, max_devices = ?, expires_at = ?, meta_json = ? WHERE code = ?")
            .bind(fullMaxDevices, fullExpiresAt, JSON.stringify(updatedMeta), finalCode)
            .run();
        } else {
          const issued = await issueLicenseRow(env.DB, env, {
            planId: order.plan_id,
            planName: order.plan_name,
            codeTag: plan ? plan.codeTag : 'PILIH',
            games,
            maxDevices: fullMaxDevices,
            durationDays: plan ? plan.durationDays : null,
            startOnActivate: Boolean(plan && plan.startOnActivate),
            isFounders: Boolean(plan && plan.isFounders),
            priceSen: Number(order.base_sen || 0) + Number(order.tip_sen || 0),
            source: 'qr',
            orderId,
            buyerRef: `${order.payer_name || ''} · Ref:${order.payment_ref || ''}`,
            affCode: order.aff_code,
            meta: { provisional: false, orderId, uniqueSen: order.unique_sen, approvedAt: nowIso },
          });
          finalCode = issued.code;
          if (fullExpiresAt) {
            await env.DB.prepare('UPDATE ds_licenses SET expires_at = ? WHERE code = ?').bind(fullExpiresAt, finalCode).run();
          }
        }

        await env.DB
          .prepare("UPDATE ds_qr_orders SET status = 'approved', license_code = ?, reviewed_at = ? WHERE order_id = ?")
          .bind(finalCode, nowIso, orderId)
          .run();

        return jsonResponse(request, subPath, {
          ok: true,
          orderId,
          status: 'approved',
          code: finalCode,
          maxDevices: fullMaxDevices,
          expiresAt: fullExpiresAt,
        });
      }

      if (request.method === 'POST' && subPath === 'admin/qr-reject') {
        const body = await readJson(request);
        const orderId = String(body?.orderId || '').trim().toUpperCase();
        const reason = String(body?.reason || 'Tiada kemasukan bayaran ditemui dalam akaun bank.').trim().slice(0, 200);
        const blockDevice = body?.blockDevice !== false;
        if (!orderId) return jsonResponse(request, subPath, { error: 'MISSING_ORDER_ID' }, 400);

        const order = await env.DB.prepare('SELECT * FROM ds_qr_orders WHERE order_id = ?').bind(orderId).first();
        if (!order) return jsonResponse(request, subPath, { error: 'NOT_FOUND', message: 'Pesanan QR tidak ditemui.' }, 404);

        const nowIso = new Date(nowMs).toISOString();
        await env.DB
          .prepare("UPDATE ds_qr_orders SET status = 'rejected', reviewed_at = ?, review_note = ? WHERE order_id = ?")
          .bind(nowIso, reason, orderId)
          .run();

        if (order.license_code) {
          await env.DB.prepare("UPDATE ds_licenses SET status = 'revoked' WHERE code = ?").bind(order.license_code).run();
        }
        if (blockDevice && order.device_id) {
          await env.DB
            .prepare('INSERT OR REPLACE INTO ds_blocked_devices (device_id, reason, order_id, blocked_at) VALUES (?, ?, ?, ?)')
            .bind(order.device_id, reason, orderId, nowIso)
            .run();
        }
        return jsonResponse(request, subPath, { ok: true, orderId, status: 'rejected', blocked: Boolean(blockDevice && order.device_id) });
      }

      if (request.method === 'POST' && subPath === 'admin/revoke') {
        const body = await readJson(request);
        const code = String(body?.code || '').trim().toUpperCase();
        if (!code) return jsonResponse(request, subPath, { error: 'MISSING_CODE' }, 400);
        await env.DB.prepare("UPDATE ds_licenses SET status = 'revoked' WHERE code = ?").bind(code).run();
        return jsonResponse(request, subPath, { ok: true, revoked: code });
      }

      if (request.method === 'POST' && subPath === 'admin/reset-devices') {
        const body = await readJson(request);
        const code = String(body?.code || '').trim().toUpperCase();
        if (!code) return jsonResponse(request, subPath, { error: 'MISSING_CODE' }, 400);
        await env.DB
          .prepare('UPDATE ds_activations SET revoked_at = ? WHERE license_code = ? AND revoked_at IS NULL')
          .bind(new Date(nowMs).toISOString(), code)
          .run();
        return jsonResponse(request, subPath, { ok: true, reset: code });
      }
    }

    return jsonResponse(request, subPath, { error: 'NOT_FOUND' }, 404);
  } catch (err) {
    return jsonResponse(request, subPath, { error: 'SERVER_ERROR', message: err?.message || 'Ralat pelayan.' }, 500);
  }
}
