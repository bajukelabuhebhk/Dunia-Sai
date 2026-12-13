/* ==========================================================================
   /shared/ds-save-vault.js — Dunia Sai Dual-Slot Atomic Save Vault v1.0
   Implements DS-RD-20261212-1600-08:
     - Dual-slot primary + backup saves with FNV-1a 32-bit checksum self-heal
     - Zero crashes in iOS Private Browsing / QuotaExceededError (memory fallback)
     - Proactive navigator.storage.persist()
     - Shared Child Profile (`ds_child_profile_v1`) + portable JSON export/import
   ========================================================================== */
(function (global) {
  'use strict';

  const memoryFallback = new Map();
  const PROFILE_KEY = 'ds_child_profile_v1';

  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function safeGet(key) {
    if (global.DS_CLASSROOM_EPHEMERAL) {
      return memoryFallback.has(key) ? memoryFallback.get(key) : null;
    }
    try {
      return global.localStorage
        ? global.localStorage.getItem(key)
        : memoryFallback.get(key) || null;
    } catch (_) {
      return memoryFallback.get(key) || null;
    }
  }

  function safeSet(key, val) {
    memoryFallback.set(key, val);
    if (global.DS_CLASSROOM_EPHEMERAL) {
      return { ok: true, mode: 'ephemeral' };
    }
    try {
      if (global.localStorage) {
        global.localStorage.setItem(key, val);
        return { ok: true, mode: 'localStorage' };
      }
      return { ok: true, mode: 'memory' };
    } catch (err) {
      const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
      global.dispatchEvent(
        new CustomEvent('ds:storage-warning', {
          detail: { key, reason: isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_BLOCKED' },
        })
      );
      return {
        ok: false,
        mode: 'memory',
        reason: isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_BLOCKED',
      };
    }
  }

  function clearEphemeral() {
    memoryFallback.clear();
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

  let persistRequested = false;
  function requestPersistenceOnce() {
    if (persistRequested) return;
    persistRequested = true;
    try {
      if (global.navigator && global.navigator.storage && global.navigator.storage.persist) {
        global.navigator.storage.persist().catch(() => {});
      }
    } catch (_) {}
  }

  function create(gameId, { schemaVersion = 1, defaults = {}, migrations = {}, legacyImporter = null } = {}) {
    const primaryKey = `ds_save_${gameId}_primary`;
    const backupKey = `ds_save_${gameId}_backup`;

    function cloneDefaults() {
      return JSON.parse(JSON.stringify(defaults));
    }

    function migrate(env) {
      let currentV = env.v || 1;
      let data = env.data;
      while (currentV < schemaVersion) {
        const step = migrations[currentV];
        data = typeof step === 'function' ? step(data) : data;
        currentV += 1;
      }
      return { ...cloneDefaults(), ...data };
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
            const merged = { ...cloneDefaults(), ...imported };
            save(merged);
            return { data: merged, source: 'legacy_migrated' };
          }
        } catch (_) {}
      }

      return { data: cloneDefaults(), source: 'defaults' };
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
        data,
      };
      const res = safeSet(primaryKey, JSON.stringify(payload));
      requestPersistenceOnce();
      return res;
    }

    return { load, save, primaryKey, backupKey };
  }

  function getChildProfile() {
    try {
      const raw = safeGet(PROFILE_KEY);
      if (!raw) return { name: '' };
      const parsed = JSON.parse(raw);
      return { name: typeof parsed.name === 'string' ? parsed.name.trim().slice(0, 24) : '' };
    } catch (_) {
      return { name: '' };
    }
  }

  function setChildProfile(profile) {
    const clean = {
      name: typeof profile?.name === 'string' ? profile.name.trim().slice(0, 24) : '',
      updatedAt: Date.now(),
    };
    safeSet(PROFILE_KEY, JSON.stringify(clean));
    global.dispatchEvent(new CustomEvent('ds:profilechange', { detail: clean }));
    return clean;
  }

  function getGameSummary(gameId) {
    const env = parseVerified(safeGet(`ds_save_${gameId}_primary`));
    if (!env || !env.data) return { totalStars: 0, plays: 0, stickers: [] };
    const d = env.data;
    const modes = d.modes || d.missions || {};
    let totalStars = 0;
    let plays = 0;
    for (const m of Object.values(modes)) {
      if (m && typeof m === 'object') {
        totalStars += Number(m.bestStars || 0);
        plays += Number(m.plays || 0);
      }
    }
    return {
      totalStars: Math.max(Number(d.totalStars || 0), totalStars),
      plays,
      stickers: Array.isArray(d.stickers) ? d.stickers : [],
    };
  }

  function exportAllGames() {
    const entries = {};
    try {
      for (let i = 0; i < global.localStorage.length; i += 1) {
        const k = global.localStorage.key(i);
        if (
          k &&
          ((k.startsWith('ds_save_') && k.endsWith('_primary')) ||
            k.startsWith('ds_meta_') ||
            k === 'ds_lang_prefs_v1' ||
            k === PROFILE_KEY)
        ) {
          entries[k] = global.localStorage.getItem(k);
        }
      }
    } catch (_) {}
    return {
      format: 'duniasai-gamesave',
      version: 1,
      exportedAt: new Date().toISOString(),
      checksum: fnv1a(JSON.stringify(entries)),
      entries,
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
      if (!(k.startsWith('ds_save_') || k.startsWith('ds_meta_') || k === 'ds_lang_prefs_v1' || k === PROFILE_KEY)) {
        continue;
      }
      if (mode === 'merge' && safeGet(k)) {
        const localEnv = parseVerified(safeGet(k));
        const incomingEnv = parseVerified(raw);
        if (localEnv && incomingEnv && localEnv.updatedAt >= incomingEnv.updatedAt) continue;
      }
      if (safeSet(k, raw).ok) restored += 1;
    }
    return { ok: true, restored };
  }

  global.DSSaveVault = {
    create,
    getChildProfile,
    setChildProfile,
    getGameSummary,
    exportAllGames,
    importAllGames,
    clearEphemeral,
    fnv1a,
  };
})(window);
