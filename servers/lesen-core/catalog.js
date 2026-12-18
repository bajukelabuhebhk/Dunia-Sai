export const FOUNDERS_LIMIT = 49;
export const SCHOOL_HOLIDAY_PROMO_END = '2027-01-10T23:59:59+08:00';
export const DUITNOW_RECIPIENT = 'MOHAMMAD AFIQ BIN KHAIRUDIN';
export const DUITNOW_BANK = 'Maybank (DuitNow QR)';

export const CORE_12_SLOTS = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13];
export const ALL_15_SLOTS = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15];

export const ALL_GAME_SLOTS = {
  1:  { slot: 1,  id: 'kenal-jawi',       name: 'Kenal Jawi',                  priceSen: 990,  portal: 'cilik',  codeTag: 'JAWI' },
  2:  { slot: 2,  id: 'kenal-abc',        name: 'Kenal ABC',                   priceSen: 500,  portal: 'cilik',  codeTag: 'ABC' },
  3:  { slot: 3,  id: 'wira-matematik',   name: 'Wira Matematik',              priceSen: 990,  portal: 'cilik',  codeTag: 'MATH' },
  4:  { slot: 4,  id: 'hikayat-sungai',   name: 'Hikayat Sungai Ilmu',         priceSen: 990,  portal: 'cilik',  codeTag: 'SAIN' },
  5:  { slot: 5,  id: 'wonder-island',    name: 'Wonder Island',               priceSen: 1490, portal: 'cilik',  codeTag: 'WOND' },
  6:  { slot: 6,  id: 'kembara-malaysia', name: 'Kembara Malaysia Kita',       priceSen: 1490, portal: 'cilik',  codeTag: 'KMK' },
  8:  { slot: 8,  id: 'boss-gerai',       name: 'Boss Gerai (+ Street Venture)', priceSen: 990, portal: 'cilik', codeTag: 'GERAI' },
  9:  { slot: 9,  id: 'ember-code',       name: 'Ember Code',                  priceSen: 990,  portal: 'cilik',  codeTag: 'KOD' },
  10: { slot: 10, id: 'nakhoda-jawi',     name: 'Nakhoda Jawi',                priceSen: 1490, portal: 'cilik',  codeTag: 'NAKH' },
  11: { slot: 11, id: 'robot-rumble',     name: 'Robot Rumble 2D',             priceSen: 990,  portal: 'cilik',  codeTag: 'RR2D' },
  12: { slot: 12, id: 'robot-rumble-3d',  name: 'Robot Rumble 2D + 3D',        priceSen: 1990, portal: 'cilik',  codeTag: 'RR3D', requires: 11 },
  13: { slot: 13, id: 'taman-sekata',     name: 'Bengkel Pecahan Taman Sekata', priceSen: 990, portal: 'cilik',  codeTag: 'PECH' },
  14: { slot: 14, id: 'ashes-of-the-veyr', name: 'Ashes of the Veyr (Remaja)', priceSen: 1490, portal: 'remaja', codeTag: 'VEYR' },
  15: { slot: 15, id: 'kotak-cilik',      name: 'Kotak Cilik S.A.I (11-in-1)', priceSen: 2990, portal: 'cilik',  codeTag: 'KOTAK' },
};

export function isSchoolHolidayPromo(nowMs = Date.now()) {
  return Number(nowMs) <= Date.parse(SCHOOL_HOLIDAY_PROMO_END);
}

export function normalizeSlotList(rawSlots) {
  const set = new Set();
  for (const s of rawSlots || []) {
    const n = Number(s);
    if (ALL_GAME_SLOTS[n]) {
      set.add(n);
      if (ALL_GAME_SLOTS[n].requires) set.add(ALL_GAME_SLOTS[n].requires);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function calcCustomPriceSen(rawSlots) {
  const slots = normalizeSlotList(rawSlots);
  const has = new Set(slots);
  let total = 0;
  for (const s of slots) {
    const g = ALL_GAME_SLOTS[s];
    if (!g) continue;
    if (g.requires && has.has(g.requires)) {
      const base = ALL_GAME_SLOTS[g.requires];
      total += Math.max(0, g.priceSen - (base ? base.priceSen : 0));
    } else {
      total += g.priceSen;
    }
  }
  return total;
}

export function resolveCustomPlan(rawSlots) {
  const games = normalizeSlotList(rawSlots);
  if (!games.length) return null;
  const priceSen = calcCustomPriceSen(games);
  const single = games.length === 1 ? ALL_GAME_SLOTS[games[0]] : null;
  const isRr = games.length === 2 && games[0] === 11 && games[1] === 12;
  return {
    id: single ? `single_${single.id}` : (isRr ? 'rr_combo' : 'custom_mix'),
    category: 'custom',
    codeTag: single ? single.codeTag : (isRr ? 'RR3D' : 'PILIH'),
    name: single ? `${single.name} (Versi Penuh)` : (isRr ? 'Robot Rumble 2D + 3D' : `Pilihan Tersuai (${games.length} Game)`),
    priceSen,
    worthSen: priceSen,
    games,
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: single ? single.portal : 'cilik',
  };
}

export function buildCatalog(opts = {}) {
  const foundersSold = Math.max(0, Number(opts.foundersSold || 0));
  const nowMs = typeof opts.nowMs === 'number' ? opts.nowMs : Date.now();
  const foundersRemaining = Math.max(0, FOUNDERS_LIMIT - foundersSold);
  const foundersActive = foundersRemaining > 0;
  const schoolHolidayPromo = isSchoolHolidayPromo(nowMs);

  const plans = {};

  // 1. RM10 Pass: 7 days during School Holiday Promo -> auto-reverts to 48 hours (2 days) after cutoff
  plans.pas_cuti = {
    id: 'pas_cuti',
    category: 'pass',
    codeTag: schoolHolidayPromo ? 'CUTI7' : 'PAS48',
    name: schoolHolidayPromo
      ? 'Pas Promo Cuti Sekolah 7 Hari (Semua 12 Game)'
      : 'Pas Kilat 48 Jam (Semua 12 Game)',
    shortDesc: schoolHolidayPromo
      ? 'Promo Cuti Sekolah: 7 hari penuh (seminggu!) untuk 12 game Laman Cilik · 1 peranti · Mula saat aktif (asal 48 jam selepas cuti).'
      : '48 jam (2 hari) penuh untuk 12 game Laman Cilik · 1 peranti · Mula saat kod diaktifkan.',
    badge: schoolHolidayPromo ? '🎉 Promo Cuti Sekolah · 7 Hari!' : '⚡ Cuba Pantas · 48 Jam',
    priceSen: 1000,
    worthSen: 12900,
    games: [...CORE_12_SLOTS],
    maxDevices: 1,
    durationDays: schoolHolidayPromo ? 7 : 2,
    startOnActivate: true,
    isFounders: false,
    portal: 'cilik',
  };

  // 2. Core Flagship Packs (Founders 49-slot promo vs Standard auto-switch)
  if (foundersActive) {
    plans.pakej_semua_founders = {
      id: 'pakej_semua_founders',
      category: 'bundle',
      codeTag: 'PAKEJ',
      name: 'Pakej Lengkap Semua 12 Game (Harga Pengasas)',
      shortDesc: '12 game berbayar Laman Cilik (+ bonus Street Venture + 4 percuma). Harga biasa RM80 selepas baki slot habis.',
      badge: `🔥 Pengasas · Baki ${foundersRemaining}/49 Slot`,
      priceSen: 5000,
      regularPriceSen: 8000,
      worthSen: 12900,
      games: [...CORE_12_SLOTS],
      maxDevices: 5,
      durationDays: null,
      startOnActivate: false,
      isFounders: true,
      portal: 'cilik',
    };
    plans.kombo_cilik_founders = {
      id: 'kombo_cilik_founders',
      category: 'bundle',
      codeTag: 'CILIK',
      name: 'Kombo Cilik Lengkap (12 Game + Kotak Cilik 11-in-1)',
      shortDesc: 'Semua 12 game Laman Cilik + Hab 11 permainan prasekolah Kotak Cilik S.A.I. Harga biasa RM99.',
      badge: '🌟 Jimat RM89.90 · Pengasas',
      priceSen: 6900,
      regularPriceSen: 9900,
      worthSen: 15890,
      games: [...CORE_12_SLOTS, 15],
      maxDevices: 5,
      durationDays: null,
      startOnActivate: false,
      isFounders: true,
      portal: 'cilik',
    };
    plans.kombo_keluarga_founders = {
      id: 'kombo_keluarga_founders',
      category: 'bundle',
      codeTag: 'ALL15',
      name: 'Kombo Sekeluarga Penuh (SEMUA 15 Game: 4–17 Thn)',
      shortDesc: 'Kesemua 12 game Laman Cilik + Kotak Cilik 11-in-1 + Ashes of the Veyr (Remaja). Harga biasa RM109.',
      badge: '👑 Paling Lengkap · Jimat RM94.80',
      priceSen: 7900,
      regularPriceSen: 10900,
      worthSen: 17380,
      games: [...ALL_15_SLOTS],
      maxDevices: 5,
      durationDays: null,
      startOnActivate: false,
      isFounders: true,
      portal: 'cilik',
    };
  } else {
    plans.pakej_semua_std = {
      id: 'pakej_semua_std',
      category: 'bundle',
      codeTag: 'PAKEJ',
      name: 'Pakej Lengkap Semua 12 Game',
      shortDesc: '12 game berbayar Laman Cilik (+ bonus Street Venture + 4 percuma). Sekali bayar, 5 peranti sekeluarga.',
      badge: '🏆 Paling Popular · Jimat RM49',
      priceSen: 8000,
      worthSen: 12900,
      games: [...CORE_12_SLOTS],
      maxDevices: 5,
      durationDays: null,
      startOnActivate: false,
      isFounders: false,
      portal: 'cilik',
    };
    plans.kombo_cilik_std = {
      id: 'kombo_cilik_std',
      category: 'bundle',
      codeTag: 'CILIK',
      name: 'Kombo Cilik Lengkap (12 Game + Kotak Cilik 11-in-1)',
      shortDesc: 'Semua 12 game Laman Cilik + Hab 11 permainan prasekolah Kotak Cilik S.A.I. 5 peranti sekeluarga.',
      badge: '🌟 Jimat RM59.90',
      priceSen: 9900,
      worthSen: 15890,
      games: [...CORE_12_SLOTS, 15],
      maxDevices: 5,
      durationDays: null,
      startOnActivate: false,
      isFounders: false,
      portal: 'cilik',
    };
    plans.kombo_keluarga_std = {
      id: 'kombo_keluarga_std',
      category: 'bundle',
      codeTag: 'ALL15',
      name: 'Kombo Sekeluarga Penuh (SEMUA 15 Game: 4–17 Thn)',
      shortDesc: 'Kesemua 12 game Laman Cilik + Kotak Cilik 11-in-1 + Ashes of the Veyr (Remaja). 5 peranti sekeluarga.',
      badge: '👑 Paling Lengkap · Jimat RM64.80',
      priceSen: 10900,
      worthSen: 17380,
      games: [...ALL_15_SLOTS],
      maxDevices: 5,
      durationDays: null,
      startOnActivate: false,
      isFounders: false,
      portal: 'cilik',
    };
  }

  // 3. Thematic Combos
  plans.pakej_tadika = {
    id: 'pakej_tadika',
    category: 'combo',
    codeTag: 'TADK',
    name: 'Kombo Prasekolah & Jawi Asas (3 Game)',
    shortDesc: 'Kenal Jawi, Kenal ABC & Wonder Island (4–7 tahun).',
    badge: '🧸 Jimat 33%',
    priceSen: 1990,
    worthSen: 2980,
    games: [1, 2, 5],
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: 'cilik',
  };
  plans.pakej_jawi = {
    id: 'pakej_jawi',
    category: 'combo',
    codeTag: 'JAWI2',
    name: 'Kombo Jawi Lengkap DBP (2 Game)',
    shortDesc: 'Kenal Jawi (37 huruf) + Nakhoda Jawi (14 kaedah ejaan DBP).',
    badge: '🌙 Jimat 20%',
    priceSen: 1990,
    worthSen: 2480,
    games: [1, 10],
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: 'cilik',
  };
  plans.pakej_rendah = {
    id: 'pakej_rendah',
    category: 'combo',
    codeTag: 'KSSR',
    name: 'Kombo Teras Sekolah Rendah KSSR (5 Game)',
    shortDesc: 'Wira Matematik, Taman Sekata, Hikayat Sungai, Kembara Malaysia & Boss Gerai (+Street Venture).',
    badge: '🎒 Jimat 36%',
    priceSen: 3490,
    worthSen: 5450,
    games: [3, 4, 6, 8, 13],
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: 'cilik',
  };
  plans.pakej_stem = {
    id: 'pakej_stem',
    category: 'combo',
    codeTag: 'STEM',
    name: 'Kombo STEM, Koding & Robotik 2D+3D (4 Game)',
    shortDesc: 'Ember Code, Robot Rumble 2D & 3D + Boss Gerai (+Street Venture).',
    badge: '🤖 Jimat 25%',
    priceSen: 2990,
    worthSen: 3970,
    games: [8, 9, 11, 12],
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: 'cilik',
  };

  // 4. Standalone Flagships & Combos
  plans.kotak_cilik = {
    id: 'kotak_cilik',
    category: 'standalone',
    codeTag: 'KOTAK',
    name: 'Kotak Cilik S.A.I (Hab 11 Game Prasekolah)',
    shortDesc: '1 kod membuka kesemua 11 permainan prasekolah 4–6 tahun (BM/EN + Jawi DBP). 5 peranti.',
    badge: '🎒 11 Game dalam 1',
    priceSen: 2990,
    worthSen: 2990,
    games: [15],
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: 'cilik',
  };
  plans.ashes_veyr = {
    id: 'ashes_veyr',
    category: 'standalone',
    codeTag: 'VEYR',
    name: 'Ashes of the Veyr — Edisi Penuh Remaja (12–17 Thn)',
    shortDesc: 'Kesemua 5 Bab, 15 pertempuran, 3 sinematik HD Veo, VFX RGBA & Buku Strategi. 5 peranti.',
    badge: '⚔️ Zon Remaja',
    priceSen: 1490,
    worthSen: 1490,
    games: [14],
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: 'remaja',
  };
  plans.rr_combo = {
    id: 'rr_combo',
    category: 'standalone',
    codeTag: 'RR3D',
    name: 'Robot Rumble 2D + 3D',
    shortDesc: 'Kedua-dua versi Robot Rumble 2D dan 3D (peringatan: Room 3D percuma sementara).',
    priceSen: 1990,
    worthSen: 1990,
    games: [11, 12],
    maxDevices: 5,
    durationDays: null,
    startOnActivate: false,
    isFounders: false,
    portal: 'cilik',
  };

  // 5. Single Games
  for (const g of Object.values(ALL_GAME_SLOTS)) {
    if (g.slot === 12 || g.slot === 14 || g.slot === 15) continue;
    plans[`single_${g.id}`] = {
      id: `single_${g.id}`,
      category: 'single',
      codeTag: g.codeTag,
      name: `${g.name} (Versi Penuh)`,
      shortDesc: `Lesen penuh kekal untuk ${g.name} · 5 peranti sekeluarga.`,
      priceSen: g.priceSen,
      worthSen: g.priceSen,
      games: [g.slot],
      maxDevices: 5,
      durationDays: null,
      startOnActivate: false,
      isFounders: false,
      portal: g.portal,
    };
  }

  return {
    foundersActive,
    foundersSold,
    foundersRemaining,
    foundersLimit: FOUNDERS_LIMIT,
    schoolHolidayPromo,
    schoolHolidayEndsAt: SCHOOL_HOLIDAY_PROMO_END,
    recipientName: DUITNOW_RECIPIENT,
    bankName: DUITNOW_BANK,
    plans,
  };
}

export function getPlan(planId, opts = {}) {
  const { plans } = buildCatalog(opts);
  if (plans[planId]) return plans[planId];
  // Allow looking up historical/standard plans even when founders state flips (e.g., approving an already-created order)
  const altFoundersSold = Number(opts.foundersSold || 0) >= FOUNDERS_LIMIT ? 0 : FOUNDERS_LIMIT;
  const alt = buildCatalog({ ...opts, foundersSold: altFoundersSold }).plans;
  return alt[planId] || null;
}
