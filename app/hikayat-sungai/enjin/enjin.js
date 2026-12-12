/* Hikayat Sungai Ilmu: Enjin SPA Tanpa-Bina (Pelan Induk Sprint 1).
   Satu dokumen (dunia.html) memuat Peta Wilayah, Laluan Kompas dan Pekan Bukit Besi
   dengan satu AudioContext kekal, Dual-Copy Save Vault (localStorage + IndexedDB),
   lesen bersama (/shared/js/lesen-lib.js), Mod Santai / Cabaran 45s,
   suara BM/EN + Ulang Suara, Almari 18 item, Gerbang Ibu Bapa dinamik dan Kad Prestasi DSKP. */
(() => {
  'use strict';
  const HS = window.HS = {};
  const $ = id => document.getElementById(id);
  const L = (ms, en) => ({ ms, en });
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 120) : ms));
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  let lang = 'ms';
  try { lang = sessionStorage.getItem('hs-lang') || localStorage.getItem('hs-lang') || 'ms'; } catch {}
  const tx = o => (o && typeof o === 'object') ? (o[lang] ?? o.ms) : o;
  const isMs = () => lang === 'ms';

  // ===================== Mod Uji (Pratonton Sahaja) =====================
  const UJI_HOST = /\.dunia-sai\.pages\.dev$/.test(location.hostname) || ['localhost', '127.0.0.1', ''].includes(location.hostname);
  try { if (UJI_HOST && /[?&]uji=1/.test(location.search)) sessionStorage.setItem('hs-uji', '1'); } catch {}
  const uji = () => { try { return UJI_HOST && sessionStorage.getItem('hs-uji') === '1'; } catch { return false; } };
  HS.UJI_HOST = UJI_HOST;
  HS.uji = uji;
  HS.setUji = on => { try { on ? sessionStorage.setItem('hs-uji', '1') : sessionStorage.removeItem('hs-uji'); } catch {} checkLicenceState(); };

  // ===================== Dual-Copy Save Vault (localStorage + IndexedDB) =====================
  const SAVE = 'hikayat-sungai-3';
  const IDB_NAME = 'ds_hikayat_vault_v1', IDB_STORE = 'saves';
  const loadLS = () => { try { return JSON.parse(localStorage.getItem(SAVE) || '{}') || {}; } catch { return {}; } };

  function idbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('no-idb'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function idbWrite(val) {
    try {
      const db = await idbOpen();
      await new Promise((res, rej) => {
        const t = db.transaction(IDB_STORE, 'readwrite');
        t.objectStore(IDB_STORE).put(val, SAVE);
        t.oncomplete = () => res();
        t.onerror = () => rej(t.error);
      });
    } catch {}
  }
  async function idbRead() {
    try {
      const db = await idbOpen();
      return await new Promise((res, rej) => {
        const t = db.transaction(IDB_STORE, 'readonly');
        const r = t.objectStore(IDB_STORE).get(SAVE);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => rej(r.error);
      });
    } catch { return null; }
  }

  let st = Object.assign({ xp: 0, stars: 0, f: {}, raft: [], gone: [], chests: [], arcade: {}, items: [] }, loadLS());
  st.f = st.f || {};
  st.items = st.items || [];
  let D = st.dunia = Object.assign({ at: null, from: null, visited: [], mutiara: [], f: {}, gone: [], pos: {}, timerMode: 'santai', mastery: {} }, st.dunia || {});
  D.f = D.f || {}; D.gone = D.gone || []; D.pos = D.pos || {}; D.visited = D.visited || []; D.mutiara = D.mutiara || []; D.mastery = D.mastery || {};
  if (D.timerMode !== 'cabaran') D.timerMode = 'santai';

  function save() {
    try {
      const nowLS = loadLS();
      const merged = Object.assign(nowLS, st, { dunia: D, updatedAt: Date.now() });
      localStorage.setItem(SAVE, JSON.stringify(merged));
      idbWrite(merged);
    } catch {}
  }
  function saveScore(obj) {
    if (!obj || typeof obj !== 'object') return -1;
    const d = obj.dunia || {};
    return (obj.xp || 0) + (obj.stars || 0) * 5 + Object.keys(obj.f || {}).length * 25 + Object.keys(d.f || {}).length * 25 + (d.mutiara || []).length * 100;
  }
  async function hydrateFromVault() {
    const backup = await idbRead();
    if (backup && saveScore(backup) > saveScore(st)) {
      st = Object.assign({ xp: 0, stars: 0, f: {}, raft: [], gone: [], chests: [], arcade: {}, items: [] }, backup);
      st.f = st.f || {}; st.items = st.items || [];
      D = st.dunia = Object.assign({ at: null, from: null, visited: [], mutiara: [], f: {}, gone: [], pos: {}, timerMode: 'santai', mastery: {} }, st.dunia || {});
      HS.D = D;
      try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch {}
    } else {
      idbWrite(Object.assign({}, st, { dunia: D }));
    }
  }

  const level = () => 1 + Math.floor((st.xp || 0) / 100);
  const maxH = () => Math.min(5, 2 + level());
  let hearts = maxH();
  const mutiaraOf = () => { const m = new Set(D.mutiara); if (st.f.buaya) m.add(1); return [...m].sort((a, b) => a - b); };
  HS.st = () => st;
  HS.D = D;
  HS.save = save;
  HS.mutiara = mutiaraOf;
  HS.level = level;

  // ===================== Lesen (/shared/js/lesen-lib.js) =====================
  const PRODUCT = 4, LIC_KEY = 'hikayat_licence', PUBLIC_KEYS = { 2: 'QVgEegZrfviPeApvWbbbkzk3xI6ZKX0zKd2wEfy9pS0=' }, BLOCKED = [];
  let full = false, licenceInfo = null;
  function verifyCode(raw) {
    try {
      if (!window.KJL || !window.KJL2 || !window.nacl) return { ok: false, reason: 'no-lib' };
      const b = KJL2.find(raw);
      return b ? KJL2.verify(b, PRODUCT, PUBLIC_KEYS, BLOCKED, nacl) : KJL.verify(raw, PRODUCT, PUBLIC_KEYS, BLOCKED, nacl, true);
    } catch { return { ok: false, reason: 'error' }; }
  }
  function checkLicenceState() {
    full = false; licenceInfo = null;
    try {
      const s = localStorage.getItem(LIC_KEY);
      if (s) { const r = verifyCode(s); if (r && r.ok) { full = true; licenceInfo = r; } }
    } catch {}
    if (uji()) full = true;
    return full;
  }
  checkLicenceState();
  HS.full = () => full;
  HS.hasRealLicence = () => !!(licenceInfo && licenceInfo.ok);
  HS.verifyCode = verifyCode;
  HS.activateLicence = raw => {
    const r = verifyCode(raw);
    if (r && r.ok) {
      try { localStorage.setItem(LIC_KEY, r.text || raw); } catch {}
      checkLicenceState();
    }
    return r;
  };

  // ===================== Bunyi & Muzik (1 AudioContext Kekal) =====================
  let actx = null, muted = false;
  try { muted = sessionStorage.getItem('hs-mute') === '1'; } catch {}
  function ensureAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  function tone(f, d, type = 'sine', vol = 0.08, when = 0, slide = 0) {
    if (muted) return;
    try {
      const c = ensureAudio(); if (!c) return;
      const t0 = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch {}
  }
  const SFX = HS.SFX = {
    talk: () => tone(660, 0.04, 'square', 0.022),
    pick: () => { tone(660, 0.08, 'triangle'); tone(990, 0.12, 'triangle', 0.08, 0.07); },
    good: () => { tone(523, 0.1, 'triangle'); tone(784, 0.16, 'triangle', 0.08, 0.08); },
    bad: () => tone(180, 0.3, 'sawtooth', 0.05, 0, 90),
    hit: () => tone(300, 0.15, 'square', 0.06, 0, 80),
    splash: () => tone(900, 0.25, 'sine', 0.05, 0, 200),
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, i * 0.1)),
    step: () => tone(120, 0.03, 'sine', 0.02),
    warp: () => { tone(880, 0.5, 'sine', 0.05, 0, 220); tone(440, 0.6, 'triangle', 0.04, 0.1, 110); },
    zap: () => { tone(1200, 0.08, 'square', 0.04); tone(1800, 0.12, 'square', 0.03, 0.06); },
    clunk: () => { tone(140, 0.2, 'square', 0.06, 0, 70); tone(90, 0.3, 'triangle', 0.06, 0.08); },
  };

  const MUSIC = (() => {
    const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
    const hz = n => { const m = /^([A-G][b#]?)(\d)$/.exec(n); return 440 * Math.pow(2, (NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
    const CH = { F: ['F', 'A', 'C'], Dm: ['D', 'F', 'A'], Bb: ['Bb', 'D', 'F'], C: ['C', 'E', 'G'], Am: ['A', 'C', 'E'], G: ['G', 'B', 'D'], Em: ['E', 'G', 'B'], A: ['A', 'C#', 'E'], D: ['D', 'F#', 'A'], Bm: ['B', 'D', 'F#'], E: ['E', 'G#', 'B'] };
    const T = {
      field: { bpm: 84, lead: 0.048, echo: 0.18, chords: 'F Dm Bb C F Am Bb C Dm Bb F C Bb C F F',
        mel: 'A4 - C5 - F5 - E5 D5 | D5 - - C5 A4 - - . | Bb4 - D5 - F5 - D5 C5 | C5 - - - G4 - - . | A4 - C5 - F5 - G5 A5 | E5 - - D5 C5 - A4 . | D5 - C5 Bb4 A4 - G4 - | G4 - - - - - . . | F5 - E5 - D5 - A4 - | Bb4 - C5 D5 F5 - - . | A5 - G5 F5 E5 - C5 - | D5 - - E5 C5 - - . | D5 - F5 - Bb5 - A5 G5 | G5 - - F5 E5 - D5 E5 | F5 - - - C5 - A4 - | F4 - - - - - . .' },
      cave: { bpm: 66, lead: 0.038, echo: 0.38, chords: 'Am F G Em Am F G Am',
        mel: 'E5 - - - . . . . | C5 - - - A4 - - - | D5 - - - B4 - G4 - | E4 - - - - - - . | A4 - C5 - E5 - - - | F5 - E5 - C5 - - - | D5 - - B4 G4 - - - | A4 - - - - - - .' },
      battle: { bpm: 122, lead: 0.042, echo: 0.12, pump: true, chords: 'Dm Dm Bb C Dm Dm Bb A',
        mel: 'D5 . D5 F5 A5 - G5 F5 | E5 - F5 - D5 - - . | D5 - F5 - Bb5 - A5 G5 | G5 - E5 - C5 - - . | D5 . D5 F5 A5 - C6 Bb5 | A5 - G5 - F5 - E5 - | F5 - D5 - Bb4 - D5 F5 | E5 - - - C#5 - - .' },
      town: { bpm: 94, lead: 0.042, echo: 0.16, chords: 'D Bm G A D Bm G A',
        mel: 'F#5 - A5 - D6 - A5 F#5 | D5 - - E5 F#5 - - . | G5 - F#5 - E5 - D5 - | E5 - - - A4 - - . | F#5 - A5 - B5 - A5 F#5 | G5 - - F#5 E5 - D5 . | E5 - F#5 E5 D5 - C#5 - | D5 - - - - - . .' },
      fog: { bpm: 60, lead: 0.034, echo: 0.45, chords: 'Em C Am Bm Em C D Em',
        mel: 'B4 - - - E5 - - - | G5 - - - . . . . | A4 - - - C5 - E5 - | F#5 - - - - - . . | B4 - - - G5 - F#5 - | E5 - - - C5 - - - | D5 - - - F#5 - A5 - | G5 - - - E5 - - .' },
    };
    for (const k in T) { const t = T[k]; t.c = t.chords.split(' '); t.m = t.mel.replace(/\|/g, ' ').trim().split(/\s+/); }
    let ctxM = null, out = null, wet = null, cur = null, step = 0, next = 0, timer = null, ducked = false;
    function init() {
      if (ctxM) return true;
      ctxM = ensureAudio(); if (!ctxM) return false;
      out = ctxM.createGain(); out.gain.value = 0; out.connect(ctxM.destination);
      const d = ctxM.createDelay(1); d.delayTime.value = 0.32; const fb = ctxM.createGain(); fb.gain.value = 0.3; wet = ctxM.createGain(); wet.gain.value = 0.2;
      wet.connect(d); d.connect(fb); fb.connect(d); d.connect(out); return true;
    }
    function targetGain() { return muted ? 0 : (ducked ? 0.25 : 1); }
    function note(type, f, t0, dur, vol, cut, echo) {
      const o = ctxM.createOscillator(), g = ctxM.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let n = o; if (cut) { const lp = ctxM.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; o.connect(lp); n = lp; }
      n.connect(g); g.connect(out); if (echo) g.connect(wet); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function tick() {
      if (!cur || !ctxM) return; const t = T[cur], e = 60 / t.bpm / 2;
      while (next < ctxM.currentTime + 0.25) {
        const i = step % t.m.length, bar = Math.floor(i / 8), pos = i % 8, ch = CH[t.c[bar % t.c.length]];
        const m = t.m[i];
        if (m !== '-' && m !== '.') { let len = 1; while (t.m[(i + len) % t.m.length] === '-' && len < 8) len++; note('square', hz(m), next, e * len * 0.95, t.lead, 1800, true); }
        const arp = [0, 1, 2, 1, 0, 1, 2, 1][pos], oct = pos >= 2 && pos <= 4 && arp === 2 ? 5 : 4;
        note('triangle', hz(ch[arp] + oct), next, e * 1.6, 0.03, 0, true);
        if (t.pump || pos % 4 === 0) note('triangle', hz(ch[0] + (t.pump && pos % 2 ? 3 : 2)), next, e * (t.pump ? 0.9 : 3.5), 0.068, 0, false);
        next += e; step++;
      }
    }
    function play(name) {
      if (name === cur) return; if (!init()) return;
      const n0 = ctxM.currentTime; out.gain.cancelScheduledValues(n0); out.gain.setValueAtTime(out.gain.value, n0); out.gain.linearRampToValueAtTime(0, n0 + 0.35);
      setTimeout(() => {
        cur = name; step = 0; next = ctxM.currentTime + 0.05; if (!name) return;
        wet.gain.value = T[name].echo;
        out.gain.setValueAtTime(0, ctxM.currentTime); out.gain.linearRampToValueAtTime(targetGain(), ctxM.currentTime + 0.8);
      }, 380);
      if (!timer) timer = setInterval(() => { if (ctxM && ctxM.state === 'suspended' && musicOn) ctxM.resume().catch(() => {}); tick(); }, 60);
    }
    function setMuted(m) { if (!ctxM || !out) return; out.gain.cancelScheduledValues(ctxM.currentTime); out.gain.setValueAtTime(m ? 0 : (ducked ? 0.25 : 1), ctxM.currentTime); }
    function setDuck(d) { ducked = !!d; if (!ctxM || !out || muted) return; out.gain.cancelScheduledValues(ctxM.currentTime); out.gain.setTargetAtTime(targetGain(), ctxM.currentTime, 0.12); }
    function fadeOut() { if (!ctxM || !out) return; cur = null; out.gain.cancelScheduledValues(ctxM.currentTime); out.gain.setValueAtTime(out.gain.value, ctxM.currentTime); out.gain.linearRampToValueAtTime(0, ctxM.currentTime + 0.35); }
    return { play, setMuted, setDuck, fadeOut };
  })();
  let musicOn = false, musicBattle = false;

  // ===================== Suara BM/EN (.m4a + Web Speech API, tiada edge-tts) =====================
  const VOICE = (() => {
    let curAudio = null, lastSpeak = null, activeBtn = null, safetyTmo = null;
    // Set klip .m4a yang tersedia (diisi automatik apabila fail audio/f1/*.m4a ditambah ke audio/f1/clips.json)
    const availableClips = new Set();
    const cleanSpeech = s => String(s || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
    const setSpeakingBtn = btn => {
      if (activeBtn && activeBtn !== btn) activeBtn.classList.remove('speaking');
      activeBtn = btn || null;
      if (activeBtn) activeBtn.classList.add('speaking');
    };
    function stop() {
      clearTimeout(safetyTmo);
      if (curAudio) { try { curAudio.pause(); curAudio.currentTime = 0; } catch {} curAudio = null; }
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch {}
      MUSIC.setDuck(false);
      setSpeakingBtn(null);
    }
    function pickVoice(targetLang) {
      try {
        const list = speechSynthesis.getVoices() || [];
        const prefs = targetLang === 'ms' ? ['ms-MY', 'ms', 'id-ID', 'id'] : ['en-MY', 'en-SG', 'en-GB', 'en-US', 'en'];
        for (const p of prefs) {
          const hit = list.find(v => v.lang && v.lang.toLowerCase().startsWith(p.toLowerCase()));
          if (hit) return hit;
        }
      } catch {}
      return null;
    }
    function say(textObj, clipId, opts = {}) {
      const { onEnd, btn, force } = opts;
      stop();
      const rawText = tx(textObj);
      const clean = cleanSpeech(rawText);
      lastSpeak = { textObj, clipId };
      const done = () => {
        clearTimeout(safetyTmo);
        MUSIC.setDuck(false);
        setSpeakingBtn(null);
        if (onEnd) { const fn = onEnd; opts.onEnd = null; fn(); }
      };
      if ((muted && !force) || !clean) { done(); return; }
      if (btn) setSpeakingBtn(btn);
      MUSIC.setDuck(true);

      const m4aKey = clipId ? `${clipId}-${lang}` : null;
      if (m4aKey && availableClips.has(m4aKey)) {
        const a = new Audio(`audio/f1/${m4aKey}.m4a`);
        curAudio = a;
        a.onended = done;
        a.onerror = () => speakTTS(clean, done);
        const p = a.play();
        if (p && p.catch) p.catch(() => speakTTS(clean, done));
        return;
      }
      speakTTS(clean, done);
    }
    function speakTTS(clean, done) {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') { done(); return; }
      try {
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = lang === 'ms' ? 'ms-MY' : 'en-MY';
        const v = pickVoice(lang);
        if (v) u.voice = v;
        u.rate = 0.94;
        u.pitch = 1.04;
        let settled = false;
        const finish = () => { if (settled) return; settled = true; done(); };
        u.onend = finish;
        u.onerror = finish;
        // Fallback timeout supaya pemasa Cabaran 45s tidak tersekat jika browser blok TTS
        safetyTmo = setTimeout(finish, Math.max(2200, Math.min(9000, clean.length * 85)));
        speechSynthesis.speak(u);
      } catch { done(); }
    }
    function replay(btn) { if (lastSpeak) say(lastSpeak.textObj, lastSpeak.clipId, { btn, force: true }); }
    function registerClips(list) { (list || []).forEach(id => availableClips.add(id)); }
    return { say, stop, replay, registerClips };
  })();
  HS.voice = VOICE;

  // ===================== Watak HD (.webp) & Almari 18 Item =====================
  const HSW = {};
  const wLoad = k => {
    if (!k) return null;
    if (HSW[k]) return HSW[k];
    const i = new Image(); i.decoding = 'async'; i.src = 'watak/' + k + '.webp';
    HSW[k] = i; return i;
  };
  const hswOk = k => !!(k && HSW[k] && HSW[k].complete && HSW[k].naturalWidth);
  const wImg = (k, cls = '') => `<img class="hsw ${cls}" src="watak/${k}.webp" alt="">`;
  function drawHsw(c, k, x, feetY, h, flip) {
    const im = HSW[k], w = h * im.naturalWidth / im.naturalHeight;
    c.save(); c.translate(x, feetY); if (flip) c.scale(-1, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore();
  }
  const heroKey = () => st.av && st.av.g === 'g' ? 'adik-p' : 'adik-l';
  const heroSheetKey = () => heroKey() + '-sheet';
  ['adik-l', 'adik-p', 'adik-l-sheet', 'adik-p-sheet', 'kancil', 'musa', 'kambing', 'kabus', 'nurul', 'ali', 'atuk', 'aiman', 'kumbang'].forEach(wLoad);

  const AV_ITEMS = [
    { id: 'cap', slot: 'head', em: '🧢', ms: 'Topi Penjelajah', en: 'Explorer Cap', how: L('Bercakap dengan Sang Kancil', 'Talk to Sang Kancil') },
    { id: 'bag', slot: 'back', em: '🎒', ms: 'Beg Penjelajah', en: 'Explorer Backpack', how: L('Bina rakit', 'Build the raft') },
    { id: 'goggles', slot: 'face', em: '🥽', ms: 'Gogal Saintis', en: 'Science Goggles', how: L('Tewaskan Lintah Lumpur', 'Beat the Mud Leech') },
    { id: 'coat', slot: 'back', em: '🥼', ms: 'Kot Makmal', en: 'Lab Coat', how: L('Bantu Mak Cik Timah', 'Help Auntie Timah') },
    { id: 'helmet', slot: 'head', em: '⛑️', ms: 'Topi Gua', en: 'Cave Helmet', how: L('Tewaskan Ketam Batu', 'Beat the Rock Crab') },
    { id: 'cape', slot: 'back', em: '🦸', ms: 'Jubah Wira', en: 'Hero Cape', how: L('Buka pintu gua', 'Open the cave gate') },
    { id: 'crown', slot: 'head', em: '👑', ms: 'Mahkota Sungai', en: 'River Crown', how: L('Tewaskan Sang Buaya', 'Beat the Crocodile') },
    { id: 'royal', slot: 'back', em: '✨', ms: 'Jubah Diraja', en: 'Royal Cape', how: L('Tewaskan Sang Buaya', 'Beat the Crocodile') },
    { id: 'ribbon', slot: 'head', em: '🎀', ms: 'Reben Comel', en: 'Cute Ribbon', how: L('Buka peti harta di kampung', 'Open the village chest') },
    { id: 'flower', slot: 'head', em: '🌺', ms: 'Bunga Paya', en: 'Swamp Flower', how: L('Buka peti harta di paya', 'Open the swamp chest') },
    { id: 'shades', slot: 'face', em: '🕶️', ms: 'Cermin Mata Gelap', en: 'Cool Shades', how: L('Buka peti harta di gua', 'Open the cave chest') },
    { id: 'lens', slot: 'hand', em: '🔍', ms: 'Kanta Pembesar', en: 'Magnifying Glass', how: L('Lencana Misi Magnet', 'Magnet Rescue badge') },
    { id: 'torch', slot: 'hand', em: '🔦', ms: 'Lampu Suluh', en: 'Torch', how: L('Lencana Wira Litar', 'Circuit Heroes badge') },
    { id: 'sunflower', slot: 'hand', em: '🌻', ms: 'Bunga Matahari', en: 'Sunflower', how: L('Lencana Rantai Makanan', 'Food Chain badge') },
    { id: 'tube', slot: 'hand', em: '🧪', ms: 'Tabung Uji', en: 'Test Tube', how: L('Lencana Rimba Asid & Alkali', 'Acid & Alkali Jungle badge') },
    { id: 'strawhat', slot: 'head', em: '👒', ms: 'Topi Kebun', en: 'Garden Hat', how: L('Lencana Ujian Tanah Empangan', 'Dam Soil Test badge') },
    { id: 'crystal', slot: 'hand', em: '💎', ms: 'Kristal Cahaya', en: 'Light Crystal', how: L('Lencana Cahaya Gua Kristal', 'Crystal Cave Light badge') },
    { id: 'scope', slot: 'hand', em: '🔬', ms: 'Mikroskop Mini', en: 'Mini Microscope', how: L('Lencana Kanta Ajaib Rimba', 'Magic Jungle Lens badge') },
  ];
  const AVI = Object.fromEntries(AV_ITEMS.map(i => [i.id, i]));
  const SLOTS = ['head', 'face', 'back', 'hand'];
  function wornEmojis() {
    const w = st.av && st.av.wear ? st.av.wear : {};
    return SLOTS.map(s => w[s] && AVI[w[s]] ? AVI[w[s]].em : '').filter(Boolean).join('');
  }

  const WHO = {
    narr: { face: '📜', name: L('Pencerita', 'Narrator') },
    kancil: { face: wImg('kancil'), name: L('Sang Kancil', 'Sang Kancil') },
    adik: { face: wImg(heroKey()), name: st.av && st.av.name ? L(st.av.name, st.av.name) : L('Adik Saintis', 'Little Scientist') },
    sign: { face: '🪧', name: L('Papan tanda', 'Signpost') },
    peti: { face: '🎁', name: L('Peti harta', 'Treasure chest') },
  };
  function refreshHero() {
    WHO.adik.face = wImg(heroKey());
    WHO.adik.name = st.av && st.av.name ? L(st.av.name, st.av.name) : L('Adik Saintis', 'Little Scientist');
  }

  HS.WHO = WHO; HS.wImg = wImg; HS.wLoad = wLoad; HS.L = L; HS.tx = tx; HS.esc = esc;
  HS.lang = () => lang; HS.isMs = isMs; HS.wait = wait; HS.shuffle = shuffle; HS.heroKey = heroKey;
  HS.wornEmojis = wornEmojis; HS.AV_ITEMS = AV_ITEMS;
  const S = (who, ms, en, vid) => ({ who, text: L(ms, en), vid: vid || null });
  HS.S = S;

  // ===================== DSKP Topic Mastery Tracking =====================
  function recordMastery(topic, ok) {
    if (!topic) return;
    const key = String(topic);
    D.mastery[key] = D.mastery[key] || { ok: 0, total: 0 };
    D.mastery[key].total += 1;
    if (ok) D.mastery[key].ok += 1;
    D.mastery[key].lastAt = Date.now();
    save();
  }
  HS.recordMastery = recordMastery;

  // ===================== Gerbang Ibu Bapa Dinamik (a × b = ?) =====================
  function openModal(html) {
    closeModal();
    const m = document.createElement('div');
    m.className = 'hs-modal';
    m.id = 'hsModal';
    m.innerHTML = `<div class="hs-modal-box" role="dialog" aria-modal="true">${html}</div>`;
    m.addEventListener('click', ev => { if (ev.target === m) closeModal(); });
    document.body.appendChild(m);
    return m;
  }
  function closeModal() {
    const m = $('hsModal');
    if (m) m.remove();
  }
  HS.openModal = openModal;
  HS.closeModal = closeModal;

  function parentGate(onPass, titleObj) {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 6 + Math.floor(Math.random() * 4);
    const ans = a * b;
    const title = titleObj ? tx(titleObj) : (isMs() ? 'Zon Ibu Bapa & Guru' : 'Parents & Teachers Gate');
    const m = openModal(`
      <div class="hs-modal-head">
        <h2>🔒 ${esc(title)}</h2>
        <button class="hs-modal-close" id="gateClose" type="button">✕</button>
      </div>
      <p style="margin:0;font-weight:800;color:#3d6670">${esc(isMs() ? 'Untuk keselamatan anak (Safe-Zone ONSA), selesaikan soalan darab ini untuk masuk:' : 'For child safety, solve this multiplication question to continue:')}</p>
      <div class="gate-eq">${a} × ${b} = ?</div>
      <div class="row" style="justify-content:center">
        <input class="gate-input" id="gateIn" type="number" inputmode="numeric" autocomplete="off" placeholder="?" aria-label="Answer">
        <button class="btn" id="gateGo" type="button">${esc(isMs() ? 'Sahkan ✓' : 'Verify ✓')}</button>
      </div>
      <p class="lic-msg" id="gateMsg" style="text-align:center;margin:0"></p>
    `);
    const inp = m.querySelector('#gateIn'), msg = m.querySelector('#gateMsg');
    const check = () => {
      if (parseInt(inp.value, 10) === ans) {
        SFX.good(); closeModal(); onPass();
      } else {
        SFX.bad();
        msg.className = 'lic-msg bad';
        msg.textContent = isMs() ? 'Jawapan kurang tepat. Cuba kira semula.' : 'Not quite right. Please try again.';
        inp.value = ''; inp.focus();
      }
    };
    m.querySelector('#gateClose').onclick = closeModal;
    m.querySelector('#gateGo').onclick = check;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    setTimeout(() => inp.focus(), 60);
  }
  HS.parentGate = parentGate;

  // ===================== Kad Prestasi Sains DSKP + Save Vault + Lesen =====================
  function openParentReport(opts = {}) {
    const show = () => {
      const m = D.mastery || {};
      const arcadeDone = Object.values(st.arcade || {}).filter(Boolean).length;
      const pct = (ok, tot) => tot ? Math.round((ok / tot) * 100) : 0;
      const bandar1Done = st.f.buaya ? 100 : Math.min(90, [st.f.talked, st.f.raft, st.f.lintah, st.f.egg, st.f.ketam, st.f.buaya].filter(Boolean).length * 16);
      const l1Done = D.f['laluan-1:siap'] ? 100 : (D.f['laluan-1:kompas'] ? 45 : 0);
      const b2Lamps = [1, 2, 3].filter(n => D.f['bandar-2:lampu' + n]).length;
      const b2Elec = m.elektrik && m.elektrik.total ? pct(m.elektrik.ok, m.elektrik.total) : Math.round((b2Lamps / 3) * 100);
      const b2Mag = m.magnet && m.magnet.total ? pct(m.magnet.ok, m.magnet.total) : (D.f['bandar-2:kren'] ? 85 : 0);
      const arahPct = m.arah && m.arah.total ? pct(m.arah.ok, m.arah.total) : l1Done;
      const ketPct = m.ketumpatan && m.ketumpatan.total ? pct(m.ketumpatan.ok, m.ketumpatan.total) : bandar1Done;
      const labPct = Math.round((arcadeDone / 7) * 100);

      const topics = [
        { name: isMs() ? 'Ketumpatan (Terapung & Tenggelam)' : 'Density (Float & Sink)', tag: 'KSSR Thn 3 · KP2027 Indahnya Alam', p: ketPct, sub: m.ketumpatan && m.ketumpatan.total ? `${m.ketumpatan.ok}/${m.ketumpatan.total}` : (st.f.buaya ? (isMs() ? 'Selesai Bandar 1' : 'Town 1 Complete') : (isMs() ? 'Sedang meneroka' : 'Exploring')) },
        { name: isMs() ? 'Arah Mata Angin & Kompas' : 'Compass & Cardinal Directions', tag: 'KSSR Thn 1–3 · Magnet & Arah', p: arahPct, sub: m.arah && m.arah.total ? `${m.arah.ok}/${m.arah.total}` : (D.f['laluan-1:siap'] ? (isMs() ? 'Tamat Laluan 1' : 'Route 1 Complete') : (isMs() ? 'Belum tamat' : 'In progress')) },
        { name: isMs() ? 'Litar Elektrik (Konduktor & Penebat)' : 'Electric Circuits (Conductors & Insulators)', tag: 'KSSR Thn 2 · 7.1 Litar Lengkap', p: b2Elec, sub: `${isMs() ? 'Lampu' : 'Lamps'}: ${b2Lamps}/3` + (m.elektrik && m.elektrik.total ? ` · ${m.elektrik.ok}/${m.elektrik.total}` : '') },
        { name: isMs() ? 'Daya & Kutub Magnet' : 'Magnets & Magnetic Poles', tag: 'KSSR Thn 1 · 7.1 Magnet', p: b2Mag, sub: (D.f['bandar-2:kren'] ? (isMs() ? 'Kren Selesai' : 'Crane Cleared') : (isMs() ? 'Belum cuba' : 'Not yet')) + (m.magnet && m.magnet.total ? ` · ${m.magnet.ok}/${m.magnet.total}` : '') },
        { name: isMs() ? '7 Makmal Mini Sains' : '7 Mini Science Labs', tag: 'KSSR Thn 3–5 · Asid, Tanah, Cahaya, Kanta', p: labPct, sub: `${arcadeDone}/7 ${isMs() ? 'lencana' : 'badges'}` },
      ];

      const licBlock = full && HS.hasRealLicence()
        ? `<div class="vault-box" style="background:#e9fbf0;border-color:#72c790"><p style="color:#1e6637">✅ <b>${esc(isMs() ? 'Lesen Versi Penuh Aktif' : 'Full Version Licence Active')}</b> (${esc(licenceInfo.id || '')})</p></div>`
        : `<div class="vault-box">
            <p>🔑 <b>${esc(isMs() ? 'Buka Semua Wilayah (Fasa 1–5) · Sekali Bayar, Tanpa Langganan' : 'Unlock All Regions (Phases 1–5) · One-Time Purchase')}</b><br>
            ${esc(isMs() ? 'Masukkan kod lesen HS1 / PK1 / PK2 anda di bawah, atau hubungi kami di WhatsApp untuk pakej penuh Dunia S.A.I.' : 'Paste your HS1 / PK1 / PK2 licence key below, or message us on WhatsApp for the full Dunia S.A.I bundle.')}</p>
            <textarea class="lic" id="pLicIn" placeholder="HS1-... / PK2-..."></textarea>
            <div class="vault-row">
              <button class="btn" id="pLicAct" type="button">${esc(isMs() ? 'Aktifkan Lesen' : 'Activate Licence')}</button>
              <a class="btn ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/601137865789?text=${encodeURIComponent('Salam Dunia S.A.I! Saya berminat dengan pakej penuh Hikayat Sungai Ilmu.')}">💬 WhatsApp 011-3786 5789</a>
              <a class="btn ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://dunia-sai.pages.dev/#pakej">🌐 ${esc(isMs() ? 'Lihat Pakej' : 'View Bundles')}</a>
            </div>
            <div class="lic-msg" id="pLicMsg"></div>
          </div>`;

      const modal = openModal(`
        <div class="hs-modal-head">
          <h2>📊 ${esc(isMs() ? 'Kad Prestasi Sains DSKP' : 'Science Mastery Card (DSKP)')}</h2>
          <button class="hs-modal-close" id="prClose" type="button">✕</button>
        </div>
        <div class="dskp-summary">
          <div class="dskp-stat"><b>💎 ${mutiaraOf().length}/6</b><span>${esc(isMs() ? 'Mutiara Sungai' : 'River Pearls')}</span></div>
          <div class="dskp-stat"><b>⭐ ${st.stars || 0}</b><span>${esc(isMs() ? `Tahap ${level()} · ${st.xp || 0} XP` : `Lv ${level()} · ${st.xp || 0} XP`)}</span></div>
          <div class="dskp-stat"><b>👕 ${(st.items || []).length}/${AV_ITEMS.length}</b><span>${esc(isMs() ? 'Almari Wira' : 'Wardrobe')}</span></div>
        </div>
        <div class="dskp-list">
          ${topics.map(tp => `
            <div class="dskp-row">
              <div class="dskp-row-top">
                <strong>${esc(tp.name)}</strong>
                <span class="pw-tag kssr">${esc(tp.tag)}</span>
              </div>
              <div class="dskp-bar"><i style="width:${tp.p}%"></i></div>
              <small style="font-weight:800;color:#4a7371">${esc(tp.sub)} · ${tp.p}%</small>
            </div>`).join('')}
        </div>
        ${licBlock}
        <div class="vault-box" style="background:#f4fbf8;border-color:#93d1bd">
          <p style="color:#1e5850">💾 <b>${esc(isMs() ? 'Sandaran Simpanan (Dual-Copy Vault)' : 'Save Vault Backup')}</b><br>
          ${esc(isMs() ? 'Kemajuan anak disimpan serentak dalam localStorage & IndexedDB (100% luar talian, tanpa akaun). Muat turun fail JSON jika ingin pindah ke telefon/iPad lain.' : 'Progress is mirrored offline in localStorage & IndexedDB with zero cloud accounts. Export JSON to transfer to another device.')}</p>
          <div class="vault-row">
            <button class="pw-btn gold" id="vaultExport" type="button">⬇️ ${esc(isMs() ? 'Eksport Simpanan (.json)' : 'Export Save (.json)')}</button>
            <label class="pw-btn" style="cursor:pointer">⬆️ ${esc(isMs() ? 'Import Simpanan (.json)' : 'Import Save (.json)')}<input type="file" id="vaultImport" accept=".json,application/json" hidden></label>
          </div>
          <div class="lic-msg" id="vaultMsg"></div>
        </div>
        <div class="ios-tip">
          📱 <b>${esc(isMs() ? 'Tip iPhone / iPad (iOS Safari):' : 'iPhone / iPad Tip (iOS Safari):')}</b>
          ${esc(isMs() ? 'Tekan ikon Kongsi (Share) → "Tambah ke Skrin Utama" (Add to Home Screen) supaya permainan berjalan skrin penuh, audio lancar, dan simpanan kekal melebihi 7 hari.' : 'Tap Share → "Add to Home Screen" for full-screen play, uninterrupted audio, and permanent offline saves.')}
        </div>
      `);
      modal.querySelector('#prClose').onclick = closeModal;
      const actBtn = modal.querySelector('#pLicAct');
      if (actBtn) {
        actBtn.onclick = () => {
          const r = HS.activateLicence(modal.querySelector('#pLicIn').value);
          const msg = modal.querySelector('#pLicMsg');
          if (r && r.ok) {
            SFX.win(); msg.className = 'lic-msg good';
            msg.textContent = isMs() ? '✅ Lesen berjaya diaktifkan! Semua peta Fasa 1 dibuka.' : '✅ Licence activated! Phase 1 maps unlocked.';
            setTimeout(() => { closeModal(); rerenderActive(); }, 900);
          } else {
            SFX.bad(); msg.className = 'lic-msg bad';
            msg.textContent = isMs() ? 'Kod lesen tidak sah atau untuk permainan lain. Sila semak semula.' : 'Invalid licence key or for another game. Please check again.';
          }
        };
      }
      modal.querySelector('#vaultExport').onclick = () => {
        try {
          const blob = new Blob([JSON.stringify({ app: 'hikayat-sungai-ilmu', exportedAt: new Date().toISOString(), data: st }, null, 2)], { type: 'application/json' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hikayat-sungai-ilmu-simpanan.json'; a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
          SFX.pick();
        } catch {}
      };
      modal.querySelector('#vaultImport').onchange = async ev => {
        const file = ev.target.files && ev.target.files[0]; if (!file) return;
        const msg = modal.querySelector('#vaultMsg');
        try {
          const parsed = JSON.parse(await file.text());
          const data = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
          if (!data || typeof data !== 'object' || (!('xp' in data) && !('f' in data) && !('dunia' in data))) throw new Error('bad');
          st = Object.assign({ xp: 0, stars: 0, f: {}, raft: [], gone: [], chests: [], arcade: {}, items: [] }, data);
          D = st.dunia = Object.assign({ at: null, from: null, visited: [], mutiara: [], f: {}, gone: [], pos: {}, timerMode: 'santai', mastery: {} }, st.dunia || {});
          HS.D = D; save(); refreshHero(); SFX.win();
          msg.className = 'lic-msg good';
          msg.textContent = isMs() ? '✅ Simpanan berjaya dipulihkan!' : '✅ Save restored successfully!';
          setTimeout(() => { closeModal(); rerenderActive(); }, 800);
        } catch {
          SFX.bad(); msg.className = 'lic-msg bad';
          msg.textContent = isMs() ? 'Fail tidak sah. Sila pilih fail sandaran .json Hikayat Sungai Ilmu.' : 'Invalid file. Please choose a valid backup .json file.';
        }
      };
    };
    if (opts.skipGate) show();
    else parentGate(show, opts.title || L('Zon Ibu Bapa · Kad Prestasi DSKP', 'Parents Zone · DSKP Mastery Card'));
  }
  HS.openParentReport = openParentReport;

  // ===================== Almari Wira (Kesinambungan Bandar 1) =====================
  function openWardrobe() {
    st.av = st.av || { g: 'b', skin: 0, shirt: 4, name: '', wear: {} };
    st.av.wear = st.av.wear || {};
    const a = st.av;
    const slotLabel = isMs() ? { head: 'Kepala', face: 'Muka', back: 'Belakang', hand: 'Tangan' } : { head: 'Head', face: 'Face', back: 'Back', hand: 'Hand' };
    const m = openModal(`
      <div class="hs-modal-head">
        <h2>👕 ${esc(isMs() ? 'Almari Wira' : 'Hero Wardrobe')}</h2>
        <button class="hs-modal-close" id="wClose" type="button">✕</button>
      </div>
      <div class="maker">
        <div class="maker-preview">
          <img src="watak/${heroKey()}.webp" alt="">
          <div style="font-weight:900;color:#1b554e;text-align:center">${esc(a.name || (isMs() ? 'Adik Saintis' : 'Little Scientist'))} <span class="worn-strip">${wornEmojis()}</span></div>
          <span class="lic-hint">${(st.items || []).length}/${AV_ITEMS.length} ${esc(isMs() ? 'item' : 'items')}</span>
          <div class="seg" style="width:100%">
            <button type="button" class="pick${a.g !== 'g' ? ' on' : ''}" data-wg="b" style="padding:5px;font-size:.85rem">👦 ${esc(isMs() ? 'Lelaki' : 'Boy')}</button>
            <button type="button" class="pick${a.g === 'g' ? ' on' : ''}" data-wg="g" style="padding:5px;font-size:.85rem">👧 ${esc(isMs() ? 'Perempuan' : 'Girl')}</button>
          </div>
        </div>
        <div class="ward">
          ${SLOTS.map(s => `<div class="ward-slot"><b>${esc(slotLabel[s])}</b><div class="ward-items">${AV_ITEMS.filter(i => i.slot === s).map(i => {
            const has = (st.items || []).includes(i.id), on = a.wear[s] === i.id;
            return `<button type="button" class="ward-item${on ? ' on' : ''}${has ? '' : ' lock'}" data-witem="${i.id}" ${has ? '' : 'disabled'} title="${esc(has ? i[lang] : tx(i.how))}"><span class="em">${has ? i.em : '🔒'}</span><span>${esc(has ? i[lang] : tx(i.how))}</span></button>`;
          }).join('')}</div></div>`).join('')}
        </div>
      </div>
    `);
    m.querySelector('#wClose').onclick = closeModal;
    m.querySelectorAll('[data-wg]').forEach(b => b.onclick = () => { a.g = b.dataset.wg; save(); refreshHero(); SFX.talk(); openWardrobe(); hud(); });
    m.querySelectorAll('[data-witem]').forEach(b => b.onclick = () => {
      const it = AVI[b.dataset.witem];
      a.wear[it.slot] = a.wear[it.slot] === it.id ? null : it.id;
      save(); refreshHero(); SFX.pick(); openWardrobe(); hud();
    });
  }
  HS.openWardrobe = openWardrobe;

  // ===================== DOM SPA Shell =====================
  let domReady = false, activeView = null;
  const VIEWS = {};
  HS.daftar = (id, def) => { VIEWS[id] = def; };

  function buildShell() {
    if (domReady) return;
    domReady = true;
    document.body.insertAdjacentHTML('afterbegin', `
<div id="petaView" class="spa-view" hidden></div>
<div id="gameView" class="spa-view wrap" hidden>
  <div class="hud">
    <span class="title"><span class="brand-emoji" id="hsBrand">🦌</span><span>Hikayat <strong>Sungai Ilmu</strong><small id="hsPlace">SCIENCE ADVENTURE</small></span></span>
    <span class="chip" id="hearts"></span>
    <span class="chip"><span id="lvl"></span><span class="xpbar"><i id="xp"></i></span></span>
    <span class="chip" id="stars"></span>
    <span class="chip mut-chip" id="mut"></span>
    <button class="icon-btn arcade-head" id="petaBtn" type="button">🗺️ <span id="petaLabel">Peta Wilayah</span></button>
    <button class="icon-btn" id="wardBtn" type="button">👕 <span id="wardLabel">Almari</span><span class="worn-strip" id="wornHud"></span></button>
    <button class="icon-btn parent-head" id="parentBtn" type="button">📊 <span id="parentLabel">DSKP</span></button>
    <button class="icon-btn" id="mute" type="button" aria-label="Sound">🔊</button>
    <button class="icon-btn" id="lang" type="button">EN</button>
  </div>
  <div class="quest" id="quest"></div>
  <div class="stage" id="stage">
    <canvas id="world" aria-label="Game world"></canvas>
    <div class="touch-tip" id="touchTip" aria-live="off">👆 Ketuk atau leret pada peta</div>
    <div class="swipe-ring" id="swipeRing" hidden aria-hidden="true"><span class="swipe-thumb" id="swipeThumb">➜</span></div>
    <button class="touch-action" id="touchAction" type="button" hidden>🗣️ Berbual</button>
    <div class="overlay" id="ov" hidden></div>
  </div>
  <div class="below" id="below" hidden></div>
  <div class="controls touch-controls" id="controls">
    <div class="touch-guide-heading"><span class="touch-guide-icon">👆</span><div><strong id="touchGuideTitle"></strong><p id="touchGuideText"></p></div></div>
    <div class="touch-guide-chips"><span id="touchGuideTap"></span><span id="touchGuideSwipe"></span><span id="touchGuideAct"></span></div>
    <p class="keyboard-guide" id="keyboardGuide"></p>
  </div>
</div>
<div class="muat" id="muat" hidden><div class="muat-card"><div class="muat-art" id="muatArt">🗺️</div><div class="muat-eyebrow" id="muatEye"></div><h2 id="muatName"></h2><p class="muat-sub" id="muatSub"></p>
  <div class="muat-bar"><i id="muatBar"></i></div><p class="muat-tip" id="muatTip"></p><div class="muat-go" id="muatGo"></div></div></div>`);

    cv = $('world'); ctx = cv.getContext('2d');
    bindPointer();
    new ResizeObserver(fit).observe(cv);
    $('mute').onclick = () => {
      muted = !muted;
      try { sessionStorage.setItem('hs-mute', muted ? '1' : '0'); } catch {}
      if (muted) VOICE.stop();
      MUSIC.setMuted(muted);
      hud();
    };
    $('lang').onclick = () => toggleLang();
    $('petaBtn').onclick = () => { if (mode !== 'leaving') { if (HS._abortBattle) HS._abortBattle(); goto('peta'); } };
    $('wardBtn').onclick = () => { if (mode === 'world' || mode === 'load') openWardrobe(); };
    $('parentBtn').onclick = () => { if (mode !== 'leaving') openParentReport(); };
    $('touchAction').onclick = actBtn;
    requestAnimationFrame(frame);
    setInterval(() => {
      if (!musicOn || mode === 'leaving' || activeView === 'peta' || !cfg) return;
      MUSIC.play(musicBattle ? 'battle' : (cfg.muzikDi ? cfg.muzikDi(P.x, P.y) : cfg.muzik || 'field'));
    }, 450);
  }

  function toggleLang() {
    lang = isMs() ? 'en' : 'ms';
    try { sessionStorage.setItem('hs-lang', lang); localStorage.setItem('hs-lang', lang); } catch {}
    VOICE.stop();
    rerenderActive();
  }
  HS.toggleLang = toggleLang;
  HS.setMuted = m => {
    muted = !!m;
    try { sessionStorage.setItem('hs-mute', muted ? '1' : '0'); } catch {}
    if (muted) VOICE.stop();
    MUSIC.setMuted(muted);
    hud();
  };
  HS.isMuted = () => muted;

  function rerenderActive() {
    if (activeView === 'peta' && VIEWS.peta && VIEWS.peta.render) VIEWS.peta.render($('petaView'));
    else hud();
  }

  // ===================== Keadaan Peta =====================
  const TS = 16; let COLS = 0, ROWS = 0, VW = 12, VH = 9;
  let cfg = null, map = [], ENT = [], POOLS = {}, FOES = {};
  const P = { x: 0, y: 0, px: 0, py: 0, from: null, t: 0, moving: false, face: 1, dir: 'down', stepCount: 0, lastMoveAt: 0 };
  let mode = 'load', held = null, path = [], afterPath = null, now = 0, shakeT = 0, invulnUntil = 0;
  const particles = [];
  const tileAt = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS) ? 'T' : map[y][x];
  const alive = e => !!(cfg && !(e.hidden && e.hidden()) && !D.gone.includes(cfg.id + ':' + e.id));
  const entAt = (x, y) => ENT.find(e => alive(e) && e.x === x && e.y === y);
  const SOLID = new Set(['T', 'P', '~', 'H', 'R', 'r', 'k', 'F', 'W']);
  const solidTile = c => SOLID.has(c);
  function passable(x, y) { if (solidTile(tileAt(x, y))) return false; const e = entAt(x, y); return !(e && e.solid); }
  HS.tileAt = tileAt; HS.setTile = (x, y, c) => { if (map[y]) map[y][x] = c; };
  HS.ent = id => ENT.find(e => e.id === id);
  HS.P = P;
  HS.buang = id => { if (!cfg) return; const k = cfg.id + ':' + id; if (!D.gone.includes(k)) D.gone.push(k); save(); };
  HS.ada = id => { const e = HS.ent(id); return !!e && alive(e); };
  HS.f = (k, v) => { if (!cfg) return undefined; const key = cfg.id + ':' + k; if (v === undefined) return D.f[key]; D.f[key] = v; save(); hud(); return v; };
  HS.fOf = (mapId, k) => D.f[mapId + ':' + k];

  // ===================== Input =====================
  const DIR_VEC = { down: [0, 1], up: [0, -1], right: [1, 0], left: [-1, 0] };
  function setDir(dx, dy) {
    if (dx) { P.face = dx > 0 ? 1 : -1; P.dir = dx > 0 ? 'right' : 'left'; }
    else if (dy) { P.dir = dy > 0 ? 'down' : 'up'; }
  }
  function dustColor(t) {
    if (t === '=') return 'rgba(232,205,152,.82)';
    if (t === 'a') return 'rgba(220,214,200,.72)';
    if (t === 'c' || t === 'O') return 'rgba(155,140,122,.75)';
    if (t === 'm') return 'rgba(148,162,92,.82)';
    return 'rgba(218,244,185,.78)';
  }
  function emitStepDust() {
    if (reduce) return;
    const [dx, dy] = DIR_VEC[P.dir] || [0, 1];
    const col = dustColor(tileAt(P.x, P.y));
    for (let i = 0; i < 2; i++) {
      particles.push({
        x: P.x * TS + 8 - dx * 3 + (Math.random() - .5) * 4,
        y: P.y * TS + 14.5 - dy * 2,
        vx: -dx * (.25 + Math.random() * .2) + (Math.random() - .5) * .25,
        vy: -dy * .15 - .12 - Math.random() * .12,
        life: 16 + Math.floor(Math.random() * 6),
        c: col, r: 1.4 + Math.random() * .7,
      });
    }
  }
  function tryMove(dx, dy) {
    setDir(dx, dy);
    const nx = P.x + dx, ny = P.y + dy;
    if (cfg && cfg.tolak) {
      const r = cfg.tolak(nx, ny, dx, dy);
      if (r === true) { P.from = [P.x, P.y]; P.x = nx; P.y = ny; P.t = 0; P.moving = true; P.stepCount++; P.lastMoveAt = now; return true; }
      if (r === false) return false;
    }
    if (!passable(nx, ny)) { const e = entAt(nx, ny); if (e && !path.length) interact(e); return false; }
    P.from = [P.x, P.y]; P.x = nx; P.y = ny; P.t = 0; P.moving = true; P.stepCount++; P.lastMoveAt = now;
    return true;
  }
  function bfs(tx_, ty_) {
    const key = (x, y) => y * COLS + x, prev = new Map([[key(P.x, P.y), null]]), q = [[P.x, P.y]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === tx_ && y === ty_) { const out = []; let k = key(x, y); while (prev.get(k) !== null) { out.unshift([k % COLS, Math.floor(k / COLS)]); k = prev.get(k); } return out; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (prev.has(k) || !passable(nx, ny)) continue;
        if (cfg && cfg.elak && cfg.elak(nx, ny) && !(nx === tx_ && ny === ty_)) continue;
        const it = entAt(nx, ny); if (it && (it.kind === 'item' || it.kind === 'exit') && !(nx === tx_ && ny === ty_)) continue;
        prev.set(k, key(x, y)); q.push([nx, ny]);
      }
    }
    return null;
  }
  function walkTo(tx_, ty_) {
    const e = entAt(tx_, ty_);
    if (e && e.solid) {
      if (Math.abs(e.x - P.x) + Math.abs(e.y - P.y) === 1) return interact(e);
      let best = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = bfs(e.x + dx, e.y + dy); if (p && (!best || p.length < best.length)) best = p; }
      if (best) { path = best; afterPath = e; }
      return;
    }
    const p = bfs(tx_, ty_); if (p) { path = p; afterPath = null; }
  }
  function nearby() {
    const [dx, dy] = DIR_VEC[P.dir] || [P.face, 0];
    const cand = [[P.x + dx, P.y + dy], [P.x, P.y - 1], [P.x, P.y + 1], [P.x - 1, P.y], [P.x + 1, P.y]];
    for (const [x, y] of cand) { const e = entAt(x, y); if (e && e.solid) return e; }
    return null;
  }
  async function onEnter() {
    const e = entAt(P.x, P.y);
    P.lastMoveAt = now;
    SFX.step();
    emitStepDust();
    if (cfg) D.pos[cfg.id] = [P.x, P.y];
    if (e && (e.kind === 'item' || e.kind === 'exit')) { path = []; held = null; await interact(e); }
    if (cfg && cfg.langkah) cfg.langkah(P.x, P.y);
    refreshTouchAction();
  }
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  addEventListener('keydown', e => {
    if ($('hsModal')) return;
    if (activeView === 'peta') return;
    if (mode === 'busy' || mode === 'load') {
      if (e.key === ' ' || e.key === 'Enter') {
        const adv = document.querySelector('[data-adv]');
        if (adv) { e.preventDefault(); adv.click(); }
      }
      return;
    }
    if (mode !== 'world') return;
    if (KEYS[e.key]) { e.preventDefault(); held = KEYS[e.key]; path = []; }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); actBtn(); }
  });
  addEventListener('keyup', e => { if (KEYS[e.key] && held === KEYS[e.key]) held = null; });
  function actBtn() { if (mode !== 'world') return; const e = nearby(); if (e) interact(e); }
  const ACT = {
    ms: { npc: '🗣️ Berbual', foe: '⚡ Cabar', chest: '🎁 Buka peti', sign: '🪧 Baca', lab: '🔬 Cuba', lampu: '💡 Baiki lampu', block: '👆 Periksa' },
    en: { npc: '🗣️ Talk', foe: '⚡ Challenge', chest: '🎁 Open chest', sign: '🪧 Read', lab: '🔬 Try it', lampu: '💡 Fix the lamp', block: '👆 Look' },
  };
  function refreshTouchAction() {
    const b = $('touchAction'); if (!b) return;
    if (mode !== 'world' || !$('ov').hidden || activeView === 'peta') { b.hidden = true; return; }
    const e = nearby(); if (!e) { b.hidden = true; return; }
    b.textContent = e.aksi ? tx(typeof e.aksi === 'function' ? e.aksi() : e.aksi) : (ACT[lang][e.kind] || (isMs() ? '👆 Interaksi' : '👆 Interact'));
    b.hidden = false;
  }

  let cv, ctx, scale = 1, dpr = 1; const cam = { x: 0, y: 0 };
  function bindPointer() {
    let finger = null; const ring = $('swipeRing'), thumb = $('swipeThumb');
    const clear = () => { if (finger && finger.dragging && held === finger.direction) held = null; finger = null; ring.hidden = true; };
    const cell = (cx, cy) => { const r = cv.getBoundingClientRect(); return [Math.floor(((cx - r.left) / scale + cam.x) / TS), Math.floor(((cy - r.top) / scale + cam.y) / TS)]; };
    cv.addEventListener('pointerdown', e => {
      ensureAudio();
      if (mode !== 'world' || finger || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault(); finger = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false, direction: null };
      try { cv.setPointerCapture(e.pointerId); } catch {}
    });
    cv.addEventListener('pointermove', e => {
      if (mode !== 'world' || !finger || e.pointerId !== finger.id) return;
      const dx = e.clientX - finger.x, dy = e.clientY - finger.y;
      if (!finger.dragging && Math.hypot(dx, dy) < 13) return;
      if (!finger.dragging) { finger.dragging = true; path = []; afterPath = null; }
      const d = Math.abs(dx) >= Math.abs(dy) ? [dx < 0 ? -1 : 1, 0] : [0, dy < 0 ? -1 : 1];
      finger.direction = d; held = d;
      const r = cv.getBoundingClientRect(); ring.style.left = (e.clientX - r.left) + 'px'; ring.style.top = (e.clientY - r.top) + 'px';
      const mag = Math.hypot(dx, dy) || 1, dis = Math.min(26, mag / 2), a = Math.atan2(dy, dx);
      thumb.style.transform = `translate(calc(-50% + ${dx / mag * dis}px),calc(-50% + ${dy / mag * dis}px)) rotate(${a}rad)`; ring.hidden = false;
      if (!P.moving) tryMove(d[0], d[1]);
      $('touchTip').hidden = true;
    });
    cv.addEventListener('pointerup', e => {
      if (!finger || finger.id !== e.pointerId) return;
      const wasDrag = finger.dragging; clear();
      if (!wasDrag && mode === 'world') { const [x, y] = cell(e.clientX, e.clientY); walkTo(x, y); $('touchTip').hidden = true; }
    });
    cv.addEventListener('pointercancel', e => { if (finger && finger.id === e.pointerId) clear(); });
    cv.addEventListener('lostpointercapture', e => { if (finger && finger.id === e.pointerId) clear(); });
    HS._clearTouch = clear;
  }
  function fit() {
    if (!cv || !COLS || !ROWS) return;
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const tall = r.height / r.width > .8;
    VW = Math.min(COLS, tall ? 10 : 12);
    VH = Math.min(ROWS, tall ? VW * r.height / r.width : VW * .75);
    dpr = Math.min(2, devicePixelRatio || 1);
    scale = r.width / (VW * TS);
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
  }

  // ===================== Lukis Dunia (Sifar Entiti Emoji!) =====================
  const hash = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; };
  const isW = c => c === '~' || c === 'b';
  const isRoad = c => c === '=' || c === 'b' || c === 'a';
  const TH = { grass: ['#74c460', '#6abc57', '#62b250'], blade: '#4c983f', roofs: ['#8a4530', '#3f6f9a', '#6b4f8a', '#4f7f3a', '#9a6a2a'] };

  function drawStarGlint(c, x, y, r, color) {
    c.save(); c.translate(x, y); c.fillStyle = color || '#fff7b2';
    c.beginPath();
    c.moveTo(0, -r); c.quadraticCurveTo(r * .18, -r * .18, r, 0);
    c.quadraticCurveTo(r * .18, r * .18, 0, r);
    c.quadraticCurveTo(-r * .18, r * .18, -r, 0);
    c.quadraticCurveTo(-r * .18, -r * .18, 0, -r);
    c.fill(); c.restore();
  }
  function drawTreasureChest(c, X, Y, time) {
    const bob = reduce ? 0 : Math.sin(time / 420 + X) * .5;
    c.fillStyle = `rgba(255,205,86,${.22 + .16 * Math.sin(time / 280)})`;
    c.beginPath(); c.arc(X, Y + 1, 10.5, 0, 7); c.fill();
    shadow(X, Y + 6.5, 7, 2.3);
    c.save(); c.translate(X, Y + bob);
    // Wooden body + dark storybook outline
    c.fillStyle = '#2a170a'; c.fillRect(-8, -6, 16, 12.5);
    c.fillStyle = '#9c5b28'; c.fillRect(-7, -5, 14, 10.5);
    // Curved lid top highlight
    c.fillStyle = '#be7434'; c.fillRect(-7, -5, 14, 4.2);
    c.fillStyle = '#2a170a'; c.fillRect(-7, -1, 14, 1.2);
    // Gold brass straps & lock
    c.fillStyle = '#f6c343'; c.fillRect(-5, -5, 1.8, 10.5); c.fillRect(3.2, -5, 1.8, 10.5);
    c.fillStyle = '#2a170a'; c.fillRect(-2.2, -2.2, 4.4, 4.4);
    c.fillStyle = '#ffe57f'; c.fillRect(-1.4, -1.4, 2.8, 2.8);
    c.fillStyle = '#5c3410'; c.fillRect(-.5, -.4, 1, 1.4);
    c.restore();
    if (!reduce) {
      const a = .45 + .55 * Math.sin(time / 240 + X);
      c.save(); c.globalAlpha = a; drawStarGlint(c, X + 6.5, Y - 7, 3.2, '#fff5a6'); c.restore();
    }
  }
  function drawAlertBadge(c, X, topY, time) {
    const bob = reduce ? 0 : Math.sin(time / 210) * 1.4;
    const y = topY - 6 + bob;
    c.save();
    c.fillStyle = '#2a170a'; c.beginPath(); c.arc(X, y, 6.2, 0, 7); c.fill();
    c.fillStyle = '#ffcf4d'; c.beginPath(); c.arc(X, y, 5, 0, 7); c.fill();
    c.fillStyle = '#c83428'; c.fillRect(X - 1, y - 3.2, 2, 4); c.fillRect(X - 1, y + 1.8, 2, 1.6);
    c.restore();
  }
  function drawBossAura(c, X, topY, time) {
    if (reduce) return;
    const pulse = .55 + .45 * Math.sin(time / 220);
    c.save(); c.globalAlpha = pulse;
    c.strokeStyle = '#ff5a4d'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(X + 7, topY + 2); c.lineTo(X + 10, topY + 5); c.moveTo(X + 10, topY + 2); c.lineTo(X + 7, topY + 5); c.stroke();
    drawStarGlint(c, X - 8, topY + 4, 2.6, '#ff9c66');
    c.restore();
  }

  function drawTile(c, x, y, time) {
    const X = x * TS, Y = y * TS, h = hash(x, y), G = (cfg && cfg.warna) || TH;
    const grass = () => {
      const p = hash(x >> 2, y >> 2), g = G.grass || TH.grass;
      ctx.fillStyle = p > .66 ? g[0] : p > .33 ? g[1] : g[2]; ctx.fillRect(X, Y, TS, TS);
      if (h > .45) { ctx.fillStyle = G.blade || TH.blade; const bx = X + 2 + h * 9; ctx.fillRect(bx, Y + 8, 1, 3); ctx.fillRect(bx + 1, Y + 6, 1, 5); ctx.fillRect(bx + 2, Y + 8, 1, 3); }
      if (h < .1) { ctx.fillStyle = '#9fdc8c'; ctx.fillRect(X + 11, Y + 3, 2, 1); }
    };
    const water = still => {
      const nL = isW(tileAt(x - 1, y)), nR = isW(tileAt(x + 1, y)), nU = isW(tileAt(x, y - 1)), nD = isW(tileAt(x, y + 1));
      ctx.fillStyle = nL && nR ? '#1f8fc5' : '#35b2e0'; ctx.fillRect(X, Y, TS, TS);
      if (!still && !reduce) { ctx.fillStyle = 'rgba(255,255,255,.4)'; for (const o of [0, 8]) { const sy = (time / 55 + h * 16 + o) % 16; ctx.fillRect(X + 3 + ((h * 37 + o) % 9), Y + sy, 1, Math.min(4, 16 - sy)); } }
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      const w = i => reduce ? 0 : Math.sin(time / 280 + (i + X + Y) / 3) * .9;
      for (let i = 0; i < 16; i += 2) { if (!nL) ctx.fillRect(X + 1 + w(i), Y + i, 2, 2); if (!nR) ctx.fillRect(X + 13 + w(i), Y + i, 2, 2); if (!nU) ctx.fillRect(X + i, Y + 1 + w(i), 2, 2); if (!nD) ctx.fillRect(X + i, Y + 13 + w(i), 2, 2); }
    };
    switch (c) {
      case '.': case 'w': grass(); break;
      case ',': grass(); ctx.fillStyle = ['#ff7eb6', '#ffe14d', '#ffffff', '#b28dff'][(h * 4) | 0]; for (const [a, b] of [[5, 5], [10, 10]]) { ctx.fillRect(X + a - 1, Y + b, 3, 1); ctx.fillRect(X + a, Y + b - 1, 1, 3); } ctx.fillStyle = '#ffd23f'; ctx.fillRect(X + 5, Y + 5, 1, 1); ctx.fillRect(X + 10, Y + 10, 1, 1); break;
      case '=': {
        grass();
        const u = isRoad(tileAt(x, y - 1)), r = isRoad(tileAt(x + 1, y)), d = isRoad(tileAt(x, y + 1)), l = isRoad(tileAt(x - 1, y));
        const it = u ? 0 : 2, ir = r ? 0 : 2, id = d ? 0 : 2, il = l ? 0 : 2;
        ctx.fillStyle = '#b8925a'; ctx.fillRect(X + il, Y + it, TS - il - ir, TS - it - id);
        ctx.fillStyle = '#e6c890'; ctx.fillRect(X + il + (l ? 0 : 1), Y + it + (u ? 0 : 1), TS - il - ir - (l ? 0 : 1) - (r ? 0 : 1), TS - it - id - (u ? 0 : 1) - (d ? 0 : 1));
        ctx.fillStyle = '#c9a66b'; ctx.fillRect(X + 3 + h * 9, Y + 4, 2, 2); ctx.fillRect(X + 4, Y + 11, 2, 1); ctx.fillRect(X + 11, Y + 8 + h * 4, 1, 1);
        break; }
      case 'a': {
        ctx.fillStyle = '#b9b2a4'; ctx.fillRect(X, Y, TS, TS);
        ctx.fillStyle = '#d6cfbf';
        for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const off = j % 2 ? 4 : 0; ctx.fillRect(X + i * 8 + off - (off && i ? 8 : 0) + 1, Y + j * 4 + 1, 6, 2); }
        if (h > .7) { ctx.fillStyle = '#9d9585'; ctx.fillRect(X + 5, Y + 7, 2, 1); }
        break; }
      case '~': water(false); break;
      case 'b': water(true); ctx.fillStyle = '#3a2412'; ctx.fillRect(X, Y + 1, TS, 14); ctx.fillStyle = '#b5803f'; ctx.fillRect(X, Y + 2, TS, 12); ctx.fillStyle = '#8a5a2b'; for (let i = 0; i < 4; i++) ctx.fillRect(X + i * 4, Y + 2, 1, 12); break;
      case 'T': case 'P': case 'r': case 'F': case 'k': grass(); if (c !== 'F') { ctx.fillStyle = 'rgba(0,40,10,.28)'; ctx.beginPath(); ctx.ellipse(X + 9, Y + 14, 7, 3, 0, 0, 7); ctx.fill(); } break;
      case 'H': {
        grass();
        if (tileAt(x - 1, y) !== 'H' && tileAt(x, y - 1) !== 'H') {
          const roof = (G.roofs || TH.roofs)[(h * 5) | 0], wall = G.wall || '#c98a4b';
          ctx.fillStyle = 'rgba(0,30,10,.3)'; ctx.fillRect(X + 2, Y + 28, 30, 4);
          ctx.fillStyle = '#3a2412'; for (const sx of [3, 14, 25]) ctx.fillRect(X + sx, Y + 22, 3, 9);
          ctx.fillStyle = '#2a170a'; ctx.fillRect(X + 1, Y + 11, 30, 13);
          ctx.fillStyle = wall; ctx.fillRect(X + 2, Y + 12, 28, 11);
          ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 28; i += 3) ctx.fillRect(X + 2 + i, Y + 12, 1, 11);
          ctx.fillStyle = '#2a170a'; ctx.beginPath(); ctx.moveTo(X - 2, Y + 14); ctx.lineTo(X + 16, Y); ctx.lineTo(X + 34, Y + 14); ctx.fill();
          ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(X, Y + 13); ctx.lineTo(X + 16, Y + 1.5); ctx.lineTo(X + 32, Y + 13); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 1; i < 4; i++) ctx.fillRect(X + 16 - i * 4, Y + 1.5 + i * 3, i * 8, 1);
          ctx.fillStyle = '#3b2412'; ctx.fillRect(X + 13, Y + 15, 6, 8);
          const lit = !cfg.malam || !cfg.malam() ? .75 + .25 * Math.sin(time / 700 + h * 9) : .25;
          ctx.fillStyle = `rgba(255,214,120,${lit})`; ctx.fillRect(X + 5, Y + 15, 5, 4); ctx.fillRect(X + 22, Y + 15, 5, 4);
          ctx.fillStyle = '#2a170a'; ctx.fillRect(X + 7, Y + 15, 1, 4); ctx.fillRect(X + 24, Y + 15, 1, 4);
        }
        break; }
      case 'R': {
        const front = tileAt(x, y + 1) !== 'R';
        ctx.fillStyle = G.rock || '#545a66'; ctx.fillRect(X, Y, TS, TS);
        ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.arc(X + 5 + h * 6, Y + 6, 4 + h * 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(X + 2 + h * 9, Y + 9, 4, 1);
        if (h > .8 && G.ore) { ctx.fillStyle = G.ore; ctx.fillRect(X + 4 + h * 5, Y + 4, 2, 2); ctx.fillRect(X + 9, Y + 7, 1, 1); }
        if (front) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(X, Y + 9, TS, 7); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(X + 5, Y + 10, 1, 6); ctx.fillRect(X + 11, Y + 11, 1, 5); ctx.fillStyle = '#1b1d22'; ctx.fillRect(X, Y + 15, TS, 1); }
        if (tileAt(x, y - 1) !== 'R') { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(X, Y, TS, 1); }
        break; }
      case 'c': case 'O': {
        ctx.fillStyle = h > .5 ? '#4e4033' : '#4a3c2f'; ctx.fillRect(X, Y, TS, TS);
        if (h > .55) { ctx.fillStyle = '#5e4e3e'; ctx.fillRect(X + 3 + h * 6, Y + 9, 3, 2); }
        if (tileAt(x, y - 1) === 'R') { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(X, Y, TS, 4); }
        if (c === 'O') { ctx.fillStyle = '#1b1d22'; ctx.fillRect(X + 1, Y + 1, 14, 14); ctx.fillStyle = '#7a7f8a'; ctx.fillRect(X + 2, Y + 2, 12, 12); }
        break; }
      case 'm': { ctx.fillStyle = h > .5 ? '#6f7a3f' : '#68733a'; ctx.fillRect(X, Y, TS, TS); ctx.fillStyle = '#5a6331'; ctx.beginPath(); ctx.ellipse(X + 4 + h * 8, Y + 6 + h * 5, 4, 2.2, 0, 0, 7); ctx.fill(); break; }
      case 'W': {
        ctx.fillStyle = '#7d5a3c'; ctx.fillRect(X, Y, TS, TS); ctx.fillStyle = '#6a4a30'; for (let i = 0; i < 16; i += 4) ctx.fillRect(X, Y + i, TS, 1);
        if (tileAt(x, y - 1) !== 'W') { ctx.fillStyle = '#4a5560'; ctx.fillRect(X - 1, Y, TS + 2, 5); ctx.fillStyle = '#6c7a86'; ctx.fillRect(X - 1, Y, TS + 2, 2); }
        break; }
      default: grass();
    }
    if (c === 'F') {
      ctx.fillStyle = '#3a2412'; ctx.fillRect(X, Y + 7, TS, 2); ctx.fillRect(X, Y + 11, TS, 2);
      ctx.fillStyle = '#e8d2a8'; ctx.fillRect(X + 2, Y + 4, 3, 11); ctx.fillRect(X + 11, Y + 4, 3, 11); ctx.fillStyle = '#3a2412'; ctx.fillRect(X + 2, Y + 14, 3, 1); ctx.fillRect(X + 11, Y + 14, 3, 1);
    }
  }
  function drawTall(c, x, y, time) {
    const X = x * TS, Y = y * TS, h = hash(x, y);
    if (c === 'T') {
      const sw = reduce ? 0 : Math.sin(time / 900 + h * 6) * .8;
      ctx.fillStyle = '#2a170a'; ctx.fillRect(X + 6, Y + 7, 5, 9); ctx.fillStyle = '#7a4e28'; ctx.fillRect(X + 7, Y + 8, 3, 7);
      const cx = X + 8 + sw, cy = Y + 3;
      ctx.fillStyle = '#0f2e1a'; ctx.beginPath(); ctx.arc(cx, cy, 9.5, 0, 7); ctx.arc(cx - 5, cy + 3, 6.5, 0, 7); ctx.arc(cx + 5, cy + 3, 6.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#1f6b3a'; ctx.beginPath(); ctx.arc(cx, cy, 8.5, 0, 7); ctx.arc(cx - 5, cy + 3, 5.5, 0, 7); ctx.arc(cx + 5, cy + 3, 5.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#2f8a4a'; ctx.beginPath(); ctx.arc(cx - 2, cy - 2, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#56b36a'; ctx.beginPath(); ctx.arc(cx - 3, cy - 4, 2, 0, 7); ctx.fill();
    } else if (c === 'r') {
      const sw = reduce ? 0 : Math.sin(time / 600 + h * 6);
      for (let i = 0; i < 6; i++) {
        const bx = X + 1 + i * 2.6 + (hash(x + i, y) - .5) * 2, top = Y - 6 - hash(x, y + i) * 6;
        ctx.strokeStyle = '#2c4f2a'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(bx, Y + 15); ctx.quadraticCurveTo(bx + sw * 1.5, Y + 4, bx + sw * 3, top); ctx.stroke();
        ctx.strokeStyle = i % 2 ? '#7fae58' : '#9cc56a'; ctx.lineWidth = 1.4; ctx.stroke();
        if (h > .55 && i % 3 === 1) { ctx.fillStyle = '#c9a46a'; ctx.beginPath(); ctx.ellipse(bx + sw * 3, top, 1.4, 3, 0, 0, 7); ctx.fill(); }
      }
    } else if (c === 'k') {
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(X + 8, Y + 14, 8, 2.6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2b2f38'; ctx.beginPath(); ctx.ellipse(X + 6, Y + 9, 6.5, 5.6, 0, 0, 7); ctx.ellipse(X + 11.5, Y + 11, 4.6, 3.8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6b7689'; ctx.beginPath(); ctx.ellipse(X + 6, Y + 9, 5.5, 4.6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a6577'; ctx.beginPath(); ctx.ellipse(X + 11.5, Y + 11, 3.7, 2.9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8d99ad'; ctx.beginPath(); ctx.ellipse(X + 4.5, Y + 7, 2.4, 1.6, -.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#b9cbe6'; ctx.fillRect(X + 7, Y + 9, 2, 1.5); ctx.fillRect(X + 11, Y + 10.5, 1.5, 1.5); ctx.fillRect(X + 3.5, Y + 10.5, 1.2, 1.2);
      if (!reduce && ((time / 700 + h * 7) % 3) < .25) { ctx.fillStyle = '#fff'; ctx.fillRect(X + 7, Y + 8.5, 1, 1); }
    }
  }
  const SPR = new Map(), OS = 4;
  function spriteImg(em, size, white) {
    const k = em + size + (white ? 'w' : ''); let c = SPR.get(k); if (c) return c;
    const w = Math.ceil(size * 1.35) + 4, a = document.createElement('canvas'); a.width = a.height = w * OS;
    const g = a.getContext('2d'); g.scale(OS, OS); g.font = `${size}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(em, w / 2, w / 2 + size * .05);
    c = document.createElement('canvas'); c.width = c.height = w * OS; const h = c.getContext('2d'), o = 1.15 * OS;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) h.drawImage(a, dx * o, dy * o);
    h.globalCompositeOperation = 'source-in'; h.fillStyle = '#1a120b'; h.fillRect(0, 0, c.width, c.height);
    h.globalCompositeOperation = 'source-over'; h.drawImage(a, 0, 0);
    if (white) { h.globalCompositeOperation = 'source-atop'; h.fillStyle = 'rgba(255,255,255,.8)'; h.fillRect(0, 0, c.width, c.height); }
    c.w = w; SPR.set(k, c); return c;
  }
  const drawSprite = (em, x, y, size, white) => { const c = spriteImg(em, size, white); ctx.drawImage(c, x - c.w / 2, y - c.w / 2, c.w, c.w); };
  const drawEmoji = (em, x, y, size) => { ctx.fillStyle = '#000'; ctx.font = `${size}px ${EMOJI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(em, x, y); };
  const shadow = (x, y, rx_, ry) => { ctx.fillStyle = 'rgba(0,25,10,.3)'; ctx.beginPath(); ctx.ellipse(x, y, rx_, ry, 0, 0, 7); ctx.fill(); };
  HS.drawSprite = (...a) => drawSprite(...a); HS.ctx = () => ctx; HS.TS = TS;

  let last = 0;
  function frame(time) {
    const dt = Math.min(50, time - (last || time)); last = time; now = time;
    if (activeView && activeView !== 'peta' && cfg) {
      if (mode === 'world') update(dt);
      render(time);
    }
    requestAnimationFrame(frame);
  }
  function update(dt) {
    if (P.moving) { P.t += dt / (tileAt(P.x, P.y) === 'm' ? 330 : 150); if (P.t >= 1) { P.moving = false; onEnter(); } }
    if (!P.moving && mode === 'world') {
      if (path.length) {
        const [nx, ny] = path[0];
        if (tryMove(nx - P.x, ny - P.y)) path.shift(); else path = [];
        if (!path.length && afterPath && !P.moving) { const e = afterPath; afterPath = null; interact(e); }
      } else if (afterPath) { const e = afterPath; afterPath = null; interact(e); }
      else if (held) tryMove(held[0], held[1]);
    }
    const fx = P.from ? P.from[0] : P.x, fy = P.from ? P.from[1] : P.y, k = P.moving ? P.t : 1;
    P.px = (fx + (P.x - fx) * k) * TS; P.py = (fy + (P.y - fy) * k) * TS;
    if (cfg && cfg.kemas) cfg.kemas(dt, now);
  }
  function render(time) {
    if (!cv || !cv.width || !cfg) return;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    if (!P.moving && mode !== 'world') { P.px = P.x * TS; P.py = P.y * TS; }
    const VWp = VW * TS, VHp = VH * TS;
    cam.x = COLS * TS <= VWp ? (COLS * TS - VWp) / 2 : Math.max(0, Math.min(COLS * TS - VWp, P.px - VWp / 2 + TS / 2));
    cam.y = ROWS * TS <= VHp ? (ROWS * TS - VHp) / 2 : Math.max(0, Math.min(ROWS * TS - VHp, P.py - VHp / 2 + TS / 2));
    ctx.fillStyle = '#1d3b2a'; ctx.fillRect(0, 0, VWp, VHp);
    const sh = now < shakeT && !reduce ? [(Math.random() - .5) * 4, (Math.random() - .5) * 4] : [0, 0];
    ctx.save(); ctx.translate(-Math.round(cam.x) + sh[0], -Math.round(cam.y) + sh[1]);
    const x0 = Math.floor(cam.x / TS) - 1, y0 = Math.floor(cam.y / TS) - 1, x1 = x0 + VW + 2, y1 = y0 + Math.ceil(VH) + 2;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < COLS && y < ROWS) drawTile(map[y][x], x, y, time);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (tileAt(x, y) === 'H' && tileAt(x - 1, y) !== 'H' && tileAt(x, y - 1) !== 'H') drawTile('H', x, y, time);
    if (cfg.lukisBawah) cfg.lukisBawah(ctx, time);
    const list = [];
    for (const e of ENT) if (alive(e) && e.x >= x0 - 1 && e.x <= x1 + 1 && e.y >= y0 - 1 && e.y <= y1 + 2) list.push({ y: e.y + (e.kind === 'exit' ? -.5 : 0), f: () => drawEnt(e, time) });
    for (let y = y0; y <= y1 + 1; y++) for (let x = x0; x <= x1; x++) { const c = tileAt(x, y); if ((c === 'T' || c === 'P' || c === 'r' || c === 'k') && x >= 0 && y >= 0 && x < COLS && y < ROWS) list.push({ y, f: () => drawTall(c, x, y, time) }); }
    list.push({ y: P.py / TS + .01, f: () => drawPlayer(time) });
    list.sort((a, b) => a.y - b.y).forEach(d => d.f());
    const near = mode === 'world' ? nearby() : null;
    if (near) {
      const X = near.x * TS + 8, Y = near.y * TS - 12 - (near.tinggi || 0) + (reduce ? 0 : Math.sin(time / 200) * 1.2);
      ctx.fillStyle = '#ffc94a'; ctx.strokeStyle = '#1a120b'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X - 6, Y - 7, 12, 11, 3) : ctx.rect(X - 6, Y - 7, 12, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1a120b'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', X, Y - 1.5);
    }
    if (path.length) { const [tx_, ty_] = path[path.length - 1]; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1; const k = reduce ? 0 : Math.sin(time / 150); ctx.strokeRect(tx_ * TS + 2 - k, ty_ * TS + 2 - k, TS - 4 + 2 * k, TS - 4 + 2 * k); }
    if (!reduce && cfg.daun !== false && Math.random() < .04) particles.push({ x: cam.x + Math.random() * VWp, y: cam.y - 4, vx: .25 + Math.random() * .3, vy: .35, life: 220, c: Math.random() < .5 ? '#3f9a50' : '#d9a13b', r: 1.4, leaf: Math.random() * 6 });
    for (const p of particles) { p.x += p.vx + (p.leaf ? Math.sin(time / 300 + p.leaf) * .3 : 0); p.y += p.vy; if (p.g) p.vy += p.g; p.life--; ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 20)); ctx.fillStyle = p.c; if (p.leaf) ctx.fillRect(p.x, p.y, 2.5, 1.5); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); } }
    ctx.globalAlpha = 1;
    for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
    if (cfg.lukisAtas) cfg.lukisAtas(ctx, time);
    ctx.restore();
    const cx = P.px - cam.x + 8, cy = P.py - cam.y + 8;
    if (cfg.gelap && cfg.gelap(P.x, P.y)) {
      const fl = reduce ? 0 : Math.sin(time / 90) * 2, g = ctx.createRadialGradient(cx, cy, 16 + fl, cx, cy, 78 + fl);
      g.addColorStop(0, 'rgba(255,190,90,.08)'); g.addColorStop(.35, 'rgba(10,8,20,.25)'); g.addColorStop(1, 'rgba(5,5,15,.9)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VWp, VHp);
    }
    if (cfg.malam && cfg.malam()) {
      ctx.fillStyle = 'rgba(12,18,52,.55)'; ctx.fillRect(0, 0, VWp, VHp);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const glow = (wx, wy, r, a) => { const sx = wx - cam.x, sy = wy - cam.y, g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r); g.addColorStop(0, `rgba(255,214,120,${a})`); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2); };
      glow(P.px + 8, P.py + 6, 36, .24);
      (cfg.cahaya ? cfg.cahaya() : []).forEach(([wx, wy, r]) => glow(wx, wy, r || 48, .38 + (reduce ? 0 : Math.sin(time / 300 + wx) * .04)));
      ctx.restore();
    }
    const kb = cfg.kabus ? cfg.kabus() : 0;
    if (kb) {
      const r0 = kb * TS * .55, r1 = kb * TS, fl = reduce ? 0 : Math.sin(time / 700) * 3;
      const g = ctx.createRadialGradient(cx, cy, r0 + fl, cx, cy, r1 + fl);
      g.addColorStop(0, 'rgba(232,238,240,0)'); g.addColorStop(.6, 'rgba(226,233,236,.75)'); g.addColorStop(1, 'rgba(222,230,234,.97)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, VWp, VHp);
      if (!reduce) { ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 5; i++) { const fx = ((time / 40 + i * 97) % (VWp + 80)) - 40, fy = (i * 53) % VHp; ctx.beginPath(); ctx.ellipse(fx, fy, 40, 12, 0, 0, 7); ctx.fill(); } }
    }
    if (cfg.lukisSkrin) cfg.lukisSkrin(ctx, time, VWp, VHp);
    ctx.fillStyle = 'rgba(255,170,90,.04)'; ctx.fillRect(0, 0, VWp, VHp);
    const vg = ctx.createRadialGradient(VWp / 2, VHp / 2, VHp * .35, VWp / 2, VHp / 2, VWp * .72);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,15,10,.32)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VWp, VHp);
  }
  HS.cam = cam;
  function drawHeroCape(c, time, walking, dir, capeColor) {
    const sway = reduce ? 0 : Math.sin(time / (walking ? 120 : 420)) * (walking ? 2.1 : 0.7);
    const side = dir === 'left' || dir === 'right';
    c.save();
    c.fillStyle = '#2a170a';
    c.beginPath();
    if (side) {
      c.moveTo(-2, -16.5); c.lineTo(-9.5 - (walking ? 2.5 : 0), -5.5 + sway * .4); c.lineTo(-4.5, -3.5 + sway * .25); c.lineTo(1.5, -14);
    } else {
      c.moveTo(-5.5, -16.5); c.lineTo(5.5, -16.5); c.lineTo(7.5 + sway, -3.5); c.lineTo(-7.5 + sway, -3.5);
    }
    c.closePath(); c.fill();
    c.fillStyle = capeColor;
    c.beginPath();
    if (side) {
      c.moveTo(-2, -15.6); c.lineTo(-8.4 - (walking ? 2.2 : 0), -6.2 + sway * .4); c.lineTo(-4.6, -4.4 + sway * .25); c.lineTo(.8, -14);
    } else {
      c.moveTo(-4.6, -15.6); c.lineTo(4.6, -15.6); c.lineTo(6.4 + sway, -4.4); c.lineTo(-6.4 + sway, -4.4);
    }
    c.closePath(); c.fill();
    c.restore();
  }
  function drawHeroCrown(c, yTop) {
    c.save(); c.translate(0, yTop);
    c.fillStyle = '#2a170a';
    c.beginPath(); c.moveTo(-5.2, 0); c.lineTo(-5.8, -5.2); c.lineTo(-2.2, -2.5); c.lineTo(0, -6.2); c.lineTo(2.2, -2.5); c.lineTo(5.8, -5.2); c.lineTo(5.2, 0); c.closePath(); c.fill();
    c.fillStyle = '#ffd54f';
    c.beginPath(); c.moveTo(-4.4, -.7); c.lineTo(-4.8, -4.2); c.lineTo(-2.1, -1.8); c.lineTo(0, -5); c.lineTo(2.1, -1.8); c.lineTo(4.8, -4.2); c.lineTo(4.4, -.7); c.closePath(); c.fill();
    c.fillStyle = '#e53935'; c.fillRect(-.8, -2.6, 1.6, 1.6);
    c.restore();
  }
  function drawPlayer(time) {
    const walking = P.moving || (now - P.lastMoveAt < 75);
    const lift = walking && !reduce ? Math.sin(P.t * Math.PI) : 0;
    const sk = heroSheetKey();
    // Grounded contact shadow directly beneath feet
    shadow(P.px + 8, P.py + 14.5, 5.8 - lift * 0.65, 2.3 - lift * 0.25);
    if (now < invulnUntil && Math.floor(now / 90) % 2) return;

    const wear = (st.av && st.av.wear) || {};
    const capeMap = { cape: '#e5484d', royal: '#ffc94a', coat: '#ffffff' };
    const capeColor = capeMap[wear.back] || null;

    if (hswOk(sk)) {
      const im = HSW[sk];
      const cw = im.naturalWidth / 4, ch = im.naturalHeight / 3;
      const row = P.dir === 'up' ? 2 : (P.dir === 'left' || P.dir === 'right') ? 1 : 0;
      const odd = P.stepCount % 2;
      const col = (walking && !reduce) ? (P.t < 0.56 ? (odd ? 1 : 3) : (odd ? 2 : 0)) : 0;
      const flip = P.dir === 'left';
      const breathe = (!walking && !reduce) ? Math.sin(time / 620) * 0.014 : 0;
      const dh = 36, dw = dh * (cw / ch);
      const footOffset = dh * (208 / 216);

      ctx.save();
      ctx.translate(P.px + 8, P.py + 15.2 - lift * 0.6);
      ctx.scale((flip ? -1 : 1) * (1 - breathe * 0.4), 1 + breathe);
      if (capeColor && P.dir !== 'up') drawHeroCape(ctx, time, walking, P.dir, capeColor);
      ctx.drawImage(im, col * cw, row * ch, cw, ch, -dw / 2, -footOffset, dw, dh);
      if (capeColor && P.dir === 'up') drawHeroCape(ctx, time, walking, P.dir, capeColor);
      if (wear.head === 'crown') drawHeroCrown(ctx, -30.5 + (col === 1 || col === 3 ? 0.5 : 0));
      ctx.restore();
      return;
    }

    const breathe = reduce ? 0 : Math.sin(time / 350) * .02;
    ctx.save(); ctx.translate(P.px + 8, P.py + 15 - lift * 1.2); ctx.scale(-P.face * (1 - breathe * .5), 1 + breathe * .5);
    const hk = heroKey();
    if (hswOk(hk)) drawHsw(ctx, hk, 0, 1, 33, true);
    else drawSprite(st.av && st.av.g === 'g' ? '🧕' : '👦', 0, -8, 16);
    ctx.restore();
  }
  function drawEnt(e, time) {
    const X = e.x * TS + 8, Y = e.y * TS + 8, b = reduce ? 0 : Math.sin(time / 400 + e.x) * 1;
    if (e.lukis) return e.lukis(ctx, X, Y, time, { drawSprite, shadow, drawEmoji, drawStarGlint });
    if (e.kind === 'chest') {
      drawTreasureChest(ctx, X, Y, time);
      return;
    }
    if (e.kind === 'item') {
      const tw = reduce ? 0 : Math.sin(time / 300 + e.x) * 1.2;
      ctx.fillStyle = `rgba(255,240,150,${.25 + .15 * Math.sin(time / 250 + e.x)})`; ctx.beginPath(); ctx.arc(X, Y + 3, 7.5, 0, 7); ctx.fill();
      shadow(X, Y + 6.5, 5, 1.8);
      if (e.img && hswOk(e.img)) {
        drawHsw(ctx, e.img, X, Y + 7 + tw * .4, e.h || 23, e.x > P.x);
      } else {
        drawSprite(e.em, X, Y - 1 + tw, e.size || 12);
      }
      if (!reduce) { ctx.save(); ctx.globalAlpha = .55 + .45 * Math.sin(time / 200 + e.y); drawStarGlint(ctx, X + 7, Y - 10, 3, '#fff6a6'); ctx.restore(); }
      return;
    }
    if (e.kind === 'exit') {
      const pulse = reduce ? .5 : .5 + .5 * Math.sin(time / 260);
      ctx.fillStyle = `rgba(255,214,110,${.25 + .25 * pulse})`; ctx.beginPath(); ctx.ellipse(X, Y + 4, 9, 4.5, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(X, Y + 1 + (reduce ? 0 : Math.sin(time / 260) * 1.2));
      const dir = e.arah || [1, 0]; ctx.rotate(Math.atan2(dir[1], dir[0]));
      ctx.fillStyle = '#1a120b'; ctx.beginPath(); ctx.moveTo(-6, -3.5); ctx.lineTo(1, -3.5); ctx.lineTo(1, -7); ctx.lineTo(8, 0); ctx.lineTo(1, 7); ctx.lineTo(1, 3.5); ctx.lineTo(-6, 3.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.tutup && e.tutup() ? '#c9ced6' : '#ffd76f'; ctx.beginPath(); ctx.moveTo(-5, -2.3); ctx.lineTo(2.2, -2.3); ctx.lineTo(2.2, -5); ctx.lineTo(6.6, 0); ctx.lineTo(2.2, 5); ctx.lineTo(2.2, 2.3); ctx.lineTo(-5, 2.3); ctx.closePath(); ctx.fill();
      ctx.restore(); return;
    }
    if (e.kind === 'sign') {
      shadow(X, Y + 6, 5, 1.8);
      ctx.fillStyle = '#2a170a'; ctx.fillRect(X - 1.5, Y - 2, 3, 9); ctx.fillStyle = '#7a4e28'; ctx.fillRect(X - .8, Y - 2, 1.6, 9);
      ctx.fillStyle = '#2a170a'; ctx.fillRect(X - 8, Y - 10, 16, 9); ctx.fillStyle = e.warna || '#e6c890'; ctx.fillRect(X - 7, Y - 9, 14, 7);
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(X - 5, Y - 7, 10, 1); ctx.fillRect(X - 5, Y - 5, 7, 1);
      if (e.huruf) {
        ctx.fillStyle = e.warna ? '#37424d' : '#e6c890'; ctx.fillRect(X - 7, Y - 9, 14, 7);
        ctx.fillStyle = e.warna ? '#fff' : '#2a170a'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(e.huruf, X, Y - 5.4);
      }
      return;
    }
    const big = e.size || 18;
    shadow(X, Y + 6.5, e.kind === 'foe' ? 9 : 6.5, 2.5);
    if (e.kind === 'lab' || e.kind === 'lampu') { ctx.fillStyle = `rgba(150,220,255,${.25 + .2 * Math.sin(time / 300)})`; ctx.beginPath(); ctx.arc(X, Y, 11, 0, 7); ctx.fill(); }
    if (e.img && hswOk(e.img)) {
      const hh = e.h || (e.kind === 'foe' ? 38 : 31), top = Y + 7 - hh + b * .5;
      drawHsw(ctx, e.img, X, Y + 7 + (e.float ? b * 1.4 : 0), hh + (reduce ? 0 : Math.sin(time / 400 + e.x) * .5), e.x > P.x);
      if (e.kind === 'foe') drawBossAura(ctx, X, top, time);
      if (e.seru && e.seru()) drawAlertBadge(ctx, X, top, time);
      return;
    }
    drawSprite(e.em || '⭐', X, Y - 3 + b - (big - 18) / 2, big);
    if (e.kind === 'foe') drawBossAura(ctx, X, Y - 14, time);
    if (e.seru && e.seru()) drawAlertBadge(ctx, X, Y - 14, time);
  }

  // ===================== HUD =====================
  function hud() {
    if (!cfg || activeView === 'peta') return;
    $('hearts').textContent = '❤️'.repeat(hearts) + '🤍'.repeat(Math.max(0, maxH() - hearts));
    $('lvl').textContent = `${isMs() ? 'Tahap' : 'Lv'} ${level()}`;
    $('xp').style.width = ((st.xp || 0) % 100) + '%';
    $('stars').textContent = `⭐ ${st.stars || 0}`;
    $('mut').textContent = `💎 ${mutiaraOf().length}/6`; $('mut').title = isMs() ? 'Mutiara Sungai' : 'River Pearls';
    $('lang').textContent = isMs() ? 'EN' : 'BM';
    $('mute').textContent = muted ? '🔇' : '🔊';
    $('petaLabel').textContent = isMs() ? 'Peta Wilayah' : 'Region Map';
    $('wardLabel').textContent = isMs() ? 'Almari' : 'Wardrobe';
    $('wornHud').textContent = wornEmojis();
    $('parentLabel').textContent = isMs() ? 'DSKP' : 'DSKP';
    $('hsPlace').textContent = tx(cfg.nama).toUpperCase();
    $('hsBrand').textContent = cfg.ikon || '🦌';
    $('touchGuideTitle').textContent = isMs() ? 'Main dengan sentuhan!' : 'Play with your fingers!';
    $('touchGuideText').textContent = isMs() ? 'Jelajah peta tanpa butang A atau anak panah.' : 'Explore the map without an A button or D-pad.';
    $('touchGuideTap').textContent = isMs() ? '📍 Ketuk = pergi' : '📍 Tap = go';
    $('touchGuideSwipe').textContent = isMs() ? '↔️ Leret = jalan' : '↔️ Swipe = move';
    $('touchGuideAct').textContent = isMs() ? '✨ Ketuk = interaksi' : '✨ Tap = interact';
    $('keyboardGuide').textContent = isMs() ? '⌨️ PC: kekunci anak panah / WASD, Enter untuk interaksi.' : '⌨️ PC: arrow keys / WASD, Enter to interact.';
    $('touchTip').textContent = isMs() ? '👆 Ketuk atau leret pada peta' : '👆 Tap or swipe on the map';
    const q = cfg.misi ? cfg.misi() : null;
    if (q) {
      const qTxt = tx(q.teks);
      $('quest').innerHTML = `<div class="quest-heading"><span>🧭 ${esc(isMs() ? 'Misi' : 'Quest')} ${Math.min(q.n + 1, q.jumlah)}/${q.jumlah}</span><span>${esc(tx(cfg.nama))}</span></div>
        <div class="quest-text">${esc(qTxt)}</div>
        <div class="quest-foot"><button class="speak-btn" id="qSpeak" type="button">🔊 ${esc(isMs() ? 'Baca Misi' : 'Read Quest')}</button></div>
        <div class="quest-progress"><i style="width:${(q.n / q.jumlah) * 100}%"></i></div>`;
      $('qSpeak').onclick = ev => { ev.stopPropagation(); VOICE.say(q.teks, null, { btn: $('qSpeak'), force: true }); };
    }
    refreshTouchAction();
  }
  HS.hud = hud;
  function gainXP(n) { const b = level(); st.xp = (st.xp || 0) + n; save(); hud(); if (level() > b) { toast(isMs() ? `Naik ke Tahap ${level()}!` : `Level up to ${level()}!`); SFX.win(); hearts = maxH(); hud(); } }
  function toast(msg, cls = '') { const stg = $('stage'); if (!stg) return; const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = msg; stg.appendChild(d); setTimeout(() => d.remove(), 2200); }
  HS.gainXP = gainXP; HS.toast = toast;
  HS.bintang = n => { st.stars = (st.stars || 0) + n; save(); hud(); };
  HS.beriMutiara = n => { if (!D.mutiara.includes(n)) D.mutiara.push(n); save(); hud(); };
  HS.goyang = ms => { shakeT = now + (ms || 400); };
  HS.percik = (wx, wy, c, n = 18) => { if (reduce) return; for (let i = 0; i < n; i++) particles.push({ x: wx, y: wy, vx: (Math.random() - .5) * 2.4, vy: -Math.random() * 2, g: .05, life: 34, c, r: 1.6 }); };

  // ===================== Tindanan, Dialog & Ulang Suara =====================
  function openOv(cls, html, below) {
    const o = $('ov'); o.className = 'overlay ' + (cls || ''); o.style.removeProperty('--bbg'); o.innerHTML = html; o.hidden = false; mode = 'busy';
    if (HS._clearTouch) HS._clearTouch(); held = null; path = []; $('touchAction').hidden = true; setBelow(below); return o;
  }
  function setBelow(html) { const b = $('below'); if (html == null) { b.hidden = true; b.innerHTML = ''; $('controls').hidden = false; } else { b.innerHTML = html; b.hidden = false; $('controls').hidden = true; } }
  function closeOv() { VOICE.stop(); const o = $('ov'); o.hidden = true; o.innerHTML = ''; setBelow(null); mode = 'world'; hud(); }
  HS.openOv = openOv; HS.closeOv = closeOv; HS.setBelow = setBelow;

  function dialog(lines) {
    return new Promise(res => {
      let i = 0, timer = null, done = false;
      const show = () => {
        const ln = lines[i], w = WHO[ln.who] || WHO.narr, text = tx(ln.text);
        const o = openOv('', `<div class="dlg" data-adv role="button" tabindex="0"><span class="face">${w.face}</span><div class="body"><div class="dlg-head"><b>${esc(tx(w.name))}</b><button class="speak-btn" id="dlgSpeak" type="button">🔊 ${esc(isMs() ? 'Ulang Suara' : 'Replay Voice')}</button></div><p id="dl"></p></div><span class="more">▼</span></div>`);
        const el = $('dl'), spk = $('dlgSpeak');
        let k = 0; done = false; clearInterval(timer);
        VOICE.say(ln.text, ln.vid, { btn: spk });
        if (spk) spk.onclick = ev => { ev.stopPropagation(); VOICE.say(ln.text, ln.vid, { btn: spk, force: true }); };
        if (reduce) { el.textContent = text; done = true; }
        else timer = setInterval(() => { k += 2; el.textContent = text.slice(0, k); if (k % 8 === 0 && muted) SFX.talk(); if (k >= text.length) { clearInterval(timer); done = true; } }, 22);
        o.querySelector('.dlg').onclick = () => {
          if (!done) { clearInterval(timer); el.textContent = text; done = true; return; }
          VOICE.stop();
          i++; if (i < lines.length) show(); else { closeOv(); res(); }
        };
        o.querySelector('.dlg').focus();
      };
      show();
    });
  }
  HS.dialog = dialog;

  // ===================== Pertarungan Ergonomik (Mod Santai Default + Cabaran 45s) =====================
  const CABARAN_MS = 45000;
  function battle(id) {
    musicBattle = true;
    return new Promise(res0 => {
      const res = v => { musicBattle = false; VOICE.stop(); res0(v); };
      const foe = FOES[id], who = WHO[id];
      let hp = foe.hp, combo = 0, deck = shuffle(POOLS[foe.pool]), qi = 0, timerAnim = null, tmo = null, raged = false;
      hearts = maxH(); hud();
      const o = openOv('battle', '');
      for (const k of ['bg', 'hills', 'pt', 'pb', 'mote']) if (foe[k]) o.style.setProperty(k === 'bg' ? '--bbg' : '--' + k, foe[k]);
      const motes = reduce ? '' : Array.from({ length: 9 }, (_, i) => `<i class="mote" style="left:${8 + i * 10}%;top:${40 + (i * 37) % 50}%;animation-delay:${-i * 0.45}s"></i>`).join('');
      o.innerHTML = `<div class="hills"></div>${motes}<div class="ground"></div>
        <div class="ftr foe" id="foe"><div class="bar"><div class="nm"><span>${esc(tx(who.name))}</span><span id="fhp"></span></div><div class="hpw${foe.rage ? ' boss' : ''}"><i id="fbar"></i></div></div><div class="sprite" id="fs">${who.face}</div><div class="plat"></div></div>
        <div class="ftr me" id="me"><div class="sprite" id="ms">${WHO.adik.face}</div><div class="plat"></div><div class="bar"><div class="nm"><span>${esc(tx(WHO.adik.name))}</span><span id="mhp"></span></div></div></div>`;
      setBelow('');
      const bars = () => { $('fhp').textContent = `${hp}/${foe.hp}`; const w = (hp / foe.hp) * 100; $('fbar').style.width = w + '%'; $('fbar').classList.toggle('low', w <= 34); $('mhp').textContent = '❤️'.repeat(hearts) + '🤍'.repeat(Math.max(0, maxH() - hearts)); hud(); };
      const rel = el => { const r = $(el).getBoundingClientRect(), s = o.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 3 }; };
      const pop = (anchor, txt, bad) => { const { x, y } = rel(anchor); const d = document.createElement('div'); d.className = 'dmg' + (bad ? ' bad' : ''); d.textContent = txt; d.style.left = (x - 14) + 'px'; d.style.top = (y - 30) + 'px'; o.appendChild(d); setTimeout(() => d.remove(), 900); };
      const sparks = (anchor, colors) => { if (reduce) return; const { x, y } = rel(anchor); for (let i = 0; i < 14; i++) { const s = document.createElement('i'); s.className = 'spark'; s.style.background = colors[i % colors.length]; s.style.left = x + 'px'; s.style.top = y + 'px'; o.appendChild(s); const a = Math.random() * 6.28, d = 40 + Math.random() * 50; s.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 550, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.then(() => s.remove(), () => s.remove()); } };
      const banner = txt => { const d = document.createElement('div'); d.className = 'banner'; d.textContent = txt; o.appendChild(d); setTimeout(() => d.remove(), 1800); };
      const taunt = () => { const ts = foe.ejek; if (!ts || Math.random() < .5) return; const d = document.createElement('div'); d.className = 'taunt'; d.textContent = tx(ts[Math.floor(Math.random() * ts.length)]); o.appendChild(d); setTimeout(() => d.remove(), 2000); };
      const fly = async (fromEl, toEl, em, big) => { const a = rel(fromEl), b = rel(toEl); const p = document.createElement('div'); p.className = 'proj'; p.textContent = em; o.appendChild(p); if (p.animate && !reduce) await p.animate([{ transform: `translate(${a.x - 16}px,${a.y}px) scale(.6)` }, { transform: `translate(${(a.x + b.x) / 2 - 16}px,${Math.min(a.y, b.y) - 50}px) scale(1.2) rotate(180deg)` }, { transform: `translate(${b.x - 16}px,${b.y}px) scale(${big ? 2 : 1.4}) rotate(360deg)` }], { duration: 420, easing: 'ease-in' }).finished.catch(() => {}); p.remove(); };
      const fx = (elId, cls) => { const el = $(elId); el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
      const enrage = async () => { raged = true; o.classList.add('rage'); deck = shuffle(POOLS[foe.ragePool || foe.pool]); qi = 0; SFX.bad(); fx('stage', 'shake'); banner(isMs() ? (foe.rageMs || 'Mengamuk!') : (foe.rageEn || 'Enraged!')); await wait(1400); };

      const T = isMs()
        ? { turn: 'Jawab untuk menyerang!', rage: 'Mengamuk!', combo: n => `🔥 Kombo x${n}!`, hurt: 'Aduh! Kamu terkena.', softTimeout: '⏱️ Masa bonus 45s tamat — tak apa! Hati kekal selamat, pilih jawapan dengan tenang.', go: 'Teruskan ▶', retry: 'Cuba lagi', know: 'Tahukah kamu?', lose: 'Hati habis! Rehat sekejap, kemudian cuba lagi.', win: 'Menang!', heal: '+1 HP', ok: 'OK ▶', santai: '🌿 Mod Santai', cabaran: '⏱️ Cabaran 45s', replay: 'Ulang Suara' }
        : { turn: 'Answer to attack!', rage: 'Enraged!', combo: n => `🔥 Combo x${n}!`, hurt: 'Ouch! You got hit.', softTimeout: '⏱️ 45s bonus ended — no worries! Your hearts are safe, take your time and answer.', go: 'Continue ▶', retry: 'Try again', know: 'Did you know?', lose: 'Out of hearts! Take a breath, then try again.', win: 'Victory!', heal: '+1 HP', ok: 'OK ▶', santai: '🌿 Relaxed Mode', cabaran: '⏱️ 45s Challenge', replay: 'Replay Voice' };

      const stopTimer = () => { clearTimeout(tmo); tmo = null; if (timerAnim) { try { timerAnim.cancel(); } catch {} timerAnim = null; } };
      HS._abortBattle = () => { stopTimer(); VOICE.stop(); musicBattle = false; HS._abortBattle = null; };
      const startSoftTimer = () => {
        stopTimer();
        if (D.timerMode !== 'cabaran') return;
        const tm = $('tm'), note = $('tmNote');
        if (!tm) return;
        if (tm.animate) timerAnim = tm.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: CABARAN_MS, fill: 'forwards' });
        tmo = setTimeout(() => {
          // Pelan Induk Blocker 2: Jangan tolak hati apabila masa tamat — hanya reset kombo & tenangkan anak!
          combo = 0;
          const cb = $('comboTxt'); if (cb) cb.textContent = '';
          if (note) note.textContent = T.softTimeout;
        }, CABARAN_MS);
      };

      const ask = () => {
        stopTimer();
        if (qi >= deck.length) { deck = shuffle(POOLS[raged ? (foe.ragePool || foe.pool) : foe.pool]); qi = 0; }
        const q = deck[qi++], opts = q.keep ? q.o.map((x, i) => ({ x, i })) : shuffle(q.o.map((x, i) => ({ x, i })));
        const isCab = D.timerMode === 'cabaran';
        $('below').innerHTML = `
          <div class="battle-meta">
            <small>${esc(T.turn)}${raged ? ' · 🔥 ' + esc(T.rage) : ''}</small>
            <div class="row" style="gap:6px">
              <span class="combo" id="comboTxt">${combo >= 2 ? esc(T.combo(combo)) : ''}</span>
              <button class="mode-pill${isCab ? ' cabaran' : ''}" id="modeToggle" type="button" title="${esc(isMs() ? 'Tukar antara Mod Santai dan Cabaran 45s' : 'Switch between Relaxed Mode and 45s Challenge')}">${esc(isCab ? T.cabaran : T.santai)}</button>
            </div>
          </div>
          <div class="timer soft${isCab ? '' : ' santai'}" id="tmWrap"><i id="tm"></i></div>
          <p class="timer-note" id="tmNote">${esc(isCab ? (isMs() ? 'Pemasa 45s bermula selepas suara tamat · Hati tidak ditolak jika masa habis.' : '45s bonus starts after voice finishes · No heart penalty on timeout.') : (isMs() ? 'Jawab berturut-turut untuk serangan Kombo 2×!' : 'Answer in a row for a 2× Combo attack!'))}</p>
          <div class="battle-qrow">
            <p class="q">${esc(tx(q.q))}</p>
            <button class="speak-btn" id="qBtn" type="button">🔊 ${esc(T.replay)}</button>
          </div>
          <div class="opts">${opts.map(({ x }, k) => `<button class="opt" type="button" id="o${k}"><span class="em">${x[0]}</span><span>${esc(isMs() ? x[1] : x[2])}</span></button>`).join('')}</div>`;
        const qBtn = $('qBtn');
        qBtn.onclick = () => VOICE.say(q.q, q.vid, { btn: qBtn, force: true });
        $('modeToggle').onclick = () => {
          D.timerMode = D.timerMode === 'cabaran' ? 'santai' : 'cabaran';
          save();
          const nowCab = D.timerMode === 'cabaran';
          $('modeToggle').className = 'mode-pill' + (nowCab ? ' cabaran' : '');
          $('modeToggle').textContent = nowCab ? T.cabaran : T.santai;
          $('tmWrap').classList.toggle('santai', !nowCab);
          $('tmNote').textContent = nowCab
            ? (isMs() ? 'Pemasa 45s aktif · Hati tidak ditolak jika masa habis.' : '45s bonus active · No heart penalty on timeout.')
            : (isMs() ? 'Mod Santai aktif · Jawab berturut-turut untuk Kombo 2×!' : 'Relaxed Mode active · Build streaks for 2× Combo!');
          if (nowCab) startSoftTimer(); else stopTimer();
        };
        // Baca soalan dahulu; pemasa 45s (jika dipilih) hanya bermula selepas suara tamat!
        VOICE.say(q.q, q.vid, { btn: qBtn, onEnd: () => { if (D.timerMode === 'cabaran') startSoftTimer(); } });
        opts.forEach(({ i }, k) => { $('o' + k).onclick = () => choose(q, i, k, opts); });
        taunt();
      };

      const choose = async (q, i, k, opts) => {
        stopTimer();
        VOICE.stop();
        $('below').querySelectorAll('.opt').forEach(b => b.disabled = true);
        const ok = i === q.a;
        recordMastery(q.topik || foe.topik || foe.pool, ok);
        if (k >= 0) $('o' + k).classList.add(ok ? 'right' : 'wrong');
        if (ok) {
          combo++; const big = combo >= 2, dmg = combo >= 3 ? 2 : 1;
          SFX.good(); gainXP(10);
          await fly('ms', 'fs', combo >= 3 ? '💥' : foe.proj, combo >= 3);
          hp = Math.max(0, hp - dmg); SFX.hit(); fx('fs', 'hitfx'); fx('stage', 'shake'); pop('fs', '-' + dmg); sparks('fs', ['#ffc94a', '#fff', '#ff8a3d']); bars();
          if (big) toast(T.combo(combo));
          await wait(480);
          if (hp <= 0) return victory();
          if (foe.rage && !raged && hp <= foe.rage) await enrage();
          ask();
        } else {
          combo = 0; opts.forEach(({ i: j }, kk) => { if (j === q.a) $('o' + kk).classList.add('right'); });
          SFX.bad(); fx('fs', 'lunge'); await fly('fs', 'ms', foe.atk, false);
          hearts = Math.max(0, hearts - 1); SFX.hit(); fx('ms', 'hitfx'); fx('stage', 'shake'); pop('ms', '-❤️', true); sparks('ms', ['#ff5a5f', '#fff']);
          const fl = document.createElement('div'); fl.className = 'flash'; o.appendChild(fl); setTimeout(() => fl.remove(), 500);
          if (raged && hp < foe.hp) { hp++; setTimeout(() => pop('fs', T.heal), 250); }
          bars(); await wait(380);
          $('below').insertAdjacentHTML('beforeend', `<div class="why"><div class="why-row"><span><b>${esc(T.hurt)}</b> ${esc(T.know)} ${esc(tx(q.why))}</span><button class="speak-btn" id="whyBtn" type="button">🔊 ${esc(T.replay)}</button></div></div><div class="row"><button class="btn" id="cn" type="button" data-adv>${esc(hearts ? T.go : T.retry)}</button></div>`);
          const wb = $('whyBtn');
          VOICE.say(q.why, q.whyVid, { btn: wb });
          wb.onclick = () => VOICE.say(q.why, q.whyVid, { btn: wb, force: true });
          $('cn').focus();
          $('cn').onclick = () => {
            VOICE.stop();
            if (hearts > 0) return ask();
            $('below').innerHTML = `<p class="q">${esc(T.lose)}</p><div class="row"><button class="btn" id="rt" type="button" data-adv>${esc(T.retry)}</button></div>`;
            $('rt').focus(); $('rt').onclick = () => { hearts = maxH(); hp = foe.hp; combo = 0; raged = false; o.classList.remove('rage'); deck = shuffle(POOLS[foe.pool]); qi = 0; bars(); ask(); };
          };
        }
      };
      const victory = async () => {
        stopTimer(); VOICE.stop();
        SFX.win(); const fs = $('fs'); sparks('fs', ['#ffc94a', '#7df9ff', '#fff', '#ff7eb6']);
        if (fs.animate && !reduce) await fs.animate([{ transform: 'scale(1) rotate(0)', opacity: 1 }, { transform: 'scale(.2) rotate(540deg)', opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.catch(() => {}); else fs.style.opacity = 0;
        o.classList.remove('rage');
        const xp = foe.xp || 40, bt = foe.bintang || 5;
        gainXP(xp); st.stars = (st.stars || 0) + bt; hearts = maxH(); save();
        $('below').innerHTML = `<p class="q">🏆 ${esc(T.win)} +${xp} XP · +${bt} ⭐</p><div class="row"><button class="btn" id="vb" type="button" data-adv>${esc(T.ok)}</button></div>`;
        $('vb').focus(); $('vb').onclick = () => { closeOv(); res(true); };
      };
      bars(); ask();
    });
  }
  HS.battle = battle;

  function chest(e) {
    return new Promise(res => {
      const poolKey = e.pool || cfg.petiPool || Object.keys(POOLS)[0];
      const pool = POOLS[poolKey], q = pool[Math.floor(Math.random() * pool.length)];
      const opts = q.keep ? q.o.map((x, i) => ({ x, i })) : shuffle(q.o.map((x, i) => ({ x, i })));
      openOv('', `<div class="title-screen" style="background:rgba(0,0,0,.45)"><div class="art">🎁</div></div>`,
        `<div class="battle-qrow"><p class="q">🎁 ${esc(tx(q.q))}</p><button class="speak-btn" id="chSpk" type="button">🔊 ${esc(isMs() ? 'Ulang Suara' : 'Replay Voice')}</button></div>
         <div class="opts">${opts.map(({ x }, k) => `<button class="opt" type="button" id="o${k}"><span class="em">${x[0]}</span><span>${esc(isMs() ? x[1] : x[2])}</span></button>`).join('')}</div>`);
      const chSpk = $('chSpk');
      VOICE.say(q.q, q.vid, { btn: chSpk });
      chSpk.onclick = () => VOICE.say(q.q, q.vid, { btn: chSpk, force: true });
      opts.forEach(({ i }, k) => {
        $('o' + k).onclick = () => {
          VOICE.stop();
          $('below').querySelectorAll('.opt').forEach(b => b.disabled = true);
          const ok = i === q.a; $('o' + k).classList.add(ok ? 'right' : 'wrong');
          recordMastery(q.topik || poolKey, ok);
          if (ok) { SFX.win(); HS.buang(e.id); st.stars = (st.stars || 0) + 3; gainXP(15); save(); }
          else { SFX.bad(); opts.forEach(({ i: j }, kk) => { if (j === q.a) $('o' + kk).classList.add('right'); }); }
          $('below').insertAdjacentHTML('beforeend', `<div class="why"><div class="why-row"><span><b>${esc(ok ? (isMs() ? 'Peti terbuka! +3 ⭐' : 'Chest opened! +3 ⭐') : (isMs() ? 'Peti masih berkunci. Cuba lagi nanti.' : 'Still locked. Try again later.'))}</b> ${esc(tx(q.why))}</span><button class="speak-btn" id="cwSpk" type="button">🔊 ${esc(isMs() ? 'Ulang Suara' : 'Replay Voice')}</button></div></div><div class="row"><button class="btn" id="cb" type="button" data-adv>OK ▶</button></div>`);
          const cw = $('cwSpk'); VOICE.say(q.why, q.whyVid, { btn: cw });
          cw.onclick = () => VOICE.say(q.why, q.whyVid, { btn: cw, force: true });
          $('cb').focus(); $('cb').onclick = () => { closeOv(); res(ok); };
        };
      });
    });
  }

  HS.mini = ({ tajuk, sub, bina }) => new Promise(res => {
    openOv('arcade', `<div class="arcade-screen"><div class="arcade-top"><button class="back" type="button" id="miniBack">← ${esc(isMs() ? 'Kembali' : 'Back')}</button><span class="counter" id="miniCount"></span></div>
      <div class="mini-head"><h2>${esc(tx(tajuk))}</h2>${sub ? `<p class="arcade-sub">${esc(tx(sub))}</p>` : ''}</div><div class="mini-scene" id="miniScene"></div></div>`);
    $('controls').hidden = true;
    const done = ok => { closeOv(); res(!!ok); };
    $('miniBack').onclick = () => done(false);
    bina($('miniScene'), done, t => { $('miniCount').textContent = t; });
  });

  // ===================== Interaksi =====================
  let acting = false;
  async function interact(e) {
    if (acting || mode !== 'world') return; acting = true; held = null; path = [];
    const dx = e.x - P.x, dy = e.y - P.y;
    if (Math.abs(dy) > Math.abs(dx)) setDir(0, dy);
    else if (dx) setDir(dx, 0);
    try {
      if (cfg && cfg.bual) { const r = await cfg.bual(e); if (r !== false) return; }
      if (e.kind === 'sign') await dialog(typeof e.teks === 'function' ? e.teks() : e.teks);
      else if (e.kind === 'chest') { await dialog([S('peti', 'Sebuah peti harta! Jawab soalan untuk membukanya.', 'A treasure chest! Answer the question to open it.')]); await chest(e); }
      else if (e.kind === 'exit') await keluar(e);
      else if (e.teks) await dialog(typeof e.teks === 'function' ? e.teks() : e.teks);
    } finally { acting = false; hud(); }
  }
  HS.interact = interact;
  HS.bualTerus = async e => { if (cfg && cfg.bual) await cfg.bual(e); };
  async function keluar(e) {
    if (e.tutup && e.tutup()) {
      await dialog(typeof e.tutupTeks === 'function' ? e.tutupTeks() : e.tutupTeks);
      P.from = [P.x, P.y];
      const b = e.balik || [-(e.arah || [1, 0])[0], -(e.arah || [1, 0])[1]];
      if (passable(P.x + b[0], P.y + b[1])) { P.x += b[0]; P.y += b[1]; P.t = 0; P.moving = true; }
      return;
    }
    if (e.keSpa) return goto(e.keSpa, { from: cfg.id, nama: e.nama });
    pergi(e.ke, e.nama);
  }
  HS.lompat = (x, y) => { P.x = x; P.y = y; P.from = null; P.moving = false; P.px = x * TS; P.py = y * TS; path = []; held = null; if (cfg) D.pos[cfg.id] = [x, y]; save(); };

  // ===================== Tirai Sungai SPA + Router =====================
  const TIPS = [
    L('Magnet menarik besi dan keluli, tetapi tidak menarik kayu atau plastik.', 'Magnets pull iron and steel, but not wood or plastic.'),
    L('Jarum kompas ialah magnet kecil. Ia sentiasa menuding ke arah Utara.', 'A compass needle is a tiny magnet. It always points North.'),
    L('Matahari terbit di Timur dan terbenam di Barat.', 'The Sun rises in the East and sets in the West.'),
    L('Bahan yang kurang tumpat daripada air akan terapung.', 'Things less dense than water float.'),
    L('Litar elektrik mesti lengkap supaya mentol menyala.', 'A circuit must be complete for the bulb to light.'),
    L('Logam ialah konduktor. Arus elektrik boleh mengalir melaluinya.', 'Metals are conductors. Electric current can flow through them.'),
    L('Kutub sama menolak, kutub berlainan menarik.', 'Like poles push apart, unlike poles pull together.'),
    L('Tumbuhan memerlukan air, udara dan cahaya matahari untuk hidup.', 'Plants need water, air and sunlight to live.'),
  ];
  function muat(show, info) {
    const m = $('muat'); if (!m) return;
    if (!show) { m.classList.add('pergi'); setTimeout(() => { m.hidden = true; m.classList.remove('pergi'); }, reduce ? 60 : 280); return; }
    m.hidden = false; m.classList.remove('pergi');
    $('muatArt').textContent = info.ikon || '🗺️'; $('muatEye').textContent = info.eyebrow || '';
    $('muatName').textContent = info.nama || ''; $('muatSub').textContent = info.sub || '';
    $('muatTip').textContent = '💡 ' + tx(TIPS[Math.floor(Math.random() * TIPS.length)]);
    $('muatGo').innerHTML = ''; $('muatBar').style.width = '0%';
  }
  function bar(p) { const b = $('muatBar'); if (b) b.style.width = Math.round(p * 100) + '%'; }
  function pergi(ke, nama) {
    if (mode === 'leaving') return; mode = 'leaving';
    VOICE.stop();
    D.from = cfg ? cfg.id : 'peta'; save();
    if (musicOn) MUSIC.fadeOut();
    muat(true, { ikon: '🧭', eyebrow: isMs() ? 'MENUJU KE' : 'HEADING TO', nama: nama ? tx(nama) : '', sub: isMs() ? 'Sang Kancil menunjuk jalan...' : 'Sang Kancil leads the way...' });
    let p = 0; const iv = setInterval(() => { p = Math.min(1, p + .18); bar(p); }, 50);
    setTimeout(() => { clearInterval(iv); location.href = ke; }, reduce ? 120 : 420);
  }
  HS.pergi = pergi;

  async function goto(viewId, opts = {}) {
    buildShell();
    VOICE.stop();
    closeModal();
    checkLicenceState();
    refreshHero();

    const target = VIEWS[viewId] ? viewId : 'peta';
    const prevView = activeView;
    if (opts.from) D.from = opts.from;
    else if (prevView && prevView !== target) D.from = prevView;
    save();

    try {
      const nextHash = '#' + target;
      if (location.hash !== nextHash) history.replaceState(null, '', location.pathname + location.search + nextHash);
    } catch {}

    // Reset transient map state
    held = null; path = []; afterPath = null; acting = false; musicBattle = false; particles.length = 0;
    const ov = $('ov'); if (ov) { ov.hidden = true; ov.innerHTML = ''; }
    setBelow(null);

    if (target === 'peta') {
      activeView = 'peta'; cfg = null; mode = 'peta';
      if (musicOn) MUSIC.fadeOut();
      muat(false);
      $('gameView').hidden = true;
      $('petaView').hidden = false;
      document.title = `${isMs() ? 'Peta Wilayah' : 'Region Map'} · Hikayat Sungai Ilmu`;
      if (VIEWS.peta && VIEWS.peta.render) VIEWS.peta.render($('petaView'));
      window.scrollTo(0, 0);
      return;
    }

    // Load a playable map module inside SPA (zero AudioContext reset!)
    const def = typeof VIEWS[target] === 'function' ? VIEWS[target]() : VIEWS[target];
    activeView = target;
    cfg = def;
    mode = 'load';
    $('petaView').hidden = true;
    $('gameView').hidden = false;
    document.title = `${tx(def.nama)} · Hikayat Sungai Ilmu`;

    const rows = typeof def.peta === 'function' ? def.peta() : def.peta;
    ROWS = rows.length; COLS = Math.max(...rows.map(r => r.length));
    map = rows.map(r => r.padEnd(COLS, 'T').split(''));
    ENT = (def.ents || []).map(e => Object.assign({ solid: e.kind !== 'item' && e.kind !== 'exit' }, e));
    (def.ents || []).forEach(e => { if (e.img) wLoad(e.img); });
    Object.assign(WHO, def.watak || {});
    POOLS = def.soalan || {}; FOES = def.musuh || {};
    hearts = maxH();

    muat(true, { ikon: def.ikon || '🗺️', eyebrow: tx(def.jenis || L('HIKAYAT SUNGAI ILMU', 'HIKAYAT SUNGAI ILMU')), nama: tx(def.nama), sub: tx(def.sub || '') });
    hud(); fit();

    // Tunggu aset gambar siap (pantas di SPA kerana telah di-cache)
    const imgs = Object.values(HSW), t0 = performance.now();
    await new Promise(r => {
      const iv = setInterval(() => {
        const ready = imgs.filter(i => i.complete).length / Math.max(1, imgs.length);
        const tm = (performance.now() - t0) / (prevView ? 280 : 620);
        bar(Math.min(1, Math.min(ready, tm)));
        if ((ready >= 1 && tm >= 1) || performance.now() - t0 > 2200) { clearInterval(iv); bar(1); r(); }
      }, 40);
    });

    const go = $('muatGo');
    const mkBtn = (label, fn, cls = '') => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.type = 'button'; b.textContent = label; b.onclick = fn; go.appendChild(b); return b; };

    if (!full) {
      $('muatArt').textContent = '🔒';
      $('muatName').textContent = isMs() ? 'Dalam versi penuh' : 'In the full version';
      $('muatSub').textContent = isMs() ? 'Peta baharu ini dibuka dengan lesen versi penuh Hikayat Sungai Ilmu.' : 'This new map opens with the Hikayat Sungai Ilmu full version licence.';
      mkBtn(isMs() ? '🗺️ Ke Peta Wilayah' : '🗺️ Region Map', () => goto('peta'));
      mkBtn(isMs() ? '🔓 Info Ibu Bapa' : '🔓 Parents Info', () => openParentReport(), 'ghost');
      return;
    }
    if (def.perlu && !def.perlu() && !uji()) {
      const p = def.perluInfo || {};
      $('muatArt').textContent = '🧭';
      $('muatName').textContent = tx(p.tajuk || L('Belum boleh ke sini', 'Not yet'));
      $('muatSub').textContent = tx(p.teks || L('Selesaikan misi sebelum ini dahulu.', 'Finish the earlier quest first.'));
      mkBtn(tx(p.butang || L('🗺️ Peta Wilayah', '🗺️ Region Map')), () => {
        if (p.keSpa) goto(p.keSpa); else if (p.ke) location.href = p.ke; else goto('peta');
      });
      return;
    }

    const from = D.from, sp = def.spawn || {};
    let pos = (from && sp[from]) || D.pos[def.id] || sp.mula;
    if (!pos || solidTile(tileAt(pos[0], pos[1]))) pos = sp.mula;
    P.x = pos[0]; P.y = pos[1]; P.px = P.x * TS; P.py = P.y * TS; P.from = null; P.moving = false;
    if (sp.hadap) { P.face = sp.hadap; P.dir = sp.hadap < 0 ? 'left' : 'right'; } else P.dir = 'down';
    D.at = def.id; D.from = null;
    if (!D.visited.includes(def.id)) D.visited.push(def.id);
    D.pos[def.id] = [P.x, P.y];
    save();

    const enterMap = async () => {
      ensureAudio();
      musicOn = true;
      muat(false);
      mode = 'world';
      fit();
      hud();
      if (def.masuk) { await def.masuk(); hud(); }
    };

    // Jika pindah dari peta lain dalam SPA dan AudioContext sudah aktif, terus masuk lancar!
    if (prevView && musicOn) {
      await wait(160);
      await enterMap();
    } else {
      const enterBtn = mkBtn(isMs() ? '▶ Masuk' : '▶ Enter', enterMap);
      enterBtn.setAttribute('data-adv', '');
      mkBtn(isMs() ? '🗺️ Peta Wilayah' : '🗺️ Region Map', () => goto('peta'), 'ghost');
    }
  }
  HS.goto = goto;

  HS.boot = async () => {
    buildShell();
    await hydrateFromVault();
    checkLicenceState();
    refreshHero();
    const parseHash = () => (location.hash || '').replace(/^#/, '') || 'peta';
    addEventListener('hashchange', () => {
      const h = parseHash();
      if (h !== activeView) goto(h);
    });
    goto(parseHash());
  };
})();
