/* ==========================================================================
   /shared/ds-audio-juice.js — Dunia Sai Procedural Web Audio, TTS & Quiet Mode
   Implements DS-RD-20261212-1200-04:
     - Gesture-safe AudioContext unlock + reusable 0.5s white-noise buffer
     - 6-voice polyphony cap + visibilitychange auto-suspend
     - Non-punitive sensory-safe SFX (pentatonic chimes, soft marimba nudge)
     - Optional gentle ambient pentatonic melody loop (music toggle)
     - Resilient multilingual TTS (`ms-MY`, `en-MY`) with caption toast fallback
     - 1-tap Classroom Quiet Mode ("Mod Kelas") persisted in `ds_audio_prefs_v1`
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ds_audio_prefs_v1';
  const MAX_VOICES = 6;
  const LOCALE_CHAINS = {
    // Strictly Malaysian Bahasa Melayu (never fall back to id-ID Indonesian accent)
    ms: ['ms-MY', 'ms'],
    en: ['en-MY', 'en-SG', 'en-GB', 'en-US'],
    zh: ['zh-CN', 'zh-SG', 'zh-MY', 'zh-TW'],
  };

  class DuniaSaiAudio {
    constructor() {
      this.ctx = null;
      this.noiseBuf = null;
      this.activeNodes = 0;
      this.prefs = this.loadPrefs();
      this.voices = [];
      this.lastSpeakAt = 0;
      this.musicTimer = null;
      this.musicStep = 0;
      this.captionEl = null;
      this.captionTimer = null;

      this.initVoices();
      this.syncBodyClasses();

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopMusicLoop();
          if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
          if (global.speechSynthesis && global.speechSynthesis.speaking) {
            global.speechSynthesis.cancel();
          }
        } else if (this.prefs.music && !this.prefs.classroomMode) {
          this.startMusicLoop();
        }
      });
    }

    loadPrefs() {
      const defaults = { sfx: 0.75, music: false, voice: 1.0, classroomMode: false };
      try {
        const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
        return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
      } catch (_) {
        return defaults;
      }
    }

    savePrefs() {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.prefs));
        }
      } catch (_) {}
      this.syncBodyClasses();
      global.dispatchEvent(new CustomEvent('ds:audiochange', { detail: { ...this.prefs } }));
    }

    syncBodyClasses() {
      if (document.body) {
        document.body.classList.toggle('ds-classroom-mode', Boolean(this.prefs.classroomMode));
      }
    }

    initVoices() {
      if (!global.speechSynthesis) return;
      const load = () => {
        try {
          this.voices = global.speechSynthesis.getVoices() || [];
        } catch (_) {
          this.voices = [];
        }
      };
      load();
      if ('onvoiceschanged' in global.speechSynthesis) {
        global.speechSynthesis.onvoiceschanged = load;
      }
      setTimeout(load, 800);
    }

    unlock() {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return null;
      if (!this.ctx) {
        this.ctx = new Ctx();
        const len = Math.floor(this.ctx.sampleRate * 0.5);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    canPlaySfx() {
      return !this.prefs.classroomMode && this.prefs.sfx > 0;
    }

    tone(freq, dur, { type = 'triangle', gain = 0.12, delay = 0, endFreq = null } = {}) {
      if (!this.canPlaySfx() || this.activeNodes >= MAX_VOICES) return;
      const ctx = this.unlock();
      if (!ctx) return;

      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
      }

      const peak = Math.max(0.002, gain * this.prefs.sfx);
      amp.gain.setValueAtTime(0.001, t0);
      amp.gain.linearRampToValueAtTime(peak, t0 + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

      osc.connect(amp);
      amp.connect(ctx.destination);

      this.activeNodes += 1;
      osc.onended = () => {
        this.activeNodes = Math.max(0, this.activeNodes - 1);
      };
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    noiseBurst(dur, { filterType = 'bandpass', freq = 1400, gain = 0.07, delay = 0 } = {}) {
      if (!this.canPlaySfx() || this.activeNodes >= MAX_VOICES) return;
      const ctx = this.unlock();
      if (!ctx || !this.noiseBuf) return;

      const t0 = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, t0);
      filter.Q.value = 1.2;

      const amp = ctx.createGain();
      const peak = Math.max(0.002, gain * this.prefs.sfx);
      amp.gain.setValueAtTime(peak, t0);
      amp.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

      src.connect(filter);
      filter.connect(amp);
      amp.connect(ctx.destination);

      this.activeNodes += 1;
      src.onended = () => {
        this.activeNodes = Math.max(0, this.activeNodes - 1);
      };
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    }

    // Crisp tactile button snap (ASMR click)
    playSnap() {
      const jitter = 1 + (Math.random() * 0.08 - 0.04);
      this.tone(860 * jitter, 0.048, { type: 'triangle', gain: 0.11, endFreq: 280 * jitter });
      this.noiseBurst(0.055, { filterType: 'lowpass', freq: 650, gain: 0.045 });
    }

    // Metallic coin / star sparkle
    playCoin() {
      const jitter = 1 + (Math.random() * 0.08 - 0.04);
      this.tone(1560 * jitter, 0.12, { type: 'triangle', gain: 0.11, endFreq: 2340 * jitter });
    }

    // Joyful pentatonic combo chime (C5, D5, E5, G5, A5)
    playCombo(streak = 1) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      const count = Math.min(Math.max(2, streak + 1), notes.length);
      for (let i = 0; i < count; i += 1) {
        this.tone(notes[i], 0.16, { type: 'triangle', gain: 0.13, delay: i * 0.07 });
      }
    }

    // Turbo kart boost whoosh + happy sparkle
    playBoost(streak = 1) {
      this.noiseBurst(0.18, { filterType: 'bandpass', freq: 1750, gain: 0.07 });
      this.playCombo(streak);
    }

    // Gentle non-punitive marimba nudge (never harsh buzzer)
    playGentleNudge() {
      this.tone(330, 0.12, { type: 'sine', gain: 0.09, endFreq: 294 });
      this.tone(294, 0.14, { type: 'sine', gain: 0.08, delay: 0.09, endFreq: 262 });
    }

    // Warm hint bell
    playHint() {
      this.tone(587.33, 0.14, { type: 'sine', gain: 0.1 });
      this.tone(880.0, 0.2, { type: 'sine', gain: 0.09, delay: 0.08 });
    }

    // Cheerful finish fanfare
    playWin() {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      fanfare.forEach((f, idx) => {
        this.tone(f, idx === fanfare.length - 1 ? 0.36 : 0.16, {
          type: 'triangle',
          gain: 0.13,
          delay: idx * 0.095,
        });
      });
    }

    // Playful Toy Horns & World Interactions (Stealth-Learning Kids Toys)
    playDuckHorn() {
      // Hilarious cartoon rubber duck "Kuek-kuek!"
      [0, 0.15].forEach((d) => {
        this.tone(620, 0.11, { type: 'sawtooth', gain: 0.075, delay: d, endFreq: 390 });
        this.tone(940, 0.09, { type: 'triangle', gain: 0.06, delay: d + 0.015, endFreq: 520 });
      });
    }

    playBikeBell() {
      // Bright metallic "Kring-kring!" bicycle bell
      [0, 0.14].forEach((d) => {
        this.tone(1980, 0.22, { type: 'sine', gain: 0.11, delay: d });
        this.tone(2960, 0.18, { type: 'sine', gain: 0.07, delay: d });
      });
    }

    playBusHorn() {
      // Cheerful dual-tone "Pin-pin!" toy bus horn
      [0, 0.16].forEach((d) => {
        this.tone(392, 0.12, { type: 'triangle', gain: 0.12, delay: d });
        this.tone(493.88, 0.12, { type: 'triangle', gain: 0.1, delay: d });
      });
    }

    playHorn(hornId = 'duck') {
      if (hornId === 'bell') return this.playBikeBell();
      if (hornId === 'bus') return this.playBusHorn();
      return this.playDuckHorn();
    }

    playBoing() {
      // Funny elastic spring wobble (replaces scary error buzzers!)
      this.tone(210, 0.14, { type: 'sine', gain: 0.11, endFreq: 420 });
      this.tone(420, 0.18, { type: 'sine', gain: 0.09, delay: 0.09, endFreq: 250 });
    }

    playSunGiggle() {
      // Bubbly musical giggle when tapping the smiling sun or trees
      [659.25, 783.99, 987.77, 1174.66].forEach((f, idx) => {
        this.tone(f, 0.09, { type: 'sine', gain: 0.09, delay: idx * 0.055 });
      });
    }

    // Gentle optional background pentatonic music box (Kenal Jawi style)
    startMusicLoop() {
      if (this.musicTimer || !this.prefs.music || this.prefs.classroomMode) return;
      const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 440.0];
      this.musicTimer = setInterval(() => {
        if (!this.prefs.music || this.prefs.classroomMode || document.hidden) return;
        const note = melody[this.musicStep % melody.length];
        this.musicStep += 1;
        this.tone(note, 0.28, { type: 'sine', gain: 0.032 });
      }, 620);
    }

    stopMusicLoop() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    toggleSfx() {
      this.prefs.sfx = this.prefs.sfx > 0 ? 0 : 0.75;
      this.prefs.voice = this.prefs.sfx > 0 ? 1.0 : 0;
      if (this.prefs.sfx > 0) {
        this.prefs.classroomMode = false;
        this.unlock();
        this.playSnap();
      }
      this.savePrefs();
      return this.prefs.sfx > 0;
    }

    toggleMusic() {
      this.prefs.music = !this.prefs.music;
      if (this.prefs.music) {
        this.prefs.classroomMode = false;
        if (this.prefs.sfx === 0) this.prefs.sfx = 0.75;
        this.unlock();
        this.startMusicLoop();
      } else {
        this.stopMusicLoop();
      }
      this.savePrefs();
      return this.prefs.music;
    }

    toggleClassroomMode() {
      this.prefs.classroomMode = !this.prefs.classroomMode;
      if (this.prefs.classroomMode) {
        this.stopMusicLoop();
        if (global.speechSynthesis && global.speechSynthesis.speaking) {
          global.speechSynthesis.cancel();
        }
        this.showCaption('Mod Kelas Aktif — Senyap dengan sarikata visual');
      } else {
        if (this.prefs.sfx === 0) this.prefs.sfx = 0.75;
        if (this.prefs.voice === 0) this.prefs.voice = 1.0;
        this.unlock();
        this.playSnap();
        if (this.prefs.music) this.startMusicLoop();
      }
      this.savePrefs();
      return this.prefs.classroomMode;
    }

    resolveVoice(langKey) {
      const chain = LOCALE_CHAINS[langKey] || LOCALE_CHAINS.ms;
      const pool =
        langKey === 'ms'
          ? this.voices.filter((v) => {
              const lang = (v.lang || '').toLowerCase();
              const name = (v.name || '').toLowerCase();
              return !lang.startsWith('id') && !name.includes('indonesia');
            })
          : this.voices;

      for (const tag of chain) {
        const lower = tag.toLowerCase();
        const exact = pool.find((v) => v.lang && v.lang.toLowerCase() === lower);
        if (exact) return exact;
        const prefix = pool.find((v) => v.lang && v.lang.toLowerCase().startsWith(lower));
        if (prefix) return prefix;
      }
      return null;
    }

    hasNativeVoice(langKey = 'ms') {
      return Boolean(this.resolveVoice(langKey));
    }

    showCaption(text, jawiSub = '') {
      if (!document.body) return;
      if (!this.captionEl) {
        this.captionEl = document.createElement('div');
        this.captionEl.className = 'ds-caption-toast';
        this.captionEl.setAttribute('role', 'status');
        this.captionEl.setAttribute('aria-live', 'polite');
        document.body.appendChild(this.captionEl);
      }
      this.captionEl.textContent = text;
      if (jawiSub && document.documentElement.dataset.jawi === 'on') {
        const bdi = document.createElement('bdi');
        bdi.dir = 'rtl';
        bdi.lang = 'ms-Arab';
        bdi.className = 'ds-jawi-sub';
        bdi.style.marginInlineStart = '8px';
        bdi.textContent = jawiSub;
        this.captionEl.appendChild(bdi);
      }
      this.captionEl.classList.add('is-visible');
      clearTimeout(this.captionTimer);
      this.captionTimer = setTimeout(() => {
        if (this.captionEl) this.captionEl.classList.remove('is-visible');
      }, 2800);
    }

    speak(text, langKey = 'ms', jawiSub = '') {
      const now = Date.now();
      if (now - this.lastSpeakAt < 220) return;
      this.lastSpeakAt = now;

      if (this.prefs.classroomMode || this.prefs.voice <= 0 || !global.speechSynthesis) {
        this.showCaption(text, jawiSub);
        return;
      }

      try {
        global.speechSynthesis.cancel();
        const voice = this.resolveVoice(langKey);
        // If Bahasa Melayu is requested and no genuine ms-MY voice is installed,
        // NEVER let the browser substitute an Indonesian (id-ID) or English accent;
        // display the crisp Bahasa Melayu baku caption pill instead.
        if (!voice && langKey === 'ms') {
          this.playHint();
          this.showCaption(text, jawiSub);
          return;
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.92;
        utter.pitch = 1.05;
        utter.volume = Math.min(1, this.prefs.voice);
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang;
        } else {
          utter.lang = 'en-MY';
        }
        utter.onerror = () => this.showCaption(text, jawiSub);
        global.speechSynthesis.speak(utter);
        if (!voice) this.showCaption(text, jawiSub);
      } catch (_) {
        this.showCaption(text, jawiSub);
      }
    }
  }

  global.DSAudio = new DuniaSaiAudio();
})(window);
