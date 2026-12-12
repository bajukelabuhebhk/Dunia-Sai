// /shared/ds-meta-progress.js — DUNIA S.A.I Non-Manipulative SDT Meta Engine v1.0 (DS-RD-20261212-1500-07)
// Zero-FOMO cumulative progress, deterministic mastery tiers & 20-minute healthy break nudge (UNICEF RITEC / UK ICO Standard 13).
(function (global) {
  'use strict';

  const SESSION_SOFT_CAP_MS = 20 * 60 * 1000;
  const SHIFT_SOFT_CAP = 3;

  const TIERS = [
    { id: 'legenda', minSuccess: 30, minScore: 0.85, labelMs: 'Legenda Pasar Malam', labelEn: 'Night Market Legend' },
    { id: 'usahawan', minSuccess: 15, minScore: 0.75, labelMs: 'Usahawan Muda', labelEn: 'Young Entrepreneur' },
    { id: 'perantis', minSuccess: 5,  minScore: 0.60, labelMs: 'Perantis', labelEn: 'Apprentice' }
  ];

  function createDefaultMeta(gameId) {
    return {
      schemaVersion: 1,
      gameId,
      activeDates: [],
      tokens: 0,
      skills: {},
      collectionCounts: {},
      unlockedCosmetics: [],
      equippedCosmetics: {},
      sedekahCount: 0
    };
  }

  function createEngine(gameId) {
    const storageKey = `ds_meta_${gameId}_v1`;
    let meta = load();
    const sessionStart = Date.now();
    let shiftsThisSession = 0;
    let breakNudgeShown = false;

    function load() {
      try {
        const raw = global.localStorage && global.localStorage.getItem(storageKey);
        if (!raw) return createDefaultMeta(gameId);
        return { ...createDefaultMeta(gameId), ...JSON.parse(raw) };
      } catch (_) {
        return createDefaultMeta(gameId);
      }
    }

    function save() {
      try {
        if (global.localStorage) global.localStorage.setItem(storageKey, JSON.stringify(meta));
      } catch (_) {}
    }

    function recordActiveDay() {
      const today = new Date().toISOString().slice(0, 10);
      if (!meta.activeDates.includes(today)) {
        meta.activeDates.push(today);
        save();
      }
    }

    function recordSkillAttempt(skillId, isSuccess) {
      recordActiveDay();
      if (!meta.skills[skillId]) meta.skills[skillId] = { attempts: 0, successes: 0 };
      meta.skills[skillId].attempts += 1;
      if (isSuccess) meta.skills[skillId].successes += 1;
      save();
      return getSkillTier(skillId);
    }

    function getSkillTier(skillId) {
      const s = meta.skills[skillId] || { attempts: 0, successes: 0 };
      const score = (s.successes + 1) / (s.attempts + 2);
      const tier = TIERS.find(t => s.successes >= t.minSuccess && score >= t.minScore) || null;
      return { ...s, score: Number(score.toFixed(3)), tier };
    }

    function recordCollectionItem(itemId) {
      meta.collectionCounts[itemId] = (meta.collectionCounts[itemId] || 0) + 1;
      save();
      return { count: meta.collectionCounts[itemId], unlocked: meta.collectionCounts[itemId] >= 3 };
    }

    function unlockCosmetic(cosmeticId, tokenCost) {
      if (meta.unlockedCosmetics.includes(cosmeticId)) return { ok: true, alreadyOwned: true };
      if (meta.tokens < tokenCost) return { ok: false, reason: 'INSUFFICIENT_TOKENS' };
      meta.tokens -= tokenCost;
      meta.unlockedCosmetics.push(cosmeticId);
      save();
      return { ok: true, remainingTokens: meta.tokens };
    }

    function recordShiftComplete({ donatedSurplus = false, tokensEarned = 1 } = {}) {
      recordActiveDay();
      shiftsThisSession += 1;
      meta.tokens += Math.max(0, tokensEarned);
      if (donatedSurplus) meta.sedekahCount += 1;
      save();
      const elapsed = Date.now() - sessionStart;
      const shouldSuggestBreak = !breakNudgeShown && (elapsed >= SESSION_SOFT_CAP_MS || shiftsThisSession >= SHIFT_SOFT_CAP);
      if (shouldSuggestBreak) breakNudgeShown = true;
      return {
        totalActiveDays: meta.activeDates.length,
        tokens: meta.tokens,
        sedekahCount: meta.sedekahCount,
        shouldSuggestBreak
      };
    }

    return {
      recordSkillAttempt,
      getSkillTier,
      recordCollectionItem,
      unlockCosmetic,
      recordShiftComplete,
      getSnapshot: () => JSON.parse(JSON.stringify(meta))
    };
  }

  global.DSMetaProgress = { createEngine, SESSION_SOFT_CAP_MS, SHIFT_SOFT_CAP };
})(typeof window !== 'undefined' ? window : globalThis);
