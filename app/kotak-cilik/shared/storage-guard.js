/* ==========================================================================
   /shared/storage-guard.js — iOS 7-Day, WebView & Low-RAM Canvas Guardrails
   Implements DS-RD-20261212-1000-02 (P1-04 & P2-03):
     - Proactive idempotent navigator.storage.persist() on first interaction
     - Non-intrusive dismissible hint for iOS Safari non-standalone mode &
       in-app WebViews (WhatsApp, Facebook, Instagram, TikTok, Line)
     - getOptimalCanvasDpr(): caps DPR <= 1.5 on deviceMemory <= 4 GB
     - onVisibilityPause(): clean tab/lock-screen canvas loop suspend/resume
   ========================================================================== */
(function (global) {
  'use strict';

  const DISMISS_KEY = 'ds_storage_notice_dismissed_v1';
  let persistedRequested = false;

  function requestPersistenceOnce() {
    if (persistedRequested) return;
    persistedRequested = true;
    try {
      if (global.navigator && global.navigator.storage && global.navigator.storage.persist) {
        global.navigator.storage.persist().catch(() => {});
      }
    } catch (_) {}
  }

  function detectEnvironment() {
    const ua = (global.navigator && global.navigator.userAgent) || '';
    const isInAppWebView = /(FBAN|FBAV|Instagram|TikTok|BytedanceWebview|Line\/|MicroMessenger|WhatsApp)/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (ua.includes('Macintosh') && global.navigator.maxTouchPoints > 1);
    const isStandalone =
      Boolean(global.navigator && global.navigator.standalone) ||
      Boolean(global.matchMedia && global.matchMedia('(display-mode: standalone)').matches);
    return { isInAppWebView, isIOS, isStandalone };
  }

  function getOptimalCanvasDpr() {
    const raw = global.devicePixelRatio || 1;
    const mem = global.navigator && typeof global.navigator.deviceMemory === 'number'
      ? global.navigator.deviceMemory
      : 8;
    const cap = mem <= 4 ? 1.5 : 2;
    return Math.min(raw, cap);
  }

  function onVisibilityPause(onPause, onResume) {
    if (!global.document) return () => {};
    const handler = () => {
      if (global.document.hidden) {
        if (typeof onPause === 'function') onPause();
      } else if (typeof onResume === 'function') {
        onResume();
      }
    };
    global.document.addEventListener('visibilitychange', handler);
    return () => global.document.removeEventListener('visibilitychange', handler);
  }

  function showHintIfNeeded(lang = 'ms') {
    if (!global.document) return;
    try {
      if (global.sessionStorage && global.sessionStorage.getItem(DISMISS_KEY) === '1') return;
    } catch (_) {}

    const { isInAppWebView, isIOS, isStandalone } = detectEnvironment();
    if (!isInAppWebView && !(isIOS && !isStandalone)) return;

    const existing = global.document.getElementById('ds-storage-guard-pill');
    if (existing) return;

    const isEn = lang === 'en';
    const text = isInAppWebView
      ? isEn
        ? 'Tip: Open in Chrome/Safari so stars stay saved.'
        : 'Tip: Buka di Chrome/Safari supaya bintang kekal tersimpan.'
      : isEn
      ? 'Tip: Tap Share → Add to Home Screen to keep saves safe on iPhone/iPad.'
      : 'Tip: Tekan Kongsi → Tambah ke Skrin Utama supaya rekod kekal di iPhone/iPad.';

    const bar = global.document.createElement('div');
    bar.id = 'ds-storage-guard-pill';
    bar.className = 'ds-storage-guard-pill';
    bar.innerHTML = `
      <span>💾 ${text}</span>
      <button type="button" aria-label="${isEn ? 'Close' : 'Tutup'}">✕</button>
    `;
    bar.querySelector('button').addEventListener('click', () => {
      bar.remove();
      try {
        if (global.sessionStorage) global.sessionStorage.setItem(DISMISS_KEY, '1');
      } catch (_) {}
    });
    global.document.body.appendChild(bar);
  }

  function init({ lang = 'ms' } = {}) {
    if (global.window) {
      global.window.addEventListener('pointerdown', requestPersistenceOnce, { once: true, passive: true });
      global.window.addEventListener('keydown', requestPersistenceOnce, { once: true, passive: true });
    }
    showHintIfNeeded(lang);
  }

  global.DSStorageGuard = {
    init,
    requestPersistenceOnce,
    detectEnvironment,
    getOptimalCanvasDpr,
    onVisibilityPause,
  };
})(window);
