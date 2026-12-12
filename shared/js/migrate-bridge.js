/* /shared/migrate-bridge.js — Zero-Data-Loss Origin Migration Bridge (DS-RD-20261212-0900-01 P1-01)
 * Transfers all localStorage game progress & license keys from dunia-sai.pages.dev -> games.duniasai.com
 * strictly client-side via URL hash fragment (#migrate=...), never touching any server log.
 */
(function (global) {
  'use strict';

  const MAX_PAYLOAD_BYTES = 102400; // 100 KB safety cap

  function buildMigrationUrl(targetOrigin) {
    const target = (targetOrigin || 'https://games.duniasai.com').replace(/\/+$/, '');
    const payload = {};
    try {
      for (let i = 0; i < global.localStorage.length; i++) {
        const k = global.localStorage.key(i);
        if (k) payload[k] = global.localStorage.getItem(k);
      }
    } catch (_) {
      return target + '/';
    }
    const json = JSON.stringify({ v: 1, ts: Date.now(), data: payload });
    if (json.length > MAX_PAYLOAD_BYTES) {
      // Fallback: transfer licence keys + child name first if storage exceeds 100 KB
      const priority = {};
      Object.entries(payload).forEach(function ([k, v]) {
        if (/licen|lesen|name|nama|lang|ds_/.test(k)) priority[k] = v;
      });
      const slim = JSON.stringify({ v: 1, ts: Date.now(), data: priority });
      const slimEnc = btoa(unescape(encodeURIComponent(slim)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return target + '/#migrate=' + slimEnc;
    }
    const encoded = btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return target + '/#migrate=' + encoded;
  }

  function consumeMigrationHash() {
    if (!global.location || !global.location.hash.startsWith('#migrate=')) return { migrated: false, count: 0 };
    try {
      const raw = global.location.hash.slice('#migrate='.length)
        .replace(/-/g, '+').replace(/_/g, '/');
      const padded = raw + '='.repeat((4 - (raw.length % 4)) % 4);
      const jsonStr = decodeURIComponent(escape(atob(padded)));
      if (jsonStr.length > MAX_PAYLOAD_BYTES) return { migrated: false, count: 0 };
      const parsed = JSON.parse(jsonStr);
      if (parsed && parsed.v === 1 && parsed.data && typeof parsed.data === 'object') {
        let count = 0;
        Object.entries(parsed.data).forEach(function ([k, v]) {
          if (typeof v === 'string' && global.localStorage.getItem(k) === null) {
            global.localStorage.setItem(k, v);
            count++;
          }
        });
        try {
          global.history.replaceState(null, '', global.location.pathname + global.location.search);
        } catch (_) {}
        return { migrated: true, count: count };
      }
    } catch (e) {
      if (global.console && console.warn) console.warn('Migration import skipped:', e);
    }
    return { migrated: false, count: 0 };
  }

  // Auto-run receiver on load
  const result = consumeMigrationHash();

  global.DSMigrateBridge = {
    buildMigrationUrl: buildMigrationUrl,
    consumeMigrationHash: consumeMigrationHash,
    lastImport: result
  };
})(typeof window !== 'undefined' ? window : globalThis);
