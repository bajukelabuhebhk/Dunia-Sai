/* ==========================================================================
   /shared/ds-classroom.js — DELIMa 3.0 Chromebook & Smartboard Classroom Mode
   Implements DS-RD-20261212-1800-10 (P2-06):
     - F key / button toggles Fullscreen + Mod Papan Pintar (high-contrast >=7:1)
     - 1-3 / M / L / J / Arrow / Space shortcuts with strict <input> focus guard
     - Shared-device "Tukar Murid" Ephemeral Session Mode (keeps lab Chromebook
       sessions in RAM without overwriting permanent local saves)
   ========================================================================== */
(function (global) {
  'use strict';

  const CLASSROOM_PREF_KEY = 'ds_smartboard_v1';
  let smartboardOn = false;
  let ephemeralOn = false;
  let handlers = {};
  let bound = false;

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
  }

  function applySmartboardClass() {
    if (!global.document) return;
    global.document.documentElement.classList.toggle('ds-smartboard', smartboardOn);
    global.dispatchEvent(new CustomEvent('ds:smartboardchange', { detail: { smartboardOn, ephemeralOn } }));
  }

  function toggleSmartboard(forceVal, requestFullscreen = true) {
    smartboardOn = typeof forceVal === 'boolean' ? forceVal : !smartboardOn;
    try {
      if (global.localStorage) global.localStorage.setItem(CLASSROOM_PREF_KEY, smartboardOn ? '1' : '0');
    } catch (_) {}
    applySmartboardClass();

    if (requestFullscreen && global.document) {
      try {
        if (smartboardOn && !global.document.fullscreenElement && global.document.documentElement.requestFullscreen) {
          global.document.documentElement.requestFullscreen().catch(() => {});
        } else if (!smartboardOn && global.document.fullscreenElement && global.document.exitFullscreen) {
          global.document.exitFullscreen().catch(() => {});
        }
      } catch (_) {}
    }
    return smartboardOn;
  }

  function setEphemeralStudentMode(enabled) {
    ephemeralOn = Boolean(enabled);
    global.DS_CLASSROOM_EPHEMERAL = ephemeralOn;
    global.dispatchEvent(new CustomEvent('ds:classroom-ephemeral', { detail: { ephemeralOn } }));
    return ephemeralOn;
  }

  function switchStudent(onReset) {
    setEphemeralStudentMode(true);
    if (global.DSSaveVault && typeof global.DSSaveVault.clearEphemeral === 'function') {
      global.DSSaveVault.clearEphemeral();
    }
    if (typeof onReset === 'function') onReset();
  }

  function init(opts = {}) {
    handlers = { ...handlers, ...opts };
    try {
      if (global.localStorage && global.localStorage.getItem(CLASSROOM_PREF_KEY) === '1') {
        smartboardOn = true;
      }
    } catch (_) {}
    applySmartboardClass();

    if (bound || !global.document) return;
    bound = true;

    global.document.addEventListener('keydown', (e) => {
      if (isTypingTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      // Ignore global shortcuts when a modal (e.g. Parental Gate) is open
      if (global.document.getElementById('ds-parent-gate-modal')) return;

      const key = e.key.toLowerCase();
      if (key === 'f') {
        e.preventDefault();
        toggleSmartboard(undefined, true);
      } else if (key === 'm' && typeof handlers.onToggleMute === 'function') {
        e.preventDefault();
        handlers.onToggleMute();
      } else if (key === 'l' && typeof handlers.onToggleLang === 'function') {
        e.preventDefault();
        handlers.onToggleLang();
      } else if (key === 'j' && typeof handlers.onToggleJawi === 'function') {
        e.preventDefault();
        handlers.onToggleJawi();
      } else if ((key === '1' || key === '2' || key === '3' || key === '4') && typeof handlers.onNumberKey === 'function') {
        e.preventDefault();
        handlers.onNumberKey(Number(key) - 1);
      }
    });
  }

  global.DSClassroom = {
    init,
    toggleSmartboard,
    setEphemeralStudentMode,
    switchStudent,
    getState: () => ({ smartboardOn, ephemeralOn }),
  };
})(window);
