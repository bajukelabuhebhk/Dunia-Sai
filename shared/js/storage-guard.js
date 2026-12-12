/* /shared/storage-guard.js — Dunia Sai Storage Resilience, iOS 7-Day & WebView Guard (DS-RD-20261212-1000-02 P1-04) */
(function (global) {
  'use strict';

  const DISMISS_KEY = 'ds_storage_guard_dismissed_at';
  const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;
  let persistAttempted = false;

  function detectEnvironment() {
    const ua = (global.navigator && global.navigator.userAgent) || '';
    const isIOS = /iPad|iPhone|iPod/i.test(ua) || (global.navigator && global.navigator.platform === 'MacIntel' && global.navigator.maxTouchPoints > 1);
    const isStandalone = Boolean(
      (global.navigator && global.navigator.standalone === true) ||
      (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches)
    );
    const isInAppWebView = /(FBAN|FBAV|Instagram|Musical_ly|BytedanceWebview|TikTok|Line\/|MicroMessenger|WhatsApp)/i.test(ua);
    return {
      isIOS: isIOS,
      isStandalone: isStandalone,
      isInAppWebView: isInAppWebView,
      needsIosHomeScreen: isIOS && !isStandalone
    };
  }

  async function ensurePersistentStorage() {
    if (persistAttempted) return { supported: Boolean(navigator.storage && navigator.storage.persist), persisted: null };
    persistAttempted = true;
    if (!global.navigator || !global.navigator.storage || !global.navigator.storage.persist) {
      return { supported: false, persisted: false };
    }
    try {
      const already = await global.navigator.storage.persisted();
      if (already) return { supported: true, persisted: true };
      const granted = await global.navigator.storage.persist();
      return { supported: true, persisted: granted };
    } catch (_) {
      return { supported: true, persisted: false };
    }
  }

  function isDismissedRecently() {
    try {
      const ts = Number(global.localStorage && global.localStorage.getItem(DISMISS_KEY));
      return Number.isFinite(ts) && ts > 0 && (Date.now() - ts) < COOLDOWN_MS;
    } catch (_) {
      return false;
    }
  }

  function dismissBanner(el) {
    try {
      if (global.localStorage) global.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch (_) {}
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function maybeShowProtectionBanner(options) {
    const opts = options || {};
    if (typeof document === 'undefined' || document.getElementById('ds-storage-guard-banner')) return false;
    if (!opts.force && isDismissedRecently()) return false;

    const env = detectEnvironment();
    if (!opts.force && !env.isInAppWebView && !env.needsIosHomeScreen) return false;

    const lang = (global.DSI18n && global.DSI18n.getState().uiLang) || (document.documentElement.lang === 'en' ? 'en' : 'ms');
    let title = '';
    let message = '';

    if (env.isInAppWebView) {
      title = lang === 'en' ? 'Open in Chrome or Safari to keep your data safe' : 'Buka dalam Chrome atau Safari supaya data tidak hilang';
      message = lang === 'en'
        ? 'Links opened inside WhatsApp, Facebook or TikTok use temporary storage. Tap the menu (⋯) and choose "Open in Browser" before saving records or game progress.'
        : 'Pautan yang dibuka di dalam WhatsApp, Facebook atau TikTok menggunakan storan sementara. Tekan menu (⋯) dan pilih "Buka dalam Pelayar" sebelum menyimpan rekod atau kemajuan anak.';
    } else {
      title = lang === 'en' ? 'Protect your saved data on iPhone / iPad' : 'Lindungi data simpanan anda di iPhone / iPad';
      message = lang === 'en'
        ? 'Safari may clear local data after 7 days of inactivity. Tap Share → "Add to Home Screen" to keep your records and game licences safe offline.'
        : 'Safari iOS boleh memadam storan tempatan selepas 7 hari tidak dibuka. Tekan Kongsi → "Tambah ke Skrin Utama" (Add to Home Screen) supaya rekod dan lesen kekal selamat.';
    }

    const bar = document.createElement('aside');
    bar.id = 'ds-storage-guard-banner';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:560px;margin:0 auto;z-index:85;background:#163327;color:#fffdf8;border:1px solid #c4922a;border-radius:14px;padding:14px 16px;box-shadow:0 14px 36px rgba(15,32,24,0.28);display:flex;gap:14px;align-items:flex-start;font:13px/1.55 system-ui,-apple-system,sans-serif;';

    const textWrap = document.createElement('div');
    textWrap.style.flex = '1';
    const strong = document.createElement('strong');
    strong.style.cssText = 'display:block;color:#f6d98c;font-size:14px;margin-bottom:4px;';
    strong.textContent = title;
    const p = document.createElement('p');
    p.style.cssText = 'margin:0;color:#eef3ef;';
    p.textContent = message;
    textWrap.append(strong, p);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = lang === 'en' ? 'Got it' : 'Faham';
    btn.style.cssText = 'min-height:44px;min-width:74px;padding:8px 14px;border-radius:10px;border:0;background:#c4922a;color:#14281f;font-weight:700;cursor:pointer;flex-shrink:0;';
    btn.addEventListener('click', function () { dismissBanner(bar); });

    bar.append(textWrap, btn);
    document.body.appendChild(bar);
    return true;
  }

  function onFirstMeaningfulSave() {
    ensurePersistentStorage();
    maybeShowProtectionBanner();
  }

  global.DSStorageGuard = {
    detectEnvironment: detectEnvironment,
    ensurePersistentStorage: ensurePersistentStorage,
    maybeShowProtectionBanner: maybeShowProtectionBanner,
    onFirstMeaningfulSave: onFirstMeaningfulSave
  };
})(typeof window !== 'undefined' ? window : globalThis);
