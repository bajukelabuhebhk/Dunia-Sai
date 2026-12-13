/*
 * Children's profiles, kept on this device only (Zero-PII, no account).
 * Stored as localStorage "ds_anak" = {
 *   names: ["Aisyah", "Adam"],
 *   active: "Aisyah",
 *   profiles: {
 *     "Aisyah": { avatar: "🦌", zone: "cilik", lastGame: "kenal-jawi", lastPlayedAt: 1797... }
 *   }
 * }.
 * 100% backward-compatible with older games reading `names` / `active` or `kj_name` / `abc_name`.
 */
(function (global) {
  const KEY = 'ds_anak';
  const LAST_KEY = 'ds_last_game';
  const MAX = 30;
  const ZONES = {
    cilik:  { id: 'cilik',  label: 'Cilik (4–6 Thn)',  short: '4–6 Thn',  icon: '🌱', desc: 'Kad gergasi, mesra sentuhan & audio prasekolah.' },
    teroka: { id: 'teroka', label: 'Teroka (7–9 Thn)', short: '7–9 Thn',  icon: '🧭', desc: 'Peta kembara, tab subjek & KSSR Tahap 1.' },
    wira:   { id: 'wira',   label: 'Wira (10–14 Thn)', short: '10–14 Thn', icon: '🚀', desc: 'Tema matang, bar penguasaan, koding & STEM.' },
    semua:  { id: 'semua',  label: 'Semua Laman Cilik', short: '4–14 Thn', icon: '⭐', desc: 'Paparkan kesemua permainan Laman Cilik.' },
  };
  const AVATARS = [
    { icon: '🦌', label: 'Kancil' },
    { icon: '🐯', label: 'Harimau' },
    { icon: '🐢', label: 'Penyu' },
    { icon: '🦜', label: 'Enggang' },
    { icon: '🐱', label: 'Kucing' },
    { icon: '🦊', label: 'Musang' },
    { icon: '🦋', label: 'Kupu-kupu' },
    { icon: '🦉', label: 'Burung Hantu' },
  ];

  const validZone = (z) => (ZONES[z] ? z : 'semua');
  const validAvatar = (a) => (AVATARS.some((x) => x.icon === a) ? a : AVATARS[0].icon);

  function read() {
    try {
      const raw = JSON.parse(global.localStorage.getItem(KEY) || '{}');
      const names = Array.isArray(raw.names) ? raw.names.filter((n) => typeof n === 'string' && n.trim()) : [];
      const active = names.includes(raw.active) ? raw.active : names[0] || '';
      const rawProfiles = raw && typeof raw.profiles === 'object' && raw.profiles ? raw.profiles : {};
      const profiles = {};
      names.forEach((n, idx) => {
        const p = rawProfiles[n] || {};
        profiles[n] = {
          avatar: p.avatar ? validAvatar(p.avatar) : AVATARS[idx % AVATARS.length].icon,
          zone: validZone(p.zone || 'semua'),
          lastGame: typeof p.lastGame === 'string' ? p.lastGame : '',
          lastPlayedAt: Number(p.lastPlayedAt) || 0,
        };
      });
      return { names, active, profiles };
    } catch (e) {
      return { names: [], active: '', profiles: {} };
    }
  }

  function write(d) {
    try { global.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ }
    syncGames(d.active);
  }

  // Certificates in Kenal Jawi (plain text) and Kenal ABC (JSON text) read their own keys
  function syncGames(name) {
    if (!name) return;
    try {
      global.localStorage.setItem('kj_name', name);
      global.localStorage.setItem('kj_student_name', name);
      global.localStorage.setItem('abc_name', JSON.stringify(name));
    } catch (e) { /* private mode */ }
  }

  const clean = (n) => String(n || '').replace(/\s+/g, ' ').trim().slice(0, MAX);

  function add(name, opts) {
    const n = clean(name);
    if (!n) return read();
    const d = read();
    const isNew = !d.names.includes(n);
    if (isNew) d.names.push(n);
    const prev = d.profiles[n] || {};
    const o = opts && typeof opts === 'object' ? opts : {};
    d.profiles[n] = {
      avatar: o.avatar ? validAvatar(o.avatar) : (prev.avatar || AVATARS[(d.names.length - 1) % AVATARS.length].icon),
      zone: o.zone ? validZone(o.zone) : (prev.zone || 'semua'),
      lastGame: prev.lastGame || '',
      lastPlayedAt: prev.lastPlayedAt || 0,
    };
    d.active = n;
    write(d);
    return d;
  }

  function updateProfile(name, opts) {
    const d = read();
    if (!d.names.includes(name) || !opts || typeof opts !== 'object') return d;
    const prev = d.profiles[name] || {};
    d.profiles[name] = {
      avatar: opts.avatar ? validAvatar(opts.avatar) : prev.avatar,
      zone: opts.zone ? validZone(opts.zone) : prev.zone,
      lastGame: typeof opts.lastGame === 'string' ? opts.lastGame : prev.lastGame,
      lastPlayedAt: opts.lastPlayedAt != null ? Number(opts.lastPlayedAt) : prev.lastPlayedAt,
    };
    write(d);
    return d;
  }

  function choose(name) {
    const d = read();
    if (d.names.includes(name)) { d.active = name; write(d); }
    return d;
  }

  function rename(from, to) {
    const n = clean(to);
    const d = read();
    const i = d.names.indexOf(from);
    if (i < 0 || !n) return d;
    const oldProf = d.profiles[from];
    if (d.names.includes(n) && n !== from) {
      d.names.splice(i, 1);
    } else {
      d.names[i] = n;
      if (oldProf) d.profiles[n] = oldProf;
    }
    if (n !== from) delete d.profiles[from];
    if (d.active === from) d.active = n;
    write(d);
    return d;
  }

  function remove(name) {
    const d = read();
    d.names = d.names.filter((x) => x !== name);
    delete d.profiles[name];
    if (d.active === name) d.active = d.names[0] || '';
    write(d);
    return d;
  }

  function getActiveProfile() {
    const d = read();
    if (!d.active) return null;
    return { name: d.active, ...d.profiles[d.active] };
  }

  function recordPlay(gameId) {
    if (!gameId) return;
    const now = Date.now();
    try {
      global.localStorage.setItem(LAST_KEY, JSON.stringify({ id: gameId, ts: now }));
    } catch (e) { /* ignore */ }
    const d = read();
    if (d.active && d.profiles[d.active]) {
      d.profiles[d.active].lastGame = gameId;
      d.profiles[d.active].lastPlayedAt = now;
      write(d);
    }
  }

  function getLastGame(name) {
    const d = read();
    const who = name || d.active;
    if (who && d.profiles[who] && d.profiles[who].lastGame) {
      return { id: d.profiles[who].lastGame, ts: d.profiles[who].lastPlayedAt || 0 };
    }
    try {
      const g = JSON.parse(global.localStorage.getItem(LAST_KEY) || 'null');
      if (g && g.id) return g;
    } catch (e) { /* ignore */ }
    return null;
  }

  // A family that typed a name in Kenal Jawi before Dunia Sai had names keeps it
  function adoptExisting() {
    const d = read();
    if (d.names.length) return d;
    let old = '';
    try { old = clean(global.localStorage.getItem('kj_name')); } catch (e) { /* none */ }
    return old ? add(old) : d;
  }

  global.DSAnak = {
    read, add, updateProfile, choose, rename, remove,
    getActiveProfile, recordPlay, getLastGame, adoptExisting,
    ZONES, AVATARS, MAX,
  };
})(typeof window !== 'undefined' ? window : globalThis);
