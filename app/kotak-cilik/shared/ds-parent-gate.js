/* ==========================================================================
   /shared/ds-parent-gate.js — Dynamic Parental Gate & Ruang Ibu Bapa Helper
   Implements Audit UX Laman Dunia Sai (ONSA 2025 & MCMC Child Protection Code):
     - Dynamic rotating adult challenge before opening Parent/Teacher controls
       or external links:
         1) Rotating multiplication challenge (e.g. 6 × 7 = ?)
         2) Number-word sequence challenge (e.g. "Tujuh, Dua, Sembilan" -> 729)
         3) Optional local 4-digit Parent PIN (FNV-1a hashed, zero server PII)
     - Renders compact Ruang Ibu Bapa progress cards (weekly minutes, active
       days, Laplace skill mastery tiers, soft screen-time selector, backup)
   ========================================================================== */
(function (global) {
  'use strict';

  const PIN_STORAGE_KEY = 'ds_parent_pin_hash_v1';
  const UNLOCK_TTL_MS = 5 * 60 * 1000;
  let unlockedUntil = 0;

  const DIGIT_WORDS_MS = ['Sifar', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Lapan', 'Sembilan'];
  const DIGIT_WORDS_EN = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

  function hashPin(pin) {
    if (global.DSSaveVault && typeof global.DSSaveVault.fnv1a === 'function') {
      return global.DSSaveVault.fnv1a(`ds-pin:${pin}`);
    }
    let h = 0x811c9dc5;
    const s = `ds-pin:${pin}`;
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function getPinHash() {
    try {
      return global.localStorage ? global.localStorage.getItem(PIN_STORAGE_KEY) : null;
    } catch (_) {
      return null;
    }
  }

  function setParentPin(pin4) {
    const clean = String(pin4 || '').replace(/\D/g, '');
    try {
      if (!clean) {
        if (global.localStorage) global.localStorage.removeItem(PIN_STORAGE_KEY);
        return { ok: true, cleared: true };
      }
      if (clean.length !== 4) return { ok: false, reason: 'MUST_BE_4_DIGITS' };
      if (global.localStorage) global.localStorage.setItem(PIN_STORAGE_KEY, hashPin(clean));
      return { ok: true, cleared: false };
    } catch (_) {
      return { ok: false, reason: 'STORAGE_UNAVAILABLE' };
    }
  }

  function hasParentPin() {
    return Boolean(getPinHash());
  }

  function generateChallenge(mode, lang) {
    const isEn = lang === 'en';
    if (mode === 'words') {
      const digits = [
        1 + Math.floor(Math.random() * 9),
        1 + Math.floor(Math.random() * 9),
        1 + Math.floor(Math.random() * 9),
      ];
      const dict = isEn ? DIGIT_WORDS_EN : DIGIT_WORDS_MS;
      const prompt = digits.map((d) => dict[d]).join(', ');
      return {
        mode: 'words',
        prompt: isEn ? `Type these digits: ${prompt}` : `Taip nombor ini: ${prompt}`,
        answer: digits.join(''),
        maxLen: 3,
      };
    }
    const a = 4 + Math.floor(Math.random() * 6); // 4..9
    const b = 3 + Math.floor(Math.random() * 7); // 3..9
    return {
      mode: 'math',
      prompt: `${a} × ${b} = ?`,
      answer: String(a * b),
      maxLen: 2,
    };
  }

  function lockNow() {
    unlockedUntil = 0;
  }

  function requestAccess({ lang = 'ms', forcePrompt = false, title, onSuccess } = {}) {
    if (!forcePrompt && Date.now() < unlockedUntil) {
      if (typeof onSuccess === 'function') onSuccess();
      return;
    }

    const existing = document.getElementById('ds-parent-gate-modal');
    if (existing) existing.remove();

    const isEn = lang === 'en';
    const pinActive = hasParentPin();
    let mode = pinActive ? 'pin' : Math.random() < 0.5 ? 'math' : 'words';
    let challenge = mode === 'pin' ? null : generateChallenge(mode, lang);

    const backdrop = document.createElement('div');
    backdrop.id = 'ds-parent-gate-modal';
    backdrop.className = 'ds-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML = `
      <div class="ds-modal-card ds-gate-card">
        <div class="ds-gate-badge">${isEn ? '🔒 Grown-Ups Only' : '🔒 Ruang Ibu Bapa & Guru'}</div>
        <h2 class="ds-modal-title">${title || (isEn ? 'Parent Verification' : 'Pengesahan Ibu Bapa')}</h2>
        <p class="ds-gate-prompt" id="ds-gate-prompt"></p>
        <div class="ds-gate-input-row">
          <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off"
                 id="ds-gate-input" class="ds-gate-input"
                 placeholder="${isEn ? 'Enter answer' : 'Masukkan jawapan'}" />
          <button type="button" class="ds-btn ds-btn-leaf ds-gate-submit" id="ds-gate-submit">
            ${isEn ? 'Open' : 'Buka'}
          </button>
        </div>
        <div class="ds-gate-feedback" id="ds-gate-feedback" aria-live="polite"></div>
        <div class="ds-gate-footer">
          <button type="button" class="ds-gate-link" id="ds-gate-switch">
            ${pinActive ? (isEn ? 'Use math challenge' : 'Guna soalan darab') : isEn ? 'Different question' : 'Tukar soalan'}
          </button>
          <button type="button" class="ds-gate-link" id="ds-gate-cancel">
            ${isEn ? 'Cancel' : 'Batal'}
          </button>
        </div>
      </div>
    `;

    const promptEl = backdrop.querySelector('#ds-gate-prompt');
    const inputEl = backdrop.querySelector('#ds-gate-input');
    const feedbackEl = backdrop.querySelector('#ds-gate-feedback');
    const switchBtn = backdrop.querySelector('#ds-gate-switch');

    function refreshPrompt() {
      feedbackEl.textContent = '';
      inputEl.value = '';
      if (mode === 'pin') {
        promptEl.textContent = isEn ? 'Enter your 4-digit Parent PIN:' : 'Masukkan PIN 4-digit Ibu Bapa:';
        inputEl.maxLength = 4;
        inputEl.type = 'password';
        switchBtn.textContent = isEn ? 'Forgot PIN? Use adult check' : 'Lupa PIN? Guna soalan dewasa';
      } else {
        challenge = generateChallenge(mode, lang);
        promptEl.textContent = challenge.prompt;
        inputEl.maxLength = challenge.maxLen + 1;
        inputEl.type = 'text';
        switchBtn.textContent = isEn ? 'Try another question' : 'Tukar soalan lain';
      }
      setTimeout(() => inputEl.focus(), 40);
    }

    function verify() {
      const val = inputEl.value.trim().replace(/\s+/g, '');
      const ok = mode === 'pin' ? hashPin(val) === getPinHash() : val === challenge.answer;
      if (ok) {
        unlockedUntil = Date.now() + UNLOCK_TTL_MS;
        backdrop.remove();
        if (typeof onSuccess === 'function') onSuccess();
      } else {
        feedbackEl.textContent = isEn
          ? 'Not quite — try a fresh question.'
          : 'Kurang tepat — cuba soalan baharu ya.';
        if (mode !== 'pin') {
          challenge = generateChallenge(mode, lang);
          promptEl.textContent = challenge.prompt;
        }
        inputEl.value = '';
        inputEl.focus();
      }
    }

    backdrop.querySelector('#ds-gate-submit').addEventListener('click', verify);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        verify();
      } else if (e.key === 'Escape') {
        backdrop.remove();
      }
    });
    switchBtn.addEventListener('click', () => {
      mode = mode === 'math' ? 'words' : 'math';
      refreshPrompt();
    });
    backdrop.querySelector('#ds-gate-cancel').addEventListener('click', () => backdrop.remove());
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.remove();
    });

    document.body.appendChild(backdrop);
    refreshPrompt();
  }

  function renderParentReportHTML(snapshot, lang = 'ms') {
    const isEn = lang === 'en';
    const skillsHtml = (snapshot.skills || [])
      .map((sk) => {
        const name = isEn ? sk.label.en || sk.skillId : sk.label.ms || sk.skillId;
        const tierLabel = isEn ? sk.tier.en : sk.tier.ms;
        const statsText =
          sk.attempts > 0
            ? `${sk.accuracyPct}% (${sk.successes}/${sk.attempts})`
            : isEn
            ? 'Not played yet'
            : 'Belum dicuba';
        return `
          <div class="ds-report-skill">
            <div>
              <strong>${name}</strong>
              <span class="ds-report-meta">${statsText}</span>
            </div>
            <span class="ds-tier-chip">${sk.tier.icon} ${tierLabel}</span>
          </div>
        `;
      })
      .join('');

    return `
      <div class="ds-report-box">
        <div class="ds-report-kpis">
          <div class="ds-report-kpi">
            <strong>${snapshot.weeklyMinutes} ${isEn ? 'min' : 'min'}</strong>
            <span>${isEn ? '7-Day Play' : 'Main 7 Hari'}</span>
          </div>
          <div class="ds-report-kpi">
            <strong>${snapshot.totalActiveDays}</strong>
            <span>${isEn ? 'Active Days' : 'Hari Aktif'}</span>
          </div>
          <div class="ds-report-kpi">
            <strong>${snapshot.totalRounds}</strong>
            <span>${isEn ? 'Races Done' : 'Pusingan'}</span>
          </div>
        </div>
        <div class="ds-report-skills">${skillsHtml}</div>
      </div>
    `;
  }

  global.DSParentGate = {
    requestAccess,
    lockNow,
    hasParentPin,
    setParentPin,
    renderParentReportHTML,
  };
})(window);
