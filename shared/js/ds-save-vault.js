// /shared/ds-save-vault.js — DUNIA S.A.I Dual-Slot Atomic Save Vault v1.0 (DS-RD-20261212-1600-08)
// Zero-dependency offline save engine with FNV-1a checksums, corruption rollback, QuotaExceededError fallback & 1-tap portable JSON transfer.
(function (global) {
  'use strict';

  const memoryFallback = new Map();

  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function safeGet(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : memoryFallback.get(key) || null;
    } catch (_) {
      return memoryFallback.get(key) || null;
    }
  }

  function safeSet(key, val) {
    memoryFallback.set(key, val);
    try {
      if (global.localStorage) {
        global.localStorage.setItem(key, val);
        return { ok: true, mode: 'localStorage' };
      }
      return { ok: true, mode: 'memory' };
    } catch (err) {
      const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
      try {
        global.dispatchEvent(new CustomEvent('ds:storage-warning', {
          detail: { key, reason: isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_BLOCKED' }
        }));
      } catch (_) {}
      return { ok: false, mode: 'memory', reason: isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_BLOCKED' };
    }
  }

  function parseVerified(raw) {
    if (!raw) return null;
    try {
      const env = JSON.parse(raw);
      if (!env || typeof env !== 'object' || !('data' in env)) return null;
      if (fnv1a(JSON.stringify(env.data)) !== env.checksum) return null;
      return env;
    } catch (_) {
      return null;
    }
  }

  function requestPersistenceOnce() {
    try {
      if (global.navigator && global.navigator.storage && global.navigator.storage.persist) {
        global.navigator.storage.persist().catch(() => {});
      }
    } catch (_) {}
  }

  function create(gameId, { schemaVersion = 1, defaults = {}, migrations = {}, legacyImporter = null } = {}) {
    const primaryKey = `ds_save_${gameId}_primary`;
    const backupKey = `ds_save_${gameId}_backup`;

    function migrate(env) {
      let currentV = env.v || 1;
      let data = env.data;
      while (currentV < schemaVersion) {
        const step = migrations[currentV];
        data = typeof step === 'function' ? step(data) : data;
        currentV += 1;
      }
      return { ...defaults, ...data };
    }

    function load() {
      const primary = parseVerified(safeGet(primaryKey));
      if (primary) return { data: migrate(primary), source: 'primary' };

      const backup = parseVerified(safeGet(backupKey));
      if (backup) {
        safeSet(primaryKey, JSON.stringify(backup));
        return { data: migrate(backup), source: 'backup_recovered' };
      }

      if (typeof legacyImporter === 'function') {
        try {
          const imported = legacyImporter();
          if (imported && typeof imported === 'object') {
            const merged = { ...defaults, ...imported };
            save(merged);
            return { data: merged, source: 'legacy_migrated' };
          }
        } catch (_) {}
      }

      return { data: JSON.parse(JSON.stringify(defaults)), source: 'defaults' };
    }

    function save(data) {
      const existingPrimary = safeGet(primaryKey);
      if (parseVerified(existingPrimary)) {
        safeSet(backupKey, existingPrimary);
      }
      const payload = {
        v: schemaVersion,
        gameId,
        updatedAt: Date.now(),
        checksum: fnv1a(JSON.stringify(data)),
        data
      };
      const res = safeSet(primaryKey, JSON.stringify(payload));
      requestPersistenceOnce();
      return res;
    }

    return { load, save, primaryKey, backupKey };
  }

  function isPortableKey(k) {
    return Boolean(
      k && (
        (k.startsWith('ds_save_') && k.endsWith('_primary')) ||
        k.startsWith('ds_meta_') ||
        k === 'ds_lang_prefs_v1' ||
        k === 'ds_child_profile_v1' ||
        k === 'ds_child_name' ||
        k === 'ds_anak' ||
        k === 'ds_last_game' ||
        k === 'dunia_sai_nama' ||
        k === 'sekata_ecd_v2' ||
        k === 'ashes_of_the_veyr_save_slot_0' ||
        k === 'ashes_veyr_lang' ||
        k === 'lembah_embun_v1' ||
        k === 'lembah_lang' ||
        k === 'lembah_rank_mine_v1' ||
        k.endsWith('_licence') ||
        k.endsWith('_lesen')
      )
    );
  }

  function exportAllGames() {
    const entries = {};
    try {
      for (let i = 0; i < global.localStorage.length; i++) {
        const k = global.localStorage.key(i);
        if (isPortableKey(k)) entries[k] = global.localStorage.getItem(k);
      }
    } catch (_) {}
    return {
      format: 'duniasai-gamesave',
      version: 1,
      exportedAt: new Date().toISOString(),
      checksum: fnv1a(JSON.stringify(entries)),
      entries
    };
  }

  function importAllGames(bundle, { mode = 'merge' } = {}) {
    if (!bundle || bundle.format !== 'duniasai-gamesave' || bundle.version !== 1 || !bundle.entries) {
      return { ok: false, reason: 'INVALID_FORMAT' };
    }
    if (fnv1a(JSON.stringify(bundle.entries)) !== bundle.checksum) {
      return { ok: false, reason: 'CHECKSUM_MISMATCH' };
    }
    let restored = 0;
    for (const [k, raw] of Object.entries(bundle.entries)) {
      if (!isPortableKey(k)) continue;
      if (mode === 'merge' && safeGet(k)) {
        const localEnv = parseVerified(safeGet(k));
        const incomingEnv = parseVerified(raw);
        if (localEnv && incomingEnv && localEnv.updatedAt >= incomingEnv.updatedAt) continue;
      }
      if (safeSet(k, raw).ok) restored += 1;
    }
    return { ok: true, restored };
  }

  global.DSSaveVault = { create, exportAllGames, importAllGames, fnv1a };
})(typeof window !== 'undefined' ? window : globalThis);
