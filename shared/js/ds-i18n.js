/* /shared/js/ds-i18n.js — Dunia S.A.I Offline-First BM / EN / DBP Jawi Localization Engine (DS-RD-20261212-1300-05) */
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

  // Shared DBP-compliant core UI glossary (zero rojak terms, 100% DBP codepoints)
  const dict = {
    'sys.backup': { ms: 'Sandaran Data', en: 'Data Backup', jawi: 'سندرن داتا' },
    'sys.backup_invalid': { ms: 'Format fail sandaran bersulit tidak sah', en: 'Invalid encrypted backup file format', jawi: 'فورمت فايل سندرن برسوليت تيدق صح' },
    'sys.restore_replace': { ms: 'Ganti Semua', en: 'Replace All', jawi: 'ڬنتي سموا' },
    'sys.restore_merge': { ms: 'Gabung Data', en: 'Merge Data', jawi: 'ڬابوڠ داتا' },
    'sys.event_conflict': { ms: 'Konflik rekod transaksi', en: 'Transaction record conflict', jawi: 'كونفليك ريكود ترنسكسي' },
    'sys.offline': { ms: 'Luar Talian', en: 'Offline Mode', jawi: 'لوار تالين' },
    'sys.settings': { ms: 'Tetapan', en: 'Settings', jawi: 'تتڤن' }
  };

  let state = loadState();
  let controlsBound = false;

  function loadState() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      const lang = parsed && (parsed.uiLang === 'en' || parsed.uiLang === 'jawi' || parsed.uiLang === 'ms')
        ? parsed.uiLang
        : (parsed && parsed.jawiOverlay ? 'jawi' : 'ms');
      return {
        uiLang: lang,
        jawiOverlay: lang === 'jawi' || Boolean(parsed && parsed.jawiOverlay)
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
    let text = key;
    if (entry) {
      if (state.uiLang === 'jawi') {
        text = entry.jawi || entry.ms || key;
      } else {
        text = entry[state.uiLang] || entry.ms || key;
      }
    }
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
    const entry = dict[key];
    if (state.uiLang === 'jawi' && entry && entry.jawi) {
      return '<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">' + escapeHtml(t(key, params)) + '</bdi>';
    }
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
    const isJawiMode = state.uiLang === 'jawi';
    if (document && document.documentElement) {
      document.documentElement.lang = isJawiMode ? 'ms-Arab' : state.uiLang;
      document.documentElement.dataset.lang = state.uiLang;
      document.documentElement.dataset.jawi = (isJawiMode || state.jawiOverlay) ? 'on' : 'off';
    }
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      const entry = dict[key];
      if (!entry) return;
      if (isJawiMode && entry.jawi) {
        el.innerHTML = '<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">' + escapeHtml(entry.jawi) + '</bdi>';
      } else {
        const allowJawi = el.hasAttribute('data-i18n-jawi');
        if (allowJawi && state.jawiOverlay && getJawi(key)) {
          el.innerHTML = renderBiDiLabel(key);
        } else {
          el.textContent = t(key);
        }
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
      const target = btn.getAttribute('data-lang-btn');
      btn.setAttribute('aria-pressed', String(target === state.uiLang));
    });
    scope.querySelectorAll('[data-jawi-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isJawiMode || state.jawiOverlay));
    });
  }

  function setPrefs(next) {
    if (!next || typeof next !== 'object') return;
    if (next.uiLang === 'ms' || next.uiLang === 'en' || next.uiLang === 'jawi') {
      state.uiLang = next.uiLang;
      if (next.uiLang === 'jawi') {
        state.jawiOverlay = true;
      } else if (typeof next.jawiOverlay !== 'boolean') {
        state.jawiOverlay = false;
      }
    }
    if (typeof next.jawiOverlay === 'boolean') {
      state.jawiOverlay = next.jawiOverlay;
      if (next.jawiOverlay && state.uiLang !== 'jawi' && !next.uiLang) {
        state.uiLang = 'jawi';
      } else if (!next.jawiOverlay && state.uiLang === 'jawi' && !next.uiLang) {
        state.uiLang = 'ms';
      }
    }
    saveState();
    applyDOM();
    if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      global.dispatchEvent(new CustomEvent('ds:langchange', { detail: { ...state } }));
    }
  }

  function bindControls() {
    if (controlsBound || typeof document === 'undefined') return;
    controlsBound = true;
    document.addEventListener('click', function (e) {
      const langBtn = e.target && e.target.closest ? e.target.closest('[data-lang-btn]') : null;
      if (langBtn) {
        const lang = langBtn.getAttribute('data-lang-btn');
        if (lang === 'ms' || lang === 'en' || lang === 'jawi') {
          setPrefs({ uiLang: lang, jawiOverlay: lang === 'jawi' });
        }
        return;
      }
      const jawiBtn = e.target && e.target.closest ? e.target.closest('[data-jawi-toggle]') : null;
      if (jawiBtn) {
        if (state.uiLang === 'jawi') {
          setPrefs({ uiLang: 'ms', jawiOverlay: false });
        } else {
          setPrefs({ uiLang: 'jawi', jawiOverlay: true });
        }
      }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        bindControls();
        applyDOM();
      });
    } else {
      bindControls();
      applyDOM();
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
    bindControls: bindControls,
    getState: function () { return { ...state }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
