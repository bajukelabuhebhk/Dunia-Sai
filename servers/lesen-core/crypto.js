import nacl from './nacl-esm.js';

const TOKEN_PREFIX = 'DST1';
const SIGN_DOMAIN = 'DuniaSAI-CloudToken-v1|';
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64) {
  const norm = String(b64 || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
  const bin = atob(norm + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlToBytes(str) {
  return base64ToBytes(str);
}

function buildSignMessage(payloadB64u) {
  return new TextEncoder().encode(`${SIGN_DOMAIN}${TOKEN_PREFIX}.${payloadB64u}`);
}

export function generateKeyPairB64() {
  const kp = nacl.sign.keyPair();
  return {
    publicKey: bytesToBase64(kp.publicKey),
    secretKey: bytesToBase64(kp.secretKey),
  };
}

export function derivePublicKeyB64(secretKeyB64) {
  const sk = base64ToBytes(secretKeyB64);
  if (sk.length !== 64) throw new Error('Invalid Ed25519 secret key length');
  return bytesToBase64(nacl.sign.keyPair.fromSecretKey(sk).publicKey);
}

export function signOfflineToken(payload, secretKeyB64) {
  const sk = base64ToBytes(secretKeyB64);
  if (sk.length !== 64) throw new Error('Invalid Ed25519 secret key length');
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const payloadB64u = bytesToBase64Url(payloadBytes);
  const msg = buildSignMessage(payloadB64u);
  const sig = nacl.sign.detached(msg, sk);
  return `${TOKEN_PREFIX}.${payloadB64u}.${bytesToBase64Url(sig)}`;
}

export function verifyOfflineToken(token, publicKeyB64, opts = {}) {
  try {
    if (!token || typeof token !== 'string') return { ok: false, reason: 'empty' };
    const parts = token.trim().split('.');
    if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) return { ok: false, reason: 'format' };
    const pk = base64ToBytes(publicKeyB64);
    if (pk.length !== 32) return { ok: false, reason: 'bad-key' };
    const sig = base64UrlToBytes(parts[2]);
    if (sig.length !== 64) return { ok: false, reason: 'signature' };
    const msg = buildSignMessage(parts[1]);
    if (!nacl.sign.detached.verify(msg, sig, pk)) return { ok: false, reason: 'signature' };

    const payloadJson = new TextDecoder().decode(base64UrlToBytes(parts[1]));
    const payload = JSON.parse(payloadJson);
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.games)) {
      return { ok: false, reason: 'payload' };
    }
    if (opts.deviceId && payload.dev && payload.dev !== opts.deviceId) {
      return { ok: false, reason: 'device-mismatch' };
    }
    const nowSec = typeof opts.nowSec === 'number' ? opts.nowSec : Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && nowSec > payload.exp) {
      return { ok: false, reason: 'expired', payload };
    }
    return { ok: true, payload };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

function randomChars(len) {
  const bytes = new Uint8Array(len);
  globalThis.crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < len; i++) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return out;
}

export function randomCode(prefix = 'DS-GAME') {
  return `${prefix}-${randomChars(4)}-${randomChars(4)}`;
}

export function randomOrderId() {
  return `DSQR-${randomChars(6)}`;
}

export function constantTimeEqual(a, b) {
  const s1 = String(a ?? '');
  const s2 = String(b ?? '');
  if (!s1.length || s1.length !== s2.length) return false;
  let diff = 0;
  for (let i = 0; i < s1.length; i++) diff |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  return diff === 0;
}
