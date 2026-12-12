/* DUNIA S.A.I (Santai Asah Ilmu) — Toy-Box Kids Arcade, Live In-Game Previews,
 * Dynamic Parental Gate + Mod Anak (Zon Selamat) + Soft Screen-Time Timer,
 * Smart DuitNow QR + Voluntary Support Tip + 1-Click Tailored WhatsApp (011-3786 5789),
 * & DSSaveVault 1-Tap Offline JSON Backup/Restore (PDPA Act A1727 Data Portability).
 */
(() => {
  'use strict';

  const WA_NUMBER = '601137865789';
  const LOCK_KEY = 'ds_kids_lock_v1';
  const PIN_KEY = 'ds_parent_pin_v1';

  const GAMES = [
    { id: 'kenal-jawi', name: 'Kenal Jawi', path: '/app/kenal-jawi/', img: '/img/kenal-jawi.jpg?v=live2', fallback: '/shared/icons/icon-192.png', cat: 'jawi', ages: ['4-6'], ageText: 'Umur 4–6', subject: 'Jawi DBP', free: false, price: 'RM9.90', priceNum: 9.9, trial: '17 huruf pertama percuma', size: '4 MB', inBundle: true, desc: 'Kenal 37 huruf Jawi DBP sambil bermain, lengkap dengan suara sebutan yang jelas dan 8 permainan mini interaktif.' },
    { id: 'wira-matematik', name: 'Wira Matematik', path: '/app/wira-matematik/', img: '/img/wira-matematik.jpg?v=live2', fallback: '/shared/icons/icon-192.png', cat: 'math', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 5–10', subject: 'Matematik KSSR', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Dunia 1 hingga 5 percuma', size: '8 MB', inBundle: true, desc: 'RPG Matematik 14 dunia & 42 pertempuran: tambah, tolak, darab, bahagi, wang, masa, pecahan, ukuran dan data. Dwibahasa BM & English.' },
    { id: 'kenal-abc', name: 'Kenal ABC', path: '/app/kenal-abc/', img: '/img/kenal-abc.jpg?v=live2', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['4-6'], ageText: 'Umur 4–6', subject: 'ABC & Fonik', free: false, price: 'RM5', priceNum: 5, trial: 'Huruf A hingga Q percuma', size: '4 MB', inBundle: true, desc: 'Asas huruf A hingga Z dengan bunyi fonik, gambar berwarna, latihan suku kata KV+KV dan eja perkataan.' },
    { id: 'boss-gerai', name: 'Boss Gerai', path: '/app/boss-gerai/', img: '/img/boss-gerai.jpg', fallback: '/shared/icons/icon-192.png', cat: 'math', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 6–12', subject: 'Duit & Niaga', free: false, price: 'RM9.90', priceNum: 9.9, trial: '3 lokasi Kuala Lumpur percuma', size: '6 MB', inBundle: true, desc: 'Buka gerai di 10 pasar malam Malaysia: gabung bahan, masak 60 menu warisan dan kira baki duit pembeli dengan tepat. Lesen ini turut membuka Street Venture!' },
    { id: 'ember-code', name: 'Ember Code', path: '/app/ember-code/', img: '/img/ember-code.jpg', fallback: '/shared/icons/icon-192.png', cat: 'koding', ages: ['7-9', '10-14'], ageText: 'Umur 7–12', subject: 'Koding Python', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Bab 1 (peta 1–3) percuma', size: '5 MB', inBundle: true, desc: 'Tower defence sambil belajar kod: susun arahan JIKA, ULANG & SASAR supaya menara berfikir sendiri, kemudian lihat padanan kod Python sebenar. 15 peta.' },
    { id: 'hikayat-sungai', name: 'Hikayat Sungai Ilmu', path: '/app/hikayat-sungai/', img: '/img/hikayat-sungai.jpg?v=live2', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['7-9'], ageText: 'Umur 7–9', subject: 'Sains KSSR', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Bab 1 penuh percuma', size: '7 MB', inBundle: true, desc: 'Pengembaraan RPG Sains bersama Sang Kancil berlatar kampung lukisan tangan, selari dengan silibus Sains KSSR Malaysia. Dwibahasa BM & English.' },
    { id: 'lembah-embun', name: 'Lembah Embun', path: '/app/lembah-embun/', img: '/img/lembah-embun.jpg', fallback: '/shared/icons/icon-192.png', cat: 'jawi', ages: ['4-6', '7-9', '10-14'], ageText: 'Semua Umur', subject: 'Santai & Jawi', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', size: '5 MB', inBundle: true, desc: 'Ladang fantasi di kampung halaman: bertani, memancing, bela ayam & tangkap kupu-kupu. Setiap item tercatat dalam Kamus Kampung Rumi & Jawi.' },
    { id: 'nakhoda-jawi', name: 'Nakhoda Jawi', path: '/app/nakhoda-jawi/', img: '/img/nakhoda-jawi.jpg', fallback: '/shared/icons/icon-192.png', cat: 'jawi', ages: ['7-9', '10-14'], ageText: 'Umur 7–12', subject: 'Jawi Lanjutan', free: false, price: 'RM14.90', priceNum: 14.9, trial: '7 pulau pertama percuma', size: '7 MB', inBundle: true, desc: 'Belayar merentas 18 pulau menguasai 14 kaedah ejaan Jawi DBP, 3 Mini Boss dan Pulau Lanun dengan suara nakhoda BM.' },
    { id: 'robot-rumble-3d', name: 'Robot Rumble 3D', path: '/app/robot-rumble-3d/', img: '/img/robot-rumble-3d.jpg', fallback: '/shared/icons/icon-192.png', cat: 'koding', ages: ['7-9', '10-14'], ageText: 'Umur 8–14', subject: 'Robotik 3D', free: false, price: '2D + 3D RM19.90', priceNum: 19.9, trial: 'Misi M26 hingga M28 percuma', size: '6 MB', inBundle: false, desc: 'Sambungan 3D Robot Rumble: pandu robot ciptaan sendiri merentas 5 pulau dalam 18 misi dan berlumba bersama sehingga 8 rakan dalam Bilik.' },
    { id: 'wonder-island', name: 'Wonder Island', path: '/app/wonder-island/', img: '/img/wonder-island.jpg', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['4-6', '7-9'], ageText: 'Umur 4–7', subject: 'English', free: false, price: 'RM14.90', priceNum: 14.9, trial: 'Dunia Explore (6 game) percuma', size: '20 MB', inBundle: true, desc: 'Belajar kosa kata dan ungkapan Bahasa Inggeris secara semula jadi melalui 22 permainan mini yang ceria.' },
    { id: 'kembara-malaysia', name: 'Kembara Malaysia Kita', path: '/app/kembara-malaysia/', img: '/img/kembara-malaysia.jpg', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 6–10', subject: 'Geografi MY', free: false, price: 'RM14.90', priceNum: 14.9, trial: '4 negeri Utara & 3 arked percuma', size: '6 MB', inBundle: true, desc: 'Jelajah 16 destinasi Malaysia: kenali bendera negeri, mercu tanda, warisan budaya dan haiwan bersama pasport & sijil.' },
    { id: 'robot-rumble', name: 'Robot Rumble', path: '/app/robot-rumble/', img: '/img/robot-rumble.jpg', fallback: '/shared/icons/icon-192.png', cat: 'koding', ages: ['7-9', '10-14'], ageText: 'Umur 8–14', subject: 'Robotik & Fizik', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Misi M1 hingga M5 percuma', size: '5 MB', inBundle: true, desc: 'Bina robot, tulis kod dan uji di 25 misi: kuasai tork, geseran, sensor dan tenaga dengan suara BEEP Bahasa Melayu.' },
    { id: 'street-venture', name: 'Street Venture', path: '/app/street-venture/', img: '/img/street-venture.jpg', fallback: '/shared/icons/icon-192.png', cat: 'math', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 6–12', subject: 'Duit & Niaga', free: false, price: 'Bonus Boss Gerai', priceNum: 9.9, trial: '3 lokasi Kuala Lumpur percuma', size: '5 MB', inBundle: true, desc: 'Versi klasik Boss Gerai: ambil pesanan dalam BM, English & Mandarin, masak, kira baki duit dan urus stok gerai. Dibuka percuma dengan lesen Boss Gerai!' },
    { id: 'awanara', name: 'AWANARA — The Living Isle', path: '/app/awanara/', img: '/img/awanara.jpg', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['4-6', '7-9', '10-14'], ageText: 'Semua Umur', subject: 'Santai & Zen', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', size: '8 MB', inBundle: true, desc: 'Pulau terapung yang tenang di atas lautan awan: berkebun, bancuh teh untuk tetamu Cloudrest dan Mod Zen tanpa pemasa atau tekanan.' },
    { id: 'misi-selamat-ubat', name: 'Misi Selamat Ubat', path: '/app/misi-selamat-ubat/', img: '/img/misi-selamat-ubat.jpg?v=live3', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['7-9', '10-14'], ageText: 'Umur 9–12', subject: 'Kesihatan', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', size: '4 MB', inBundle: true, desc: 'Belajar simpan ubat selamat di rumah dan jadi pegawai farmasi cilik yang menyemak label, tarikh luput dan ubat rosak di kaunter.' },
    { id: 'skuad-penjaga-sungai', name: 'Skuad Penjaga Sungai', path: '/app/skuad-penjaga-sungai/', img: '/img/skuad-penjaga-sungai.jpg', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['7-9', '10-14'], ageText: 'Umur 7–12', subject: 'Alam Sekitar', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', size: '5 MB', inBundle: true, desc: 'Asingkan sisa kitar semula sebelum jatuh ke sungai dan cuci penapis air berlapis merentas 15 peta dari hulu kampung ke hutan bakau.' }
  ];

  const PLANS = {
    semua:   { label: 'Pakej Lengkap Semua 10 Game (+ Bonus Street Venture)', amount: 50 },
    tadika:  { label: 'Pakej Tadika (3 Game: Kenal Jawi, Kenal ABC, Wonder Island)', amount: 19.9 },
    jawi:    { label: 'Pakej Jawi Lengkap (2 Game: Kenal Jawi + Nakhoda Jawi)', amount: 19.9 },
    sekolah: { label: 'Pakej Sekolah Rendah (4 Game + Bonus Street Venture)', amount: 29.9 },
    stem:    { label: 'Pakej STEM & Koding (3 Game + Bonus Street Venture)', amount: 19.9 },
    robot3d: { label: 'Gabungan Robot Rumble 2D + 3D', amount: 19.9 }
  };

  const INQUIRY_TOPICS = {
    cadangan: 'Saya ingin tanya cadangan game yang paling sesuai untuk umur anak saya.',
    pulih: 'Saya pernah membeli lesen sebelum ini dan ingin minta bantuan hantar semula kod lesen saya.',
    sekolah: 'Saya guru / pihak tadika & sekolah dan ingin bertanya tentang lesen kelas / sekolah.',
    teknikal: 'Saya perlukan bantuan teknikal (cara simpan offline / aktifkan kod lesen pada peranti anak).'
  };

  if (window.DSI18n) {
    window.DSI18n.register({
      'arcade.title': { ms: 'Pilih Permainan & Jom Santai Asah Ilmu!', en: 'Pick a Game & Play to Learn!', jawi: 'ڤيليه ڤرماءينن دان جوم سنتاي اسه علمو!' },
      'arcade.sub': { ms: 'Laman cilik mengasah kemahiran anak — paparan sebenar dalam game, 0 iklan & boleh main 100% offline.', en: 'Real live in-game previews · 16 Malaysian kids learning games · zero ads & 100% offline-ready.' },
      'header.parent': { ms: '🔒 Ibu Bapa', en: '🔒 Parents' },
      'search.placeholder': { ms: 'Cari game: Jawi, Sifir, Sains, Robot...', en: 'Search games: Jawi, Maths, Science, Robot...' }
    });
  }

  function waUrl(msg) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function formatRM(n) {
    return 'RM' + (Number.isInteger(n) ? String(n) : n.toFixed(2));
  }

  document.addEventListener('DOMContentLoaded', () => {
    // ---------- 1. Kids Arcade Category Tiles + Age Chips + Search ----------
    const cards = [...document.querySelectorAll('.game-card[data-cat]')];
    const catBtns = [...document.querySelectorAll('[data-cat-filter]')];
    const ageBtns = [...document.querySelectorAll('[data-age-filter]')];
    const searchInput = document.getElementById('game-search');
    const statusEl = document.getElementById('catalog-status');
    const emptyMsg = document.getElementById('empty-filter-msg');
    const resetBtn = document.getElementById('reset-catalog-btn');

    let activeCat = 'all';
    let activeAge = 'all';
    let query = '';

    function applyFilters() {
      const q = query.trim().toLowerCase();
      let shown = 0;

      cards.forEach(card => {
        const cat = card.getAttribute('data-cat') || '';
        const ages = (card.getAttribute('data-ages') || '').split(',');
        const isFree = card.getAttribute('data-free') === 'true';
        const hay = (card.getAttribute('data-keywords') || '') + ' ' + (card.textContent || '').toLowerCase();
        const catOk = activeCat === 'all' || (activeCat === 'free' ? isFree : cat === activeCat);
        const ageOk = activeAge === 'all' || ages.includes(activeAge);
        const qOk = !q || hay.includes(q);
        const match = catOk && ageOk && qOk;
        card.hidden = !match;
        if (match) shown += 1;
      });

      catBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-cat-filter') === activeCat)));
      ageBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-age-filter') === activeAge)));
      if (statusEl) statusEl.textContent = `${shown} daripada ${cards.length} game`;
      if (emptyMsg) emptyMsg.hidden = shown > 0;
    }

    catBtns.forEach(btn => btn.addEventListener('click', () => { activeCat = btn.getAttribute('data-cat-filter') || 'all'; applyFilters(); }));
    ageBtns.forEach(btn => btn.addEventListener('click', () => { activeAge = btn.getAttribute('data-age-filter') || 'all'; applyFilters(); }));
    if (searchInput) searchInput.addEventListener('input', () => { query = searchInput.value; applyFilters(); });
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCat = 'all'; activeAge = 'all'; query = '';
        if (searchInput) searchInput.value = '';
        applyFilters();
      });
    }
    applyFilters();

    // ---------- 2. DYNAMIC PARENTAL GATE + MOD ANAK (ZON SELAMAT) + SOFT SCREEN-TIME TIMER ----------
    const lockBanner = document.getElementById('kids-lock-banner');
    const lockTimerText = document.getElementById('lock-timer-text');
    const headerKidBtn = document.getElementById('enter-kid-mode-header');
    const panelKidBtn = document.getElementById('enter-kid-mode-panel');
    const unlockBannerBtn = document.getElementById('unlock-kids-banner-btn');
    const parentTriggerLinks = [...document.querySelectorAll('[data-parent-gate-link]')];
    const timerChips = [...document.querySelectorAll('[data-timer-min]')];
    const pinInput = document.getElementById('parent-pin-input');
    const pinSaveBtn = document.getElementById('parent-pin-save');
    const pinStatus = document.getElementById('parent-pin-status');

    const gateBackdrop = document.getElementById('parent-gate-backdrop');
    const gateDesc = document.getElementById('gate-desc');
    const gateQuestion = document.getElementById('gate-question');
    const gateInput = document.getElementById('gate-input');
    const gateErr = document.getElementById('gate-err');
    const gateForm = document.getElementById('parent-gate-form');
    const gateClose = document.getElementById('gate-close');
    const gateModeSwitch = document.getElementById('gate-switch-math');

    const breakBackdrop = document.getElementById('break-modal-backdrop');
    const breakCloseRest = document.getElementById('break-rest-btn');
    const breakExtendBtn = document.getElementById('break-extend-btn');

    let selectedTimerMin = 20;
    let timerEndTs = 0;
    let timerInterval = null;
    let expectedGateAnswer = '';
    let gateSuccessCallback = null;

    function getSavedPin() {
      try { return localStorage.getItem(PIN_KEY) || ''; } catch (_) { return ''; }
    }

    function isKidsLockOn() {
      return document.body.classList.contains('kids-lock-mode');
    }

    function updateTimerReadout() {
      if (!lockTimerText) return;
      if (!timerEndTs) {
        lockTimerText.textContent = '🛡️ Mod Anak (Zon Selamat) Aktif — pautan luar & belian dikunci';
        return;
      }
      const remMs = timerEndTs - Date.now();
      if (remMs <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        timerEndTs = 0;
        lockTimerText.textContent = '🌙 Masa santai tamat — jom rehatkan mata!';
        if (breakBackdrop) breakBackdrop.hidden = false;
        return;
      }
      const mins = Math.ceil(remMs / 60000);
      lockTimerText.textContent = `🛡️ Zon Selamat Anak Aktif · ⏱️ Baki masa lembut: ~${mins} minit`;
    }

    function enableKidsLock(minutes) {
      document.body.classList.add('kids-lock-mode');
      if (lockBanner) lockBanner.hidden = false;
      try { localStorage.setItem(LOCK_KEY, '1'); } catch (_) {}
      if (timerInterval) clearInterval(timerInterval);
      if (minutes > 0) {
        timerEndTs = Date.now() + minutes * 60 * 1000;
        timerInterval = setInterval(updateTimerReadout, 15000);
      } else {
        timerEndTs = 0;
      }
      updateTimerReadout();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function disableKidsLock(scrollToParent) {
      document.body.classList.remove('kids-lock-mode');
      if (lockBanner) lockBanner.hidden = true;
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = null;
      timerEndTs = 0;
      try { localStorage.removeItem(LOCK_KEY); } catch (_) {}
      if (scrollToParent) {
        const el = document.getElementById('ibu-bapa');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }

    function openParentalGate(onSuccess, forceMath = false) {
      if (!gateBackdrop) { onSuccess(); return; }
      gateSuccessCallback = onSuccess;
      const savedPin = getSavedPin();
      const usePin = Boolean(savedPin) && !forceMath;

      if (usePin) {
        expectedGateAnswer = savedPin;
        if (gateDesc) gateDesc.textContent = 'Masukkan PIN 4-digit Ibu Bapa anda untuk membuka Zon Ibu Bapa:';
        if (gateQuestion) gateQuestion.textContent = '🔑 PIN 4-Digit Peribadi';
        if (gateInput) { gateInput.placeholder = '••••'; gateInput.type = 'password'; }
        if (gateModeSwitch) gateModeSwitch.hidden = false;
      } else {
        const a = 6 + Math.floor(Math.random() * 4); // 6..9
        const b = 4 + Math.floor(Math.random() * 6); // 4..9
        expectedGateAnswer = String(a * b);
        if (gateDesc) gateDesc.textContent = 'Pintu Keselamatan Ibu Bapa — jawab soalan darab ini untuk membuka kawalan dewasa:';
        if (gateQuestion) gateQuestion.textContent = `${a} × ${b} = ?`;
        if (gateInput) { gateInput.placeholder = 'Taip jawapan nombor'; gateInput.type = 'text'; }
        if (gateModeSwitch) gateModeSwitch.hidden = true;
      }

      if (gateInput) gateInput.value = '';
      if (gateErr) gateErr.textContent = '';
      gateBackdrop.hidden = false;
      if (gateInput) gateInput.focus();
    }

    if (gateForm) {
      gateForm.addEventListener('submit', e => {
        e.preventDefault();
        const ans = (gateInput ? gateInput.value : '').trim();
        if (ans === expectedGateAnswer) {
          gateBackdrop.hidden = true;
          if (typeof gateSuccessCallback === 'function') gateSuccessCallback();
        } else {
          if (gateErr) gateErr.textContent = 'Jawapan belum tepat — sila cuba lagi.';
          if (gateInput) { gateInput.value = ''; gateInput.focus(); }
        }
      });
    }
    if (gateClose) gateClose.addEventListener('click', () => { gateBackdrop.hidden = true; });
    if (gateBackdrop) gateBackdrop.addEventListener('click', e => { if (e.target === gateBackdrop) gateBackdrop.hidden = true; });
    if (gateModeSwitch) gateModeSwitch.addEventListener('click', () => openParentalGate(gateSuccessCallback, true));

    if (headerKidBtn) headerKidBtn.addEventListener('click', () => enableKidsLock(selectedTimerMin));
    if (panelKidBtn) panelKidBtn.addEventListener('click', () => enableKidsLock(selectedTimerMin));
    if (unlockBannerBtn) unlockBannerBtn.addEventListener('click', () => openParentalGate(() => disableKidsLock(true)));

    parentTriggerLinks.forEach(link => {
      link.addEventListener('click', e => {
        if (isKidsLockOn()) {
          e.preventDefault();
          openParentalGate(() => disableKidsLock(true));
        }
      });
    });

    timerChips.forEach(btn => {
      btn.addEventListener('click', () => {
        selectedTimerMin = parseInt(btn.getAttribute('data-timer-min') || '0', 10);
        timerChips.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    if (pinSaveBtn && pinInput) {
      const existingPin = getSavedPin();
      if (existingPin && pinStatus) pinStatus.textContent = '✓ PIN 4-digit aktif pada peranti ini.';
      pinSaveBtn.addEventListener('click', () => {
        const val = pinInput.value.trim();
        if (!val) {
          try { localStorage.removeItem(PIN_KEY); } catch (_) {}
          if (pinStatus) pinStatus.textContent = 'PIN dipadam (guna soalan darab dinamik).';
          return;
        }
        if (!/^\d{4}$/.test(val)) {
          if (pinStatus) pinStatus.textContent = 'Sila masukkan tepat 4 nombor (contoh: 2026).';
          return;
        }
        try { localStorage.setItem(PIN_KEY, val); } catch (_) {}
        pinInput.value = '';
        if (pinStatus) pinStatus.textContent = '✓ PIN 4-digit disimpan setempat pada peranti ini!';
      });
    }

    if (breakCloseRest && breakBackdrop) {
      breakCloseRest.addEventListener('click', () => { breakBackdrop.hidden = true; });
    }
    if (breakExtendBtn && breakBackdrop) {
      breakExtendBtn.addEventListener('click', () => {
        breakBackdrop.hidden = true;
        openParentalGate(() => enableKidsLock(10));
      });
    }

    // Restore Kids Lock if previously locked by parent
    try {
      if (localStorage.getItem(LOCK_KEY) === '1') enableKidsLock(0);
    } catch (_) {}

    // ---------- 3. 1-TAP SAVE VAULT BACKUP & RESTORE (PDPA Act A1727 Data Portability) ----------
    const exportSaveBtn = document.getElementById('export-save-btn');
    const importSaveInput = document.getElementById('import-save-input');
    const vaultStatusEl = document.getElementById('vault-status-msg');

    if (exportSaveBtn && window.DSSaveVault) {
      exportSaveBtn.addEventListener('click', () => {
        const bundle = window.DSSaveVault.exportAllGames();
        const count = Object.keys(bundle.entries).length;
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `DuniaSAI-Sandaran-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        if (vaultStatusEl) vaultStatusEl.textContent = `✓ Fail sandaran dimuat turun (${count} rekod tempatan).`;
      });
    }

    if (importSaveInput && window.DSSaveVault) {
      importSaveInput.addEventListener('change', () => {
        const file = importSaveInput.files && importSaveInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            const res = window.DSSaveVault.importAllGames(parsed, { mode: 'merge' });
            if (vaultStatusEl) {
              vaultStatusEl.textContent = res.ok
                ? `✓ Berjaya pulihkan ${res.restored} rekod kemajuan & lesen ke peranti ini!`
                : 'Fail sandaran tidak sah atau rosak. Sila pilih fail .json Dunia S.A.I yang betul.';
            }
          } catch (_) {
            if (vaultStatusEl) vaultStatusEl.textContent = 'Gagal membaca fail sandaran JSON.';
          }
          importSaveInput.value = '';
        };
        reader.readAsText(file);
      });
    }

    // ---------- 4. Smart Parent DuitNow QR + Voluntary Support Tip + 1-Click WhatsApp Hub ----------
    const planBtns = [...document.querySelectorAll('[data-plan-id]')];
    const customBox = document.getElementById('custom-games-box');
    const inquiryBox = document.getElementById('inquiry-topics-box');
    const customCbs = [...document.querySelectorAll('input[data-game-price]')];
    const customNudge = document.getElementById('builder-nudge');
    const switchBundleBtn = document.getElementById('switch-to-bundle-btn');
    const inqChips = [...document.querySelectorAll('[data-inq-topic]')];
    const tipBox = document.getElementById('voluntary-tip-box');
    const tipChips = [...document.querySelectorAll('[data-tip-rm]')];
    const payStatusBtns = [...document.querySelectorAll('[data-pay-status]')];
    const parentNameInput = document.getElementById('parent-name');
    const childAgeInput = document.getElementById('child-age');
    const qrAmountBadge = document.getElementById('qr-amount-badge');
    const qrZoomAmount = document.getElementById('qr-zoom-amount');
    const waPreviewText = document.getElementById('wa-preview-text');
    const waSendBtn = document.getElementById('wa-send-btn');
    const waCopyBtn = document.getElementById('wa-copy-btn');

    let selectedPlan = 'semua';
    let selectedPayStatus = 'sudah';
    let selectedInqTopic = 'cadangan';
    let selectedTipRM = 0;

    function updateOrderHub() {
      planBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-plan-id') === selectedPlan)));
      payStatusBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-pay-status') === selectedPayStatus)));
      inqChips.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-inq-topic') === selectedInqTopic)));
      tipChips.forEach(b => b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-tip-rm')) === selectedTipRM)));

      const isInquiryOnly = selectedPlan === 'tanya';
      if (customBox) customBox.hidden = selectedPlan !== 'custom';
      if (inquiryBox) inquiryBox.hidden = !isInquiryOnly;
      if (tipBox) tipBox.hidden = isInquiryOnly;

      const pName = parentNameInput ? parentNameInput.value.trim() : '';
      const cAge = childAgeInput ? childAgeInput.value.trim() : '';

      let baseAmount = 0;
      let amountLabel = 'RM50';
      let itemLine = '';

      if (selectedPlan === 'custom') {
        const picked = customCbs.filter(cb => cb.checked);
        baseAmount = picked.reduce((sum, cb) => sum + parseFloat(cb.getAttribute('data-game-price') || '0'), 0);
        const names = picked.map(cb => cb.getAttribute('data-game-name'));
        if (picked.length === 0) {
          amountLabel = selectedTipRM > 0 ? formatRM(selectedTipRM) : 'Pilih Game';
          itemLine = 'game pilihan berasingan (saya ingin senaraikan game yang sesuai)';
        } else {
          amountLabel = formatRM(baseAmount + selectedTipRM);
          itemLine = `${picked.length} game pilihan (${names.join(', ')}) — ${formatRM(baseAmount)}`;
        }
        if (customNudge) {
          customNudge.hidden = baseAmount < 40;
          if (baseAmount >= 40) {
            const msgEl = document.getElementById('nudge-copy');
            if (msgEl) {
              msgEl.innerHTML = `💡 Pilihan anda sudah berjumlah <b>${formatRM(baseAmount)}</b> — ambil <b>Pakej Lengkap RM50</b> (RM10/peranti untuk 5 peranti) untuk buka kesemua 10 game berbayar + bonus Street Venture!`;
            }
          }
        }
      } else if (isInquiryOnly) {
        amountLabel = 'Pertanyaan';
      } else {
        const plan = PLANS[selectedPlan] || PLANS.semua;
        baseAmount = plan.amount;
        amountLabel = formatRM(baseAmount + selectedTipRM);
        itemLine = `${plan.label} (${formatRM(baseAmount)})`;
      }

      if (qrAmountBadge) qrAmountBadge.textContent = isInquiryOnly ? 'Pertanyaan Percuma' : amountLabel;
      if (qrZoomAmount) qrZoomAmount.textContent = isInquiryOnly ? 'QR DuitNow DUNIA S.A.I' : `Jumlah pilihan anda: ${amountLabel}`;

      let msg = 'Salam DUNIA S.A.I (Santai Asah Ilmu),';
      if (pName) msg += ` saya ${pName}.`;

      if (isInquiryOnly) {
        msg += `\n\n${INQUIRY_TOPICS[selectedInqTopic] || INQUIRY_TOPICS.cadangan}`;
      } else if (selectedPayStatus === 'sudah') {
        msg += `\n\nSaya telah membuat bayaran ${amountLabel} melalui DuitNow QR untuk:\n• ${itemLine}`;
        if (selectedTipRM > 0) msg += `\n• Tambahan sukarela Tabung Game Baharu: +RM${selectedTipRM}`;
        msg += '\n\nSaya akan lampirkan resit bayaran di sini untuk dapatkan kod lesen (5 peranti sekeluarga).';
      } else {
        msg += `\n\nSaya berminat dengan:\n• ${itemLine}`;
        if (selectedTipRM > 0) msg += `\n• Tambahan sukarela Tabung Game Baharu: +RM${selectedTipRM}`;
        msg += '\n\nBoleh bantu sahkan sedikit sebelum saya buat bayaran melalui DuitNow QR?';
      }

      if (cAge) msg += `\n• Umur anak: ${cAge}`;
      msg += '\n\nTerima kasih!';

      if (waPreviewText) waPreviewText.textContent = msg;
      if (waSendBtn) {
        waSendBtn.href = waUrl(msg);
        waSendBtn.textContent = isInquiryOnly
          ? '💬 Hantar Pertanyaan ke WhatsApp (011-3786 5789) ↗'
          : selectedPayStatus === 'sudah'
            ? `💬 Hantar Resit & Ambil Kod Lesen (${amountLabel}) ↗`
            : `💬 Tanya Tentang ${amountLabel} di WhatsApp ↗`;
      }
    }

    planBtns.forEach(btn => btn.addEventListener('click', () => { selectedPlan = btn.getAttribute('data-plan-id') || 'semua'; updateOrderHub(); }));
    payStatusBtns.forEach(btn => btn.addEventListener('click', () => { selectedPayStatus = btn.getAttribute('data-pay-status') || 'sudah'; updateOrderHub(); }));
    inqChips.forEach(btn => btn.addEventListener('click', () => { selectedInqTopic = btn.getAttribute('data-inq-topic') || 'cadangan'; updateOrderHub(); }));
    tipChips.forEach(btn => btn.addEventListener('click', () => { selectedTipRM = parseInt(btn.getAttribute('data-tip-rm') || '0', 10); updateOrderHub(); }));
    customCbs.forEach(cb => cb.addEventListener('change', updateOrderHub));
    if (parentNameInput) parentNameInput.addEventListener('input', updateOrderHub);
    if (childAgeInput) childAgeInput.addEventListener('input', updateOrderHub);
    if (switchBundleBtn) switchBundleBtn.addEventListener('click', () => { selectedPlan = 'semua'; updateOrderHub(); });

    if (waCopyBtn && waPreviewText) {
      waCopyBtn.addEventListener('click', () => {
        const txt = waPreviewText.textContent || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => {
            waCopyBtn.textContent = '✓ Mesej disalin!';
            setTimeout(() => { waCopyBtn.textContent = '📋 Salin Mesej'; }, 1800);
          }).catch(() => {});
        }
      });
    }
    updateOrderHub();

    // ---------- 5. Game Details Modal ("i" button on every cartridge) ----------
    const gmBackdrop = document.getElementById('game-modal-backdrop');
    const gmImg = document.getElementById('gm-img');
    const gmTitle = document.getElementById('gm-title');
    const gmTags = document.getElementById('gm-tags');
    const gmDesc = document.getElementById('gm-desc');
    const gmTrial = document.getElementById('gm-trial');
    const gmPrice = document.getElementById('gm-price');
    const gmSize = document.getElementById('gm-size');
    const gmBundle = document.getElementById('gm-bundle');
    const gmPlay = document.getElementById('gm-play');
    const gmBuyBtn = document.getElementById('gm-buy-btn');
    const gmClose = document.getElementById('gm-close');
    let currentModalGame = null;

    function openGameModal(id) {
      const g = GAMES.find(item => item.id === id);
      if (!g || !gmBackdrop) return;
      currentModalGame = g;
      if (gmImg) {
        gmImg.src = g.img;
        gmImg.onerror = () => { gmImg.onerror = null; gmImg.src = g.fallback; };
        gmImg.alt = `Paparan sebenar dalam game ${g.name}`;
      }
      if (gmTitle) gmTitle.textContent = g.name;
      if (gmTags) gmTags.innerHTML = `<span class="pill-age">${g.ageText}</span><span class="pill-subj">${g.subject}</span>`;
      if (gmDesc) gmDesc.textContent = g.desc;
      if (gmTrial) gmTrial.textContent = g.trial;
      if (gmPrice) gmPrice.textContent = g.price;
      if (gmSize) gmSize.textContent = `${g.size} · 100% Offline`;
      if (gmBundle) gmBundle.textContent = g.free ? 'Percuma selamanya' : g.inBundle ? 'Termasuk Pakej RM50' : 'Gabungan 2D + 3D RM19.90';
      if (gmPlay) {
        gmPlay.href = g.path;
        gmPlay.textContent = g.free ? '▶ MAIN PERCUMA!' : '▶ MAIN DEMO!';
      }
      if (gmBuyBtn) {
        gmBuyBtn.hidden = g.free || isKidsLockOn();
        gmBuyBtn.textContent = g.id === 'robot-rumble-3d'
          ? '🎁 Beli Gabungan 2D+3D (RM19.90)'
          : `🎁 Beli / QR DuitNow (${g.price})`;
      }
      gmBackdrop.hidden = false;
      if (gmClose) gmClose.focus();
    }

    function closeGameModal() { if (gmBackdrop) gmBackdrop.hidden = true; }

    document.querySelectorAll('[data-info-id]').forEach(btn => btn.addEventListener('click', () => openGameModal(btn.getAttribute('data-info-id'))));
    if (gmClose) gmClose.addEventListener('click', closeGameModal);
    if (gmBackdrop) gmBackdrop.addEventListener('click', e => { if (e.target === gmBackdrop) closeGameModal(); });

    if (gmBuyBtn) {
      gmBuyBtn.addEventListener('click', () => {
        const g = currentModalGame;
        closeGameModal();
        if (g) {
          if (g.id === 'robot-rumble-3d') {
            selectedPlan = 'robot3d';
          } else {
            selectedPlan = 'custom';
            customCbs.forEach(cb => {
              const targetId = g.id === 'street-venture' ? 'boss-gerai' : g.id;
              cb.checked = cb.getAttribute('data-game-id') === targetId;
            });
          }
          updateOrderHub();
        }
        const hub = document.getElementById('ibu-bapa');
        if (hub) hub.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // ---------- 6. Fullscreen DuitNow QR Zoom Modal ----------
    const qrBackdrop = document.getElementById('qr-modal-backdrop');
    const qrZoomOpen = document.getElementById('qr-zoom-open');
    const qrZoomClose = document.getElementById('qr-zoom-close');

    if (qrZoomOpen && qrBackdrop) qrZoomOpen.addEventListener('click', () => { qrBackdrop.hidden = false; if (qrZoomClose) qrZoomClose.focus(); });
    if (qrZoomClose && qrBackdrop) qrZoomClose.addEventListener('click', () => { qrBackdrop.hidden = true; });
    if (qrBackdrop) qrBackdrop.addEventListener('click', e => { if (e.target === qrBackdrop) qrBackdrop.hidden = true; });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeGameModal();
        if (qrBackdrop) qrBackdrop.hidden = true;
        if (gateBackdrop) gateBackdrop.hidden = true;
        if (breakBackdrop) breakBackdrop.hidden = true;
      }
    });

    // ---------- 7. Bottom Dock Active Highlight ----------
    const dockLinks = [...document.querySelectorAll('.bottom-dock a')];
    dockLinks.forEach(link => {
      link.addEventListener('click', () => {
        dockLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    });

    // Register Dunia Sai PWA service worker so offline caching activates cleanly
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }
  });
})();
