/* ==========================================================================
   /shared/ds-meta-progress.js — Non-Manipulative SDT Meta-Loop & Healthy Pacing
   Implements DS-RD-20261212-1500-07 (P2-05) & Audit UX Ruang Ibu Bapa:
     - Zero-decay monotonic activeDays (never punishes missed days)
     - Weekly play-minute tracking (localStorage only, zero PII/telemetry)
     - Laplace-smoothed 3-tier skill mastery: M(k) = (successes + 1) / (attempts + 2)
       (Perantis -> Wira Muda -> Legenda; once earned, never demoted!)
     - Configurable Healthy Session Soft Break Nudge (15 / 20 / 30 min or 3 rounds)
       with warm, non-punitive mascot break modal ("Rehatkan Mata Sekejap!")
   ========================================================================== */
(function (global) {
  'use strict';

  const DEFAULT_BREAK_MINUTES = 20;
  const ROUND_SOFT_CAP = 3;
  const TIER_ORDER = ['mula', 'perantis', 'wira', 'legenda'];

  const TIERS = {
    mula: { id: 'mula', ms: 'Baru Mula', en: 'Just Starting', icon: '🌱' },
    perantis: { id: 'perantis', ms: 'Perantis', en: 'Apprentice', icon: '⭐' },
    wira: { id: 'wira', ms: 'Wira Muda', en: 'Young Hero', icon: '🏅' },
    legenda: { id: 'legenda', ms: 'Legenda', en: 'Legend', icon: '👑' },
  };

  const memoryStore = new Map();

  function todayKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function safeGet(key) {
    if (global.DS_CLASSROOM_EPHEMERAL) return memoryStore.get(key) || null;
    try {
      return global.localStorage ? global.localStorage.getItem(key) : memoryStore.get(key) || null;
    } catch (_) {
      return memoryStore.get(key) || null;
    }
  }

  function safeSet(key, val) {
    memoryStore.set(key, val);
    if (global.DS_CLASSROOM_EPHEMERAL) return;
    try {
      if (global.localStorage) global.localStorage.setItem(key, val);
    } catch (_) {}
  }

  function createEngine(gameId, { skillLabels = {}, defaultBreakMinutes = DEFAULT_BREAK_MINUTES } = {}) {
    const storageKey = `ds_meta_${gameId}_v1`;
    const sessionStart = Date.now();
    let lastMinuteTick = Date.now();
    let roundsThisSession = 0;
    let breakNudgeShown = false;

    function load() {
      const defaults = {
        v: 1,
        gameId,
        activeDates: [],
        dailyMinutes: {},
        skills: {},
        totalRounds: 0,
        breakMinutes: defaultBreakMinutes,
        updatedAt: Date.now(),
      };
      try {
        const raw = safeGet(storageKey);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          ...defaults,
          ...parsed,
          activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
          dailyMinutes: parsed.dailyMinutes && typeof parsed.dailyMinutes === 'object' ? parsed.dailyMinutes : {},
          skills: parsed.skills && typeof parsed.skills === 'object' ? parsed.skills : {},
        };
      } catch (_) {
        return defaults;
      }
    }

    let meta = load();

    function save() {
      meta.updatedAt = Date.now();
      safeSet(storageKey, JSON.stringify(meta));
    }

    function recordActiveDay() {
      const key = todayKey();
      if (!meta.activeDates.includes(key)) {
        meta.activeDates.push(key);
        if (meta.activeDates.length > 400) meta.activeDates = meta.activeDates.slice(-400);
      }
    }

    function flushPlayMinutes() {
      const now = Date.now();
      const deltaMs = now - lastMinuteTick;
      if (deltaMs < 15000) return;
      lastMinuteTick = now;
      const mins = Math.min(10, deltaMs / 60000);
      const key = todayKey();
      meta.dailyMinutes[key] = Number(((meta.dailyMinutes[key] || 0) + mins).toFixed(2));
      recordActiveDay();
      // Keep last 30 days compact
      const keys = Object.keys(meta.dailyMinutes).sort();
      if (keys.length > 30) {
        keys.slice(0, keys.length - 30).forEach((k) => delete meta.dailyMinutes[k]);
      }
      save();
    }

    function computeTierId(attempts, successes, score) {
      if (attempts >= 16 && score >= 0.85) return 'legenda';
      if (attempts >= 8 && score >= 0.75) return 'wira';
      if (attempts >= 3 && successes >= 2) return 'perantis';
      return 'mula';
    }

    function recordSkillAttempt(skillId, isSuccess) {
      recordActiveDay();
      const cur = meta.skills[skillId] || { attempts: 0, successes: 0, bestTier: 'mula' };
      cur.attempts += 1;
      if (isSuccess) cur.successes += 1;
      const score = (cur.successes + 1) / (cur.attempts + 2);
      const calcTier = computeTierId(cur.attempts, cur.successes, score);
      // Never demote an earned badge (non-punitive SDT invariant)
      if (TIER_ORDER.indexOf(calcTier) > TIER_ORDER.indexOf(cur.bestTier || 'mula')) {
        cur.bestTier = calcTier;
      }
      meta.skills[skillId] = cur;
      flushPlayMinutes();
      save();
      return {
        attempts: cur.attempts,
        successes: cur.successes,
        score: Number(score.toFixed(3)),
        tier: TIERS[cur.bestTier] || TIERS.mula,
      };
    }

    function getSkillSummary(skillId) {
      const cur = meta.skills[skillId] || { attempts: 0, successes: 0, bestTier: 'mula' };
      const score = cur.attempts > 0 ? (cur.successes + 1) / (cur.attempts + 2) : 0;
      const accuracyPct = cur.attempts > 0 ? Math.round((cur.successes / cur.attempts) * 100) : 0;
      return {
        skillId,
        label: skillLabels[skillId] || { ms: skillId, en: skillId },
        attempts: cur.attempts,
        successes: cur.successes,
        accuracyPct,
        score: Number(score.toFixed(3)),
        tier: TIERS[cur.bestTier] || TIERS.mula,
      };
    }

    function getWeeklyMinutes() {
      flushPlayMinutes();
      const now = new Date();
      let total = 0;
      for (let i = 0; i < 7; i += 1) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        total += Number(meta.dailyMinutes[todayKey(d)] || 0);
      }
      return Math.round(total);
    }

    function setBreakMinutes(mins) {
      const allowed = [15, 20, 30, 0];
      meta.breakMinutes = allowed.includes(Number(mins)) ? Number(mins) : DEFAULT_BREAK_MINUTES;
      save();
      return meta.breakMinutes;
    }

    function recordRoundComplete() {
      recordActiveDay();
      flushPlayMinutes();
      roundsThisSession += 1;
      meta.totalRounds = (meta.totalRounds || 0) + 1;
      save();

      const capMinutes = meta.breakMinutes;
      const elapsedMs = Date.now() - sessionStart;
      const hitTimeCap = capMinutes > 0 && elapsedMs >= capMinutes * 60 * 1000;
      const hitRoundCap = capMinutes > 0 && roundsThisSession >= ROUND_SOFT_CAP;
      const shouldSuggestBreak = !breakNudgeShown && (hitTimeCap || hitRoundCap);
      if (shouldSuggestBreak) breakNudgeShown = true;

      return {
        totalActiveDays: meta.activeDates.length,
        totalRounds: meta.totalRounds,
        roundsThisSession,
        weeklyMinutes: getWeeklyMinutes(),
        shouldSuggestBreak,
      };
    }

    function showBreakModal({ lang = 'ms', onContinue, onRest } = {}) {
      const existing = document.getElementById('ds-break-modal');
      if (existing) existing.remove();

      const isEn = lang === 'en';
      const el = document.createElement('div');
      el.id = 'ds-break-modal';
      el.className = 'ds-modal-backdrop';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.innerHTML = `
        <div class="ds-modal-card ds-break-card">
          <div class="ds-break-emoji" aria-hidden="true">🌤️🥤</div>
          <h2 class="ds-modal-title">${isEn ? 'Time for a Quick Eye Break!' : 'Masa Rehatkan Mata Sekejap!'}</h2>
          <p class="ds-modal-desc">
            ${
              isEn
                ? 'Awesome playing today! Drink some water, stretch your arms, and look out the window for 20 seconds.'
                : 'Hebat bermain hari ini! Jom minum air kosong, regangkan badan, dan lihat jauh ke luar tingkap selama 20 saat.'
            }
          </p>
          <div class="ds-modal-actions">
            <button type="button" class="ds-btn ds-btn-leaf" data-act="rest">
              ${isEn ? '🌿 Rest Now' : '🌿 Rehat Sekarang'}
            </button>
            <button type="button" class="ds-btn ds-btn-mango" data-act="more">
              ${isEn ? '🏁 Play 1 More Round' : '🏁 Main 1 Pusingan Lagi'}
            </button>
          </div>
        </div>
      `;

      el.querySelector('[data-act="rest"]').addEventListener('click', () => {
        el.remove();
        if (typeof onRest === 'function') onRest();
      });
      el.querySelector('[data-act="more"]').addEventListener('click', () => {
        el.remove();
        if (typeof onContinue === 'function') onContinue();
      });
      document.body.appendChild(el);
    }

    function getSnapshot() {
      flushPlayMinutes();
      return {
        gameId,
        totalActiveDays: meta.activeDates.length,
        totalRounds: meta.totalRounds || 0,
        weeklyMinutes: getWeeklyMinutes(),
        breakMinutes: meta.breakMinutes,
        skills: Object.keys({ ...skillLabels, ...meta.skills }).map(getSkillSummary),
      };
    }

    // Track passive session time when tab hides
    if (global.document) {
      global.document.addEventListener('visibilitychange', () => {
        if (global.document.hidden) flushPlayMinutes();
        else lastMinuteTick = Date.now();
      });
    }

    return {
      recordSkillAttempt,
      getSkillSummary,
      recordRoundComplete,
      getWeeklyMinutes,
      setBreakMinutes,
      showBreakModal,
      getSnapshot,
      reload() {
        meta = load();
        return meta;
      },
    };
  }

  global.DSMetaProgress = {
    createEngine,
    TIERS,
    DEFAULT_BREAK_MINUTES,
    ROUND_SOFT_CAP,
  };
})(window);
