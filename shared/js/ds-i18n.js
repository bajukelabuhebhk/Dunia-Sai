/* /shared/ds-i18n.js — Dunia Sai Offline-First BM / EN / DBP Jawi Localization Engine (DS-RD-20261212-1300-05) */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ds_lang_prefs_v1';
  const DEFAULT_STATE = { uiLang: 'ms', jawiOverlay: false };

  // Non-DBP Persian/Urdu lookalikes that break Malay Jawi ligatures or orthography
  const NON_DBP_CODEPOINTS = [
    { bad: '\u06A9', name: 'Keheh (Persian Kaf)', fix: '\u0643', fixName: 'Arabic Kaf (ك)' },
    { bad: '\u06AF', name: 'Persian Gaf (گ)', fix: '\u06AC', fixName: 'DBP Malay Ga (ڬ)' },
    { bad: '\u06CC', name: 'Farsi Yeh (ی)', fix: '\u064A', fixName: 'Arabic Yeh (ي)' },
    { bad: '\u06C1', name: 'He Goal (ہ)', fix: '\u0647', fixName: 'Arabic Heh (ه)' }
  ];

  // Shared DBP-compliant core UI glossary (zero rojak terms)
  const dict = {
    'sys.backup': { ms: 'Sandaran Data', en: 'Data Backup', jawi: 'سندرن داتا' },
    'sys.backup_invalid': { ms: 'Format fail sandaran bersulit tidak sah', en: 'Invalid encrypted backup file format', jawi: 'فورمت فايل سندرن برسوليت تيدق صح' },
    'sys.restore_replace': { ms: 'Ganti Semua', en: 'Replace All', jawi: 'ڬنتي سموا' },
    'sys.restore_merge': { ms: 'Gabung Data', en: 'Merge Data', jawi: 'ڬابوڠ داتا' },
    'sys.event_conflict': { ms: 'Konflik rekod transaksi', en: 'Transaction record conflict', jawi: 'کونفليک ريکود ترنسکسي' },
    'sys.offline': { ms: 'Luar Talian', en: 'Offline Mode', jawi: 'لوار تالين' },
    'sys.settings': { ms: 'Tetapan', en: 'Settings', jawi: 'تتڤن' }
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      return {
        uiLang: parsed && parsed.uiLang === 'en' ? 'en' : 'ms',
        jawiOverlay: Boolean(parsed && parsed.jawiOverlay)
      };
    } catch (_) {
      return { ...DEFAULT_STATE };
    }
  }

  function saveState() {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          ...state,
          updatedAt: Date.now()
        }));
      }
    } catch (_) {
      /* Safe no-op in restricted WebViews or iOS Private Browsing */
    }
  }

  function register(entries) {
    if (!entries || typeof entries !== 'object') return;
    Object.assign(dict, entries);
  }

  function t(key, params) {
    const entry = dict[key];
    let text = entry ? (entry[state.uiLang] || entry.ms || key) : key;
    if (params) {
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

  // BiDi-safe HTML helper: isolates RTL Jawi from LTR Ringgit/numbers
  function renderBiDiLabel(key, params) {
    const base = escapeHtml(t(key, params));
    if (!state.jawiOverlay) return base;
    const jawi = getJawi(key);
    if (!jawi) return base;
    return base + ' <bdi dir="rtl" lang="ms-Arab" class="ds-jawi-sub">' + escapeHtml(jawi) + '</bdi>';
  }

  function validateJawiCodepoints(jawiStr) {
    const issues = [];
    const s = String(jawiStr || '');
    for (const rule of NON_DBP_CODEPOINTS) {
      if (s.includes(rule.bad)) {
        issues.push(rule.name + ' found; replace with ' + rule.fixName);
      }
    }
    return issues;
  }

  function applyDOM(root) {
    const scope = root || document;
    if (document && document.documentElement) {
      document.documentElement.lang = state.uiLang;
      document.documentElement.dataset.jawi = state.jawiOverlay ? 'on' : 'off';
    }
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (!dict[key]) return;
      const allowJawi = el.hasAttribute('data-i18n-jawi');
      if (allowJawi && state.jawiOverlay && getJawi(key)) {
        el.innerHTML = renderBiDiLabel(key);
      } else {
        el.textContent = t(key);
      }
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) el.setAttribute('placeholder', t(key));
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-aria');
      if (dict[key]) el.setAttribute('aria-label', t(key));
    });
    scope.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === state.uiLang));
    });
    scope.querySelectorAll('[data-jawi-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(state.jawiOverlay));
    });
  }

  function setPrefs(next) {
    if (!next || typeof next !== 'object') return;
    if (next.uiLang === 'ms' || next.uiLang === 'en') state.uiLang = next.uiLang;
    if (typeof next.jawiOverlay === 'boolean') state.jawiOverlay = next.jawiOverlay;
    saveState();
    applyDOM();
    if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      global.dispatchEvent(new CustomEvent('ds:langchange', { detail: { ...state } }));
    }
  }

  global.DSI18n = {
    register: register,
    t: t,
    getJawi: getJawi,
    renderBiDiLabel: renderBiDiLabel,
    validateJawiCodepoints: validateJawiCodepoints,
    applyDOM: applyDOM,
    setPrefs: setPrefs,
    getState: function () { return { ...state }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
