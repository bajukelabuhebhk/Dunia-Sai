/* ==========================================================================
   Kotak Cilik S.A.I — Ed25519 PK2 Slot #15 Licence Engine & 3-Second Hold Gate
   Zero in-game payment or external checkout links. Offline-first verification via
   /shared/js/config.js (DS.LICENCE_KEYS) & /shared/js/lesen-lib.js (KJL2 + nacl).
   ========================================================================== */
(function (global) {
  'use strict';

  const STORE = 'kotak_cilik_lesen';
  const GAME = 15;
  const FREE_IDS = new Set([
    'pecut-kata-kancil',
    'tanglung-ingatan',
    'kampung-budi-kancil',
  ]);

  const api = {
    STORE,
    GAME,
    FREE_IDS,
    full: false,
    info: null,
  };

  function getLang() {
    if (global.DSI18n && typeof global.DSI18n.getState === 'function') {
      return global.DSI18n.getState().uiLang === 'en' ? 'en' : 'ms';
    }
    try {
      const raw = global.localStorage && global.localStorage.getItem('ds_lang_prefs_v1');
      if (raw && JSON.parse(raw).uiLang === 'en') return 'en';
    } catch (_) {}
    return 'ms';
  }

  function readStore() {
    try { return global.localStorage ? global.localStorage.getItem(STORE) : null; }
    catch (_) { return null; }
  }

  function writeStore(val) {
    try {
      if (!global.localStorage) return false;
      if (val == null) global.localStorage.removeItem(STORE);
      else global.localStorage.setItem(STORE, val);
      return true;
    } catch (_) { return false; }
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
    }[c]));
  }

  function verifyText(text) {
    try {
      if (!global.KJL2 || !global.DS || !global.nacl) return { ok: false, reason: 'error' };
      const code = global.KJL2.find(text);
      if (!code) return { ok: false, reason: 'format' };
      return global.KJL2.verify(code, GAME, global.DS.LICENCE_KEYS, [], global.nacl);
    } catch (_) {
      return { ok: false, reason: 'error' };
    }
  }

  function whyText(r) {
    const isEn = getLang() === 'en';
    const map = isEn ? {
      format: 'Unrecognised code. DUNIA S.A.I codes begin with PK2-.',
      length: 'Incomplete code. Please copy and paste the full PK2- code.',
      signature: 'Invalid licence signature. Please re-check your code.',
      blocked: 'This licence code has been revoked.',
      'not-in-bundle': 'Genuine code, but it does not include Kotak Cilik S.A.I (Slot #15).',
      error: 'Unable to verify code right now. Please reload the page.',
    } : {
      format: 'Kod lesen tidak dikenali. Kod rasmi DUNIA S.A.I bermula dengan PK2-.',
      length: 'Kod tidak lengkap. Salin dan tampal keseluruhan kod PK2-.',
      signature: 'Tandatangan lesen tidak sah. Semak semula huruf dan nombor kod anda.',
      blocked: 'Kod lesen ini telah dibatalkan.',
      'not-in-bundle': 'Kod ini sah, tetapi tidak merangkumi Kotak Cilik S.A.I (Slot #15).',
      error: 'Tidak dapat menyemak lesen buat masa ini. Sila muat semula halaman.',
    };
    return map[r && r.reason] || (isEn ? 'Invalid licence code for Kotak Cilik S.A.I.' : 'Kod lesen tidak sah untuk Kotak Cilik S.A.I.');
  }

  function refresh() {
    // Check ?lesen=... URL parameter first
    try {
      const qs = new URLSearchParams(global.location.search);
      const fromUrl = qs.get('lesen');
      if (fromUrl) {
        if (global.DSCloud && global.DSCloud.extractCode(fromUrl)) {
          global.DSCloud.activateCode(fromUrl).then((r) => {
            if (r && r.ok && global.DSCloud.hasGame(GAME)) {
              refresh();
              global.dispatchEvent(new CustomEvent('kc:licencechange', { detail: { full: true, info: api.info } }));
            }
          }).catch(() => {});
          qs.delete('lesen');
          const nextSearch = qs.toString();
          const cleanUrl = global.location.pathname + (nextSearch ? '?' + nextSearch : '') + global.location.hash;
          try { global.history.replaceState(null, '', cleanUrl); } catch (_) {}
        } else {
          const res = verifyText(fromUrl);
          if (res.ok) {
            writeStore(res.text);
            qs.delete('lesen');
            const nextSearch = qs.toString();
            const cleanUrl = global.location.pathname + (nextSearch ? '?' + nextSearch : '') + global.location.hash;
            try { global.history.replaceState(null, '', cleanUrl); } catch (_) {}
          }
        }
      }
    } catch (_) {}

    if (global.DSCloud) {
      const cInfo = global.DSCloud.getGameInfo(GAME);
      if (cInfo && cInfo.ok) {
        api.full = true;
        api.info = cInfo;
        return true;
      }
    }

    const saved = readStore();
    if (saved) {
      const res = verifyText(saved);
      if (res.ok) {
        api.full = true;
        api.info = res;
        return true;
      }
    }
    api.full = false;
    api.info = null;
    return false;
  }

  function isFull() {
    return api.full;
  }

  function isGameLocked(slug) {
    if (api.full) return false;
    return !FREE_IDS.has(slug);
  }

  function bindHoldGate(btn, onDone) {
    const fill = btn.querySelector('.kc-hold-fill');
    let t0 = 0;
    let raf = 0;
    const stop = () => {
      cancelAnimationFrame(raf);
      t0 = 0;
      if (fill) fill.style.width = '0%';
      btn.classList.remove('is-holding');
    };
    const step = (now) => {
      if (!t0 || !btn.isConnected) return;
      const pct = Math.min(1, (now - t0) / 3000);
      if (fill) fill.style.width = (pct * 100).toFixed(1) + '%';
      if (pct >= 1) {
        stop();
        if (global.DSAudio && global.DSAudio.playCoin) global.DSAudio.playCoin();
        onDone();
        return;
      }
      raf = requestAnimationFrame(step);
    };
    const start = () => {
      if (t0) return;
      t0 = performance.now();
      btn.classList.add('is-holding');
      raf = requestAnimationFrame(step);
    };
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      start();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => btn.addEventListener(ev, stop));
    btn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); }
    });
    btn.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); }
    });
    btn.addEventListener('blur', stop);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function injectStyles() {
    if (document.getElementById('kc-lic-styles')) return;
    const st = document.createElement('style');
    st.id = 'kc-lic-styles';
    st.textContent = `
      .kc-lic-backdrop {
        position: fixed; inset: 0; z-index: 2147482000;
        background: rgba(7, 36, 27, 0.84); backdrop-filter: blur(6px);
        display: grid; place-items: center; padding: 16px;
      }
      .kc-lic-card {
        width: min(94vw, 470px); max-height: 92dvh; overflow-y: auto;
        background: #fff8ec; color: #123b2e;
        border: 4px solid #f2b134; border-radius: 26px;
        padding: 22px 20px; text-align: center;
        box-shadow: 0 10px 0 #c58410, 0 22px 48px rgba(0, 0, 0, 0.42);
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      }
      .kc-lic-pill {
        display: inline-block; background: #0b4f3c; color: #ffe28a;
        border: 1.5px solid #f2b134; border-radius: 999px;
        padding: 4px 13px; font-weight: 800; font-size: 0.78rem;
      }
      .kc-lic-title {
        margin: 10px 0 8px; font-size: 1.38rem; font-weight: 900; color: #0b4f3c; line-height: 1.2;
      }
      .kc-lic-desc {
        margin: 0 0 14px; font-size: 0.94rem; line-height: 1.5; color: #36594d;
      }
      .kc-hold-btn {
        position: relative; overflow: hidden; width: 100%; min-height: 58px;
        border-radius: 18px; border: 3px solid #073a2c;
        background: linear-gradient(180deg, #1b8a68 0%, #0b4f3c 100%);
        color: #fff8ec; font-weight: 900; font-size: 1rem;
        cursor: pointer; user-select: none; -webkit-user-select: none;
        box-shadow: 0 6px 0 #073a2c; padding: 12px 16px;
      }
      .kc-hold-btn span { position: relative; z-index: 2; }
      .kc-hold-fill {
        position: absolute; inset: 0 auto 0 0; width: 0%; z-index: 1;
        background: linear-gradient(90deg, #f2b134 0%, #ffd166 100%);
        transition: none; pointer-events: none;
      }
      .kc-hold-btn.is-holding { color: #2a1a00; }
      .kc-lic-textarea {
        width: 100%; min-height: 86px; border: 3px solid #0b4f3c; border-radius: 16px;
        padding: 10px 12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.92rem; font-weight: 700; color: #123b2e; background: #ffffff;
        resize: vertical; box-sizing: border-box;
      }
      .kc-lic-msg {
        min-height: 24px; margin: 8px 0 10px; font-size: 0.88rem; font-weight: 800;
      }
      .kc-lic-msg.err { color: #b91c1c; }
      .kc-lic-msg.ok { color: #0f7a5c; }
      .kc-lic-actions {
        display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 12px;
      }
      .kc-lic-btn {
        flex: 1 1 150px; min-height: 48px; padding: 10px 14px; border-radius: 16px;
        font-weight: 800; font-size: 0.95rem; cursor: pointer; text-decoration: none;
        display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 0;
      }
      .kc-lic-btn-primary { background: #3fbf7f; color: #062b1a; box-shadow: 0 5px 0 #24865a; }
      .kc-lic-btn-sec { background: #ffffff; color: #123b2e; border: 2px solid #ead9bd; box-shadow: 0 4px 0 #d6c3a3; }
      .kc-lic-note {
        margin-top: 14px; padding: 10px 12px; border-radius: 14px;
        background: #eef8f3; border: 1.5px solid #b6e0cc;
        font-size: 0.82rem; line-height: 1.45; color: #2b5043;
      }
      .kc-lic-info-box {
        background: #ecfdf5; border: 2px solid #3fbf7f; border-radius: 16px;
        padding: 12px 14px; margin-bottom: 14px; text-align: left; font-size: 0.88rem;
      }
    `;
    document.head.appendChild(st);
  }

  function renderFormInto(card, opts) {
    const isEn = getLang() === 'en';
    const onUnlocked = opts && opts.onUnlocked;
    const onClose = opts && opts.onClose;
    const backHref = opts && opts.backHref;

    card.innerHTML = `
      <div class="kc-lic-pill">🔑 ${isEn ? 'Parent Licence Entry · PK2 Slot #15' : 'Ruang Lesen Ibu Bapa · Slot PK2 #15'}</div>
      <h2 class="kc-lic-title">${isEn ? 'Activate Kotak Cilik S.A.I' : 'Aktifkan Kotak Cilik S.A.I'}</h2>
      <p class="kc-lic-desc">
        ${isEn
          ? 'Paste the <strong>PK2-</strong> licence code you received (you may paste the whole message). One family licence unlocks all 11 preschool games on up to 5 devices, 100% offline.'
          : 'Tampal kod lesen <strong>PK2-</strong> yang diterima (boleh tampal keseluruhan mesej). Satu kod keluarga membuka kesemua 11 permainan prasekolah pada sehingga 5 peranti, 100% luar talian.'}
      </p>
      <textarea class="kc-lic-textarea" id="kc-lic-input" placeholder="DS-KOTAK-XXXX-XXXX atau PK2-..." autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${isEn ? 'Licence code' : 'Kod lesen'}"></textarea>
      <div class="kc-lic-msg" id="kc-lic-msg" role="status" aria-live="polite"></div>
      <div class="kc-lic-actions">
        <button type="button" class="kc-lic-btn kc-lic-btn-primary" id="kc-lic-submit">🔑 ${isEn ? 'Activate Code' : 'Aktifkan Kod Lesen'}</button>
        ${backHref
          ? `<a href="${escHtml(backHref)}" class="kc-lic-btn kc-lic-btn-sec">← ${isEn ? 'Back to Hub' : 'Kembali ke Hab'}</a>`
          : `<button type="button" class="kc-lic-btn kc-lic-btn-sec" id="kc-lic-close">${isEn ? 'Close' : 'Tutup'}</button>`}
      </div>
      <div class="kc-lic-note">
        ${isEn
          ? 'Need a licence? Purchases are only made on the official <strong>DUNIA S.A.I</strong> website (<strong>dunia-sai.pages.dev</strong>). Once you receive your code, paste it above.'
          : 'Belum ada lesen? Pembelian hanya dibuat di laman web rasmi <strong>DUNIA S.A.I</strong> (<strong>dunia-sai.pages.dev</strong>). Setelah terima kod, tampal di ruangan atas.'}
      </div>
    `;

    const input = card.querySelector('#kc-lic-input');
    const msg = card.querySelector('#kc-lic-msg');
    const closeBtn = card.querySelector('#kc-lic-close');
    if (closeBtn && onClose) closeBtn.addEventListener('click', onClose);

    async function doActivate() {
      const raw = (input.value || '').trim();
      const finishOk = (res) => {
        api.full = true;
        api.info = res;
        msg.className = 'kc-lic-msg ok';
        msg.textContent = isEn
          ? '🎉 Full Version Activated! All 11 games in Kotak Cilik S.A.I are now unlocked!'
          : '🎉 Versi Penuh Aktif! Kesemua 11 permainan Kotak Cilik S.A.I kini dibuka!';
        if (global.DSAudio && global.DSAudio.playFanfare) global.DSAudio.playFanfare();
        global.dispatchEvent(new CustomEvent('kc:licencechange', { detail: { full: true, info: res } }));
        setTimeout(() => {
          if (typeof onUnlocked === 'function') onUnlocked(res);
          else if (typeof onClose === 'function') onClose();
        }, 900);
      };

      if (global.DSCloud && global.DSCloud.extractCode(raw)) {
        msg.className = 'kc-lic-msg';
        msg.textContent = isEn ? '⏳ Activating code...' : '⏳ Mengaktifkan kod lesen...';
        const cr = await global.DSCloud.activateCode(raw);
        if (!cr.ok) {
          msg.className = 'kc-lic-msg err';
          msg.textContent = cr.message || (isEn ? 'Activation failed.' : 'Gagal mengaktifkan kod.');
          if (global.DSAudio && global.DSAudio.playSoftNudge) global.DSAudio.playSoftNudge();
          return;
        }
        const info = global.DSCloud.getGameInfo(GAME);
        if (!info) {
          msg.className = 'kc-lic-msg err';
          msg.textContent = whyText({ reason: 'not-in-bundle' });
          if (global.DSAudio && global.DSAudio.playSoftNudge) global.DSAudio.playSoftNudge();
          return;
        }
        return finishOk(info);
      }

      const res = verifyText(raw);
      if (!res.ok) {
        msg.className = 'kc-lic-msg err';
        msg.textContent = whyText(res);
        if (global.DSAudio && global.DSAudio.playSoftNudge) global.DSAudio.playSoftNudge();
        return;
      }
      writeStore(res.text);
      finishOk(res);
    }

    card.querySelector('#kc-lic-submit').addEventListener('click', doActivate);
    input.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') doActivate();
    });
    setTimeout(() => input.focus(), 60);
  }

  function openModal({ gameTitle = '', onUnlocked = null } = {}) {
    injectStyles();
    const existing = document.getElementById('kc-lic-modal');
    if (existing) existing.remove();

    const isEn = getLang() === 'en';
    const backdrop = document.createElement('div');
    backdrop.id = 'kc-lic-modal';
    backdrop.className = 'kc-lic-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    const card = document.createElement('div');
    card.className = 'kc-lic-card';
    backdrop.appendChild(card);

    const close = () => backdrop.remove();
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

    if (api.full && api.info) {
      card.innerHTML = `
        <div class="kc-lic-pill">✅ ${isEn ? 'Full Version Active' : 'Versi Penuh Aktif'}</div>
        <h2 class="kc-lic-title">Kotak Cilik S.A.I (11-in-1)</h2>
        <div class="kc-lic-info-box">
          <div><strong>${isEn ? 'Licence ID:' : 'ID Lesen:'}</strong> ${escHtml(api.info.id)}</div>
          <div><strong>${isEn ? 'Issued:' : 'Tarikh:'}</strong> ${escHtml(api.info.issued)}</div>
          <div><strong>${isEn ? 'Status:' : 'Status:'}</strong> ${isEn ? 'All 11 preschool games unlocked (offline ready)' : 'Kesemua 11 permainan dibuka sepenuhnya (luar talian)'}</div>
        </div>
        <div class="kc-lic-actions">
          <button type="button" class="kc-lic-btn kc-lic-btn-primary" id="kc-lic-ok">${isEn ? 'Keep Playing' : 'Terus Bermain'}</button>
        </div>
      `;
      card.querySelector('#kc-lic-ok').addEventListener('click', close);
    } else {
      const titleLine = gameTitle
        ? (isEn ? `Unlock ${gameTitle} & All 11 Games` : `Buka ${gameTitle} & Kesemua 11 Permainan`)
        : (isEn ? 'Kotak Cilik S.A.I — Full Version' : 'Kotak Cilik S.A.I — Versi Penuh');
      card.innerHTML = `
        <div class="kc-lic-pill">🔒 ${isEn ? 'Grown-Ups Only · 3-Second Gate' : 'Ruang Ibu Bapa · Tahan 3 Saat'}</div>
        <h2 class="kc-lic-title">${escHtml(titleLine)}</h2>
        <p class="kc-lic-desc">
          ${isEn
            ? '3 games (Kancil Word Dash, Lantern Memory Glow & Kancil’s Kindness Village) are free to play in full. To unlock all 11 games with a <strong>PK2-</strong> family code, press and hold the button below for <strong>3 seconds</strong>.'
            : '3 permainan (Pecut Kata Kancil, Tanglung Ingatan & Kampung Budi Kancil) percuma sepenuhnya. Untuk membuka kesemua 11 permainan dengan kod keluarga <strong>PK2-</strong>, tekan &amp; tahan butang di bawah selama <strong>3 saat</strong>.'}
        </p>
        <button type="button" class="kc-hold-btn" id="kc-hold-gate" aria-label="${isEn ? 'Press and hold 3 seconds to open licence entry' : 'Tekan dan tahan 3 saat untuk buka ruang lesen'}">
          <i class="kc-hold-fill"></i>
          <span>🔐 ${isEn ? 'Hold 3 seconds to enter licence code' : 'Tahan di sini (3 saat) untuk masukkan kod lesen'}</span>
        </button>
        <div class="kc-lic-actions">
          <button type="button" class="kc-lic-btn kc-lic-btn-sec" id="kc-lic-cancel">${isEn ? 'Back to Free Demo' : 'Kembali ke Demo Percuma'}</button>
        </div>
        <div class="kc-lic-note">
          ${isEn
            ? 'No in-game purchases. Official family codes are available at <strong>dunia-sai.pages.dev</strong>.'
            : 'Tiada pembelian dalam game. Kod lesen rasmi keluarga hanya di <strong>dunia-sai.pages.dev</strong>.'}
        </div>
      `;
      card.querySelector('#kc-lic-cancel').addEventListener('click', close);
      bindHoldGate(card.querySelector('#kc-hold-gate'), () => {
        renderFormInto(card, { onUnlocked, onClose: close });
      });
    }

    document.body.appendChild(backdrop);
  }

  function guardSubgame(slug, titleMs, titleEn) {
    refresh();
    if (!isGameLocked(slug)) return true;

    const mount = () => {
      injectStyles();
      const existing = document.getElementById('kc-subgame-guard');
      if (existing) existing.remove();
      const isEn = getLang() === 'en';
      const label = isEn ? (titleEn || titleMs) : titleMs;

      const backdrop = document.createElement('div');
      backdrop.id = 'kc-subgame-guard';
      backdrop.className = 'kc-lic-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');

      const card = document.createElement('div');
      card.className = 'kc-lic-card';
      backdrop.appendChild(card);

      card.innerHTML = `
        <div class="kc-lic-pill">🔒 ${isEn ? 'Kotak Cilik S.A.I · Full Version' : 'Kotak Cilik S.A.I · Versi Penuh'}</div>
        <h2 class="kc-lic-title">${escHtml(label)}</h2>
        <p class="kc-lic-desc">
          ${isEn
            ? 'This game is part of the full 11-in-1 <strong>Kotak Cilik S.A.I</strong> hub. Parents can hold the button below for <strong>3 seconds</strong> to enter a <strong>PK2-</strong> code, or return to the hub to play the 3 free demo games.'
            : 'Permainan ini ialah sebahagian daripada versi penuh 11-dalam-1 <strong>Kotak Cilik S.A.I</strong>. Ibu bapa boleh tekan &amp; tahan butang di bawah selama <strong>3 saat</strong> untuk masukkan kod <strong>PK2-</strong>, atau kembali ke hab untuk main 3 permainan demo percuma.'}
        </p>
        <button type="button" class="kc-hold-btn" id="kc-guard-hold">
          <i class="kc-hold-fill"></i>
          <span>🔐 ${isEn ? 'Hold 3 seconds to enter licence code' : 'Tahan di sini (3 saat) untuk masukkan kod lesen'}</span>
        </button>
        <div class="kc-lic-actions">
          <a href="../../" class="kc-lic-btn kc-lic-btn-sec">← ${isEn ? 'Back to Kotak Cilik S.A.I' : 'Kembali ke Kotak Cilik S.A.I'}</a>
        </div>
        <div class="kc-lic-note">
          ${isEn
            ? 'No in-game purchases. Official family codes are available at <strong>dunia-sai.pages.dev</strong>.'
            : 'Tiada pembelian dalam game. Kod lesen rasmi keluarga hanya di <strong>dunia-sai.pages.dev</strong>.'}
        </div>
      `;

      bindHoldGate(card.querySelector('#kc-guard-hold'), () => {
        renderFormInto(card, {
          backHref: '../../',
          onUnlocked: () => backdrop.remove(),
        });
      });

      document.body.appendChild(backdrop);
    };

    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount);
    return false;
  }

  refresh();

  global.KCLicence = {
    STORE,
    GAME,
    FREE_IDS,
    refresh,
    verifyText,
    isFull,
    isGameLocked,
    openModal,
    guardSubgame,
    getInfo: () => api.info,
  };
})(window);
