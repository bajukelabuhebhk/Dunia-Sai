/* ==========================================================================
   /shared/ds-i18n.js — Dunia Sai Offline-First BM/EN/DBP-Jawi Engine v1.0
   Implements DS-RD-20261212-1300-05:
     - Persistent `ds_lang_prefs_v1` (safe in iOS Private Browsing)
     - `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-sub">` BiDi isolation
     - Runtime DBP Jawi codepoint linter (flags U+06AF, U+06CC, U+06A9, U+06C1)
     - Dispatches `ds:langchange` for TTS/game sync
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ds_lang_prefs_v1';
  const DEFAULT_STATE = { uiLang: 'ms', jawiOverlay: false };

  // Non-DBP Persian/Urdu lookalikes (codepoints kept via \u escapes so the
  // linter itself never introduces raw non-DBP glyphs into source files)
  const NON_DBP_CODEPOINTS = [
    { bad: '\u06a9', hex: 'U+06A9', name: 'Keheh (Persian Kaf)', fix: '\u0643', fixName: 'Arabic Kaf (U+0643)' },
    { bad: '\u06af', hex: 'U+06AF', name: 'Persian Gaf', fix: '\u06ac', fixName: 'DBP Malay Ga (U+06AC)' },
    { bad: '\u06cc', hex: 'U+06CC', name: 'Farsi Yeh', fix: '\u064a', fixName: 'Arabic Yeh (U+064A)' },
    { bad: '\u06c1', hex: 'U+06C1', name: 'Urdu Heh Goal', fix: '\u0647', fixName: 'Arabic Heh (U+0647)' },
  ];

  // Shared DBP-verified core UI glossary (zero non-DBP codepoints)
  const dict = {
    'sys.home':      { ms: 'Laman Utama', en: 'Home', jawi: 'لامن اوتام' },
    'sys.menu':      { ms: 'Menu', en: 'Menu', jawi: 'مينو' },
    'sys.play':      { ms: 'Mula Main', en: 'Play Now', jawi: 'مولا ماين' },
    'sys.replay':    { ms: 'Main Lagi', en: 'Play Again', jawi: 'ماين لاڬي' },
    'sys.change':    { ms: 'Tukar Tahap', en: 'Change Level', jawi: 'توكر تاهڤ' },
    'sys.stars':     { ms: 'Bintang', en: 'Stars', jawi: 'بينتڠ' },
    'sys.score':     { ms: 'Skor', en: 'Score', jawi: 'سكور' },
    'sys.hint':      { ms: 'Petunjuk', en: 'Hint', jawi: 'ڤتونجوق' },
    'sys.listen':    { ms: 'Dengar', en: 'Listen', jawi: 'دڠر' },
    'sys.classroom': { ms: 'Mod Kelas', en: 'Quiet Mode', jawi: 'مود كلس' },
    'sys.sound':     { ms: 'Bunyi', en: 'Sound', jawi: 'بوڽي' },
    'sys.music':     { ms: 'Muzik', en: 'Music', jawi: 'موزيك' },
    'sys.jawi':      { ms: 'Jawi', en: 'Jawi', jawi: 'جاوي' },
    'sys.backup':    { ms: 'Sandaran Data', en: 'Data Backup', jawi: 'سندرن داتا' },
    'sys.offline':   { ms: 'Luar Talian', en: 'Offline Ready', jawi: 'لوار تالين' },
    'sys.settings':  { ms: 'Tetapan', en: 'Settings', jawi: 'تتڤن' },
    'sys.all':       { ms: 'Semua', en: 'All', jawi: 'سموا' },
    'sys.next':      { ms: 'Seterusnya', en: 'Next', jawi: 'ستروسڽ' },
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      return {
        uiLang: parsed.uiLang === 'en' ? 'en' : 'ms',
        jawiOverlay: Boolean(parsed.jawiOverlay),
      };
    } catch (_) {
      return { ...DEFAULT_STATE };
    }
  }

  function saveState() {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...state, updatedAt: Date.now() })
        );
      }
    } catch (_) {
      /* Safe no-op in Private Browsing / restricted WebViews */
    }
  }

  function register(entries) {
    if (!entries || typeof entries !== 'object') return;
    Object.assign(dict, entries);
  }

  function t(key, params) {
    const entry = dict[key];
    let text = entry ? entry[state.uiLang] || entry.ms || key : key;
    if (params && typeof params === 'object') {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(v));
      }
    }
    return text;
  }

  function getJawi(key) {
    const entry = dict[key];
    return entry && entry.jawi ? entry.jawi : '';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderJawi(jawiStr, block = false) {
    if (!jawiStr) return '';
    const cls = block ? 'ds-jawi-block ds-jawi-only' : 'ds-jawi-sub ds-jawi-only';
    return `<bdi dir="rtl" lang="ms-Arab" class="${cls}">${escapeHtml(jawiStr)}</bdi>`;
  }

  function renderBiDiLabel(key, params) {
    const base = escapeHtml(t(key, params));
    const jawi = getJawi(key);
    if (!state.jawiOverlay || !jawi) return base;
    return `${base} <bdi dir="rtl" lang="ms-Arab" class="ds-jawi-sub">${escapeHtml(jawi)}</bdi>`;
  }

  function validateJawiCodepoints(jawiStr) {
    const issues = [];
    const str = String(jawiStr || '');
    for (const rule of NON_DBP_CODEPOINTS) {
      if (str.includes(rule.bad)) {
        issues.push(`${rule.hex} ${rule.name} found; replace with ${rule.fixName}`);
      }
    }
    return issues;
  }

  function applyDOM(root = document) {
    document.documentElement.lang = state.uiLang === 'en' ? 'en-MY' : 'ms-MY';
    document.documentElement.dataset.jawi = state.jawiOverlay ? 'on' : 'off';

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const allowJawi = el.hasAttribute('data-i18n-jawi');
      if (allowJawi && state.jawiOverlay && getJawi(key)) {
        el.innerHTML = renderBiDiLabel(key);
      } else {
        el.textContent = t(key);
      }
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
  }

  function setPrefs(next) {
    if (!next || typeof next !== 'object') return;
    if (next.uiLang === 'ms' || next.uiLang === 'en') state.uiLang = next.uiLang;
    if (typeof next.jawiOverlay === 'boolean') state.jawiOverlay = next.jawiOverlay;
    saveState();
    applyDOM();
    global.dispatchEvent(new CustomEvent('ds:langchange', { detail: { ...state } }));
  }

  function toggleLang() {
    setPrefs({ uiLang: state.uiLang === 'ms' ? 'en' : 'ms' });
  }

  function toggleJawi() {
    setPrefs({ jawiOverlay: !state.jawiOverlay });
  }

  global.DSI18n = {
    register,
    t,
    getJawi,
    renderJawi,
    renderBiDiLabel,
    validateJawiCodepoints,
    applyDOM,
    setPrefs,
    toggleLang,
    toggleJawi,
    getState: () => ({ ...state }),
  };
})(window);
