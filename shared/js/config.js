/*
 * Dunia Sai: one place for games, prices, WhatsApp and promos.
 * The landing page (/), the launcher (/app/) and every promo page (/promo/<nama>) read this file.
 *
 * Change a price: edit `price` below (and the game's own SHOP/SALE setting inside its index.html).
 * Add a game: copy its files to /app/<id>/, add an entry to GAMES, run `node tools/kemas-kini.mjs`.
 */
(function (global) {
  const DS = {
    brand: 'DUNIA S.A.I',
    brandExpansion: 'Santai Asah Ilmu',
    company: 'SgieldSai',
    tagline: 'Santai Asah Ilmu · Setiap Permainan, Satu Ilmu',
    storyline: 'Bermula Dengan Jawi, Terus Meneroka',
    catalogCutoffDate: '2026-12-13',
    catalogCutoffLabelMs: '13 Disember 2026',
    whatsapp: '601137865789',
    whatsappText: '011-3786 5789',
    itch: 'https://sgield.itch.io',
    portalUrl: 'https://duniasai.com',

    // `lic` mirrors each game's own licence check, so the launcher can unlock games with one paste:
    //   store: the localStorage key the game reads its licence from
    //   v1:    product number for single-game codes (KJ1-, KA1-, WM1-, HS1-, WD1-, KM1-)
    //   pk1:   the game also opens with Pakej Semua Game (PK1-)
    //   pk2:   game number inside a PK2- bundle code
    // A game with no `lic` (and price 0) is free in full: no code needed.
    GAMES: [
      {
        id: 'kenal-jawi', name: 'Kenal Jawi', path: '/app/kenal-jawi/', img: '/img/kenal-jawi.jpg',
        portal: 'cilik', zones: ['cilik'],
        subject: 'Jawi', age: '4 hingga 6 tahun', price: 9.9, pakej: true,
        desc: 'Kenal 37 huruf Jawi sambil bermain, dengan suara dan 8 permainan.',
        free: '17 huruf pertama',
        lic: { store: 'kj_licence', v1: 1, pk1: true, pk2: 1 },
      },
      {
        id: 'kenal-abc', name: 'Kenal ABC', path: '/app/kenal-abc/', img: '/img/kenal-abc.jpg',
        portal: 'cilik', zones: ['cilik'],
        subject: 'Membaca', age: '4 hingga 6 tahun', price: 5, pakej: true,
        desc: 'Huruf A hingga Z dengan bunyi dan gambar, suku kata dan eja kata.',
        free: 'Huruf A hingga Q',
        lic: { store: 'abc_licence', v1: 2, pk1: true, pk2: 2 },
      },
      {
        id: 'wira-matematik', name: 'Wira Matematik', path: '/app/wira-matematik/', img: '/img/wira-matematik.jpg?v=paid1',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Matematik', age: '5 hingga 10 tahun', price: 9.9, pakej: true,
        desc: 'RPG matematik: 14 dunia, 42 pertempuran. Tambah, tolak, darab, bahagi, wang, masa, pecahan, ukuran dan data. BM dan English.',
        free: 'Dunia 1 hingga 5',
        lic: { store: 'wm_licence', v1: 3, pk1: true, pk2: 3 },
      },
      {
        id: 'hikayat-sungai', name: 'Hikayat Sungai Ilmu', path: '/app/hikayat-sungai/', img: '/img/hikayat-sungai.jpg',
        portal: 'cilik', zones: ['teroka'],
        subject: 'Sains', age: '7 hingga 9 tahun', price: 9.9, pakej: true,
        desc: 'RPG sains bersama Sang Kancil, selari dengan Sains KSSR. BM dan English.',
        free: 'Bab 1',
        lic: { store: 'hikayat_licence', v1: 4, pk1: true, pk2: 4 },
      },
      {
        id: 'wonder-island', name: 'Wonder Island', path: '/app/wonder-island/', img: '/img/wonder-island.jpg',
        portal: 'cilik', zones: ['cilik', 'teroka'],
        subject: 'English', age: '4 hingga 7 tahun', price: 14.9, pakej: true,
        desc: 'Belajar perkataan English melalui 22 mini game.',
        free: 'Dunia Explore (6 game)',
        lic: { store: 'wi_licence', v1: 5, pk1: true, pk2: 5 },
      },
      {
        id: 'kembara-malaysia', name: 'Kembara Malaysia Kita', path: '/app/kembara-malaysia/', img: '/img/kembara-malaysia.jpg',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Geografi', age: '6 hingga 10 tahun', price: 14.9, pakej: true,
        desc: 'Jelajah 16 destinasi Malaysia: bendera, warisan dan haiwan, dengan pasport dan sijil.',
        free: '4 negeri Zon Utara dan 3 arked',
        lic: { store: 'kmk_licence', v1: 6, pk2: 6 },
      },
      {
        id: 'boss-gerai', name: 'Boss Gerai', path: '/app/boss-gerai/', img: '/img/boss-gerai.jpg',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Duit dan niaga', age: '6 hingga 12 tahun', price: 9.9, pakej: true,
        desc: 'Buka gerai di 10 pasar Malaysia: gabung bahan, masak 60 menu di dapur dan kira baki duit pembeli.',
        free: '3 lokasi Kuala Lumpur',
        lic: { store: 'boss_gerai_lesen', pk2: 8 },
      },
      {
        // 18 Nov 2026 (Afiq): Boss Gerai gaya lama (sebelum gaya Overcooked 14 Nov) kembali sebagai game sendiri.
        // Tidak dijual asing: lesen Boss Gerai (PK2 game 8) membuka kedua-duanya, jadi tiada nombor PK2 baharu.
        // Simpanan lama RAJA_GERAI_RG_CC_001_V1 dikekalkan supaya kemajuan pemain lama kembali.
        id: 'street-venture', name: 'Street Venture', path: '/app/street-venture/', img: '/img/street-venture.jpg',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Duit dan niaga', age: '6 hingga 12 tahun', price: 9.9, pakej: false, sekali: 'boss-gerai',
        desc: 'Boss Gerai versi klasik: urus gerai pasar malam di 10 lokasi, ambil pesanan dalam BM, English dan Mandarin, masak, kira baki duit dan urus stok.',
        free: '3 lokasi Kuala Lumpur',
        lic: { store: 'boss_gerai_lesen', pk2: 8 },
      },
      {
        id: 'ember-code', name: 'Ember Code', path: '/app/ember-code/', img: '/img/ember-code.jpg',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Koding', age: '7 hingga 12 tahun', price: 9.9, pakej: true,
        desc: 'Tower defence sambil belajar kod: susun arahan JIKA, ULANG dan SASAR supaya menara berfikir sendiri, kemudian lihat kodnya dalam Python. 15 peta.',
        free: 'Bab 1 (peta 1 hingga 3)',
        lic: { store: 'ember_code_lesen', pk2: 9 },
      },
      {
        id: 'nakhoda-jawi', name: 'Nakhoda Jawi', path: '/app/nakhoda-jawi/', img: '/img/nakhoda-jawi.jpg',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Jawi lanjutan', age: '7 hingga 12 tahun', price: 14.9, pakej: true,
        desc: 'Belayar 18 pulau: 14 kaedah ejaan Jawi, 3 Mini Boss dan Pulau Lanun, dengan suara nakhoda BM dan kapal sendiri.',
        free: '7 pulau pertama',
        lic: { store: 'nakhoda_jawi_lesen', pk2: 10 },
      },
      {
        id: 'robot-rumble', name: 'Robot Rumble', path: '/app/robot-rumble/', img: '/img/robot-rumble.jpg',
        portal: 'cilik', zones: ['wira'],
        subject: 'Robotik dan fizik', age: '8 hingga 14 tahun', price: 9.9, pakej: true,
        desc: 'Bina robot, tulis kod dan uji di 25 misi: tork, geseran, sensor dan tenaga, dengan suara BEEP BM.',
        free: 'Misi M1 hingga M5',
        lic: { store: 'robot_rumble_lesen', pk2: 11 },
      },
      {
        // 13 Dis 2026 (Afiq): Robot Rumble 3D kini TERMASUK dalam Pakej Lengkap RM50 (PK2 game 12).
        // Masih boleh dibeli secara gabungan 2D + 3D RM19.90. Peringatan: Room/Bilik multiplayer percuma untuk sementara sahaja.
        id: 'robot-rumble-3d', name: 'Robot Rumble 3D', path: '/app/robot-rumble-3d/', img: '/img/robot-rumble-3d.jpg',
        portal: 'cilik', zones: ['wira'],
        subject: 'Robotik dan memandu', age: '8 hingga 14 tahun', price: 19.9, pakej: true, gabung: 'robot-rumble',
        hargaLabel: '2D + 3D RM19.90',
        notice: '⚠️ Peringatan: Bilik berbilang pemain (Room) 3D Rumble hanyalah percuma untuk sementara waktu sahaja.',
        desc: 'Sambungan Robot Rumble: pandu robot sendiri merentas 5 pulau dalam dunia 3D, 18 misi, dan lumba bersama sehingga 8 kawan dalam 👥 Bilik. Peringatan: Bilik berbilang pemain (Room) 3D Rumble hanyalah percuma untuk sementara waktu sahaja.',
        free: 'Misi M26 hingga M28',
        lic: { store: 'robot_rumble_lesen', pk2: 12 },
      },
      {
        // 13 Dis 2026 (Afiq): Bengkel Pecahan Taman Sekata (Sekata Workshop) — PK2 game 13, termasuk Pakej Lengkap RM50.
        id: 'taman-sekata', name: 'Bengkel Pecahan Taman Sekata', path: '/app/taman-sekata/', img: '/img/taman-sekata.jpg',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Matematik pecahan', age: '7 hingga 12 tahun', price: 9.9, pakej: true,
        desc: 'Bengkel pecahan interaktif KSSR Tahun 1–6 berlatar Malam Raya kampung: potong kuih lapis, bina jambatan, gear tembaga, air sirap & sepanduk batik bersama Kancil-Bot dan papan PBD.',
        free: 'Bab 1 (Kuih Raya) & Kotak Pasir Bebas',
        lic: { store: 'taman_sekata_lesen', pk2: 13 },
      },
      {
        // 13 Dis 2026 (Afiq): Kotak Cilik S.A.I — Hab Prasekolah 11-dalam-1 (Umur 4–6 tahun).
        // PK2 game 15 (1 kod buka kesemua 11 permainan prasekolah), dijual berasingan RM29.90 (di luar Pakej RM50).
        id: 'kotak-cilik', name: 'Kotak Cilik S.A.I', path: '/app/kotak-cilik/', img: '/img/kotak-cilik.jpg',
        portal: 'cilik', zones: ['cilik'],
        subject: 'Prasekolah 11-dalam-1', age: '4 hingga 6 tahun', price: 29.9, pakej: false,
        hargaLabel: 'RM29.90 (Hab 11 Game · Berasingan)',
        notice: '🎒 Hab 11 permainan prasekolah (4–6 thn): BM, English, Matematik, Sains, Memori, Logik & Nilai Murni · Dijual berasingan RM29.90 (di luar Pakej RM50).',
        desc: 'Hab prasekolah 11-dalam-1 berlatar kampung Malaysia: Pecut Kata Kancil, Pulau Huruf Kapten, Boling Kira Kampung, Kebun Sains Si Oren, Tanglung Ingatan, Detektif Helang Cilik, Rali Logik Kancil, Ekspedisi Jip Bijak, Sayap Awan Ilmu, Kampung Budi Kancil & Perisai Wira Cilik. Dwibahasa BM/EN + Jawi DBP.',
        free: '3 game penuh percuma (Pecut Kata, Tanglung Ingatan, Kampung Budi)',
        lic: { store: 'kotak_cilik_lesen', pk2: 15 },
      },
      {
        // 13 Dis 2026 (Afiq): Ashes of the Veyr — Flagship RPG Taktikal & Sastera Melayu (Remaja 12–17 thn).
        // Dipaparkan di sub-laman khas /remaja/ (Sgield Studio). PK2 game 14, dijual berasingan RM14.90 (di luar Pakej Laman Cilik RM50).
        id: 'ashes-of-the-veyr', name: 'Ashes of the Veyr', path: '/app/ashes-of-the-veyr/', img: '/img/ashes-of-the-veyr.jpg',
        portal: 'remaja', zones: ['remaja'],
        subject: 'Taktik & Sastera Melayu', age: '12 hingga 17 tahun', price: 14.9, pakej: false,
        hargaLabel: 'RM14.90 (Berasingan · Zon Remaja)',
        notice: '⚔️ Edisi Flagship Remaja (12–17 thn) di /remaja/ · Dijual berasingan RM14.90 (di luar Pakej Laman Cilik RM50). Dwibahasa BM & EN.',
        desc: 'RPG taktikal berasaskan grid dengan 15 pertempuran, 3 sinematik HD Veo, VFX tempur lukisan tangan, Buku Strategi & kod rahsia, peribahasa Melayu KOMSAS serta kawalan mudah alih & desktop. Dwibahasa BM & English.',
        free: 'Prolog & Bab 1 (3 pertempuran, ~67 minit demo)',
        lic: { store: 'ashes_veyr_lesen', pk2: 14 },
      },
      {
        // Percuma sepenuhnya: tiada `lic`, jadi launcher terus anggap versi penuh dan tidak minta kod
        id: 'lembah-embun', name: 'Lembah Embun', path: '/app/lembah-embun/', img: '/img/lembah-embun.jpg?v=v12',
        portal: 'cilik', zones: ['cilik', 'teroka', 'wira'],
        subject: 'Santai dan Jawi', age: 'Semua umur', price: 0, pakej: false,
        desc: 'Ladang fantasi di kampung halaman: bertani, memancing, bela ayam dan tangkap kupu-kupu. Setiap barang yang ditemui tercatat dalam Kamus Kampung, Rumi dan Jawi.',
        free: 'Percuma sepenuhnya',
      },
      {
        // Percuma sepenuhnya (9 Nov 2026, Afiq). Lagu Eleven Music hanya dibenarkan kerana game ini percuma.
        id: 'awanara', name: 'AWANARA — The Living Isle', path: '/app/awanara/', img: '/img/awanara.jpg',
        portal: 'cilik', zones: ['cilik', 'teroka', 'wira'],
        subject: 'Santai dan rehat minda', age: 'Semua umur', price: 0, pakej: false,
        desc: 'Pulau terapung yang tenang di atas lautan awan: berkebun, bancuh teh untuk tetamu Cloudrest, alkimia ikut rentak dan Mod Zen. Tiada timer, tiada tekanan.',
        free: 'Percuma sepenuhnya',
      },
      {
        id: 'misi-selamat-ubat', name: 'Misi Selamat Ubat', path: '/app/misi-selamat-ubat/', img: '/img/misi-selamat-ubat.jpg?v=live3',
        portal: 'cilik', zones: ['wira'],
        subject: 'Kesihatan dan keselamatan ubat', age: '9 hingga 12 tahun', price: 0, pakej: false,
        desc: 'Dua peranan: simpan ubat dengan selamat di rumah, dan jadi pegawai farmasi yang mengimbas label, tarikh luput dan ubat rosak di kaunter.',
        free: 'Percuma sepenuhnya',
      },
      {
        // Percuma sepenuhnya (16 Nov 2026, Afiq). BGM CC0 Komiku, lihat app/skuad-penjaga-sungai/LESEN-MUZIK.md
        id: 'skuad-penjaga-sungai', name: 'Skuad Penjaga Sungai', path: '/app/skuad-penjaga-sungai/', img: '/img/skuad-penjaga-sungai.jpg',
        portal: 'cilik', zones: ['teroka', 'wira'],
        subject: 'Kitar semula dan penapisan air', age: '7 hingga 12 tahun', price: 0, pakej: false,
        desc: 'Asingkan sisa ke tong yang betul sebelum ia jatuh ke sungai, dan cuci penapis air berlapis. 15 peta dari hulu kampung ke hutan bakau.',
        free: 'Percuma sepenuhnya',
      },
    ],

    // Signing key number -> Ed25519 public key, the same one inside every game. It can check codes, not make them.
    LICENCE_KEYS: { 2: 'QVgEegZrfviPeApvWbbbkzk3xI6ZKX0zKd2wEfy9pS0=' },

    // Pakej & Harga Semasa (diselaras dengan Cloudflare Pages D1 /api/lesen/catalog).
    // Harga Pengasas RM50 terhad kepada 49 slot pertama -> automatik RM80 selepas habis.
    // Pas Cuti Sekolah RM10 = 7 hari penuh sehingga 10 Jan 2027, automatik kembali 48 jam selepas cuti.
    FOUNDERS_LIMIT: 49,
    SCHOOL_HOLIDAY_PROMO_END: '2027-01-10T23:59:59+08:00',
    PAKEJ: {
      id: 'semua', name: 'Pakej Semua 12 Game', price: 50, regularPrice: 80, foundersLimit: 49,
      games: ['kenal-jawi', 'kenal-abc', 'wira-matematik', 'hikayat-sungai', 'wonder-island', 'kembara-malaysia', 'boss-gerai', 'ember-code', 'nakhoda-jawi', 'robot-rumble', 'robot-rumble-3d', 'taman-sekata'],
      bonusGames: ['street-venture'],
      excludedGames: ['ashes-of-the-veyr', 'kotak-cilik'],
      note: '1 kod lesen buka kesemua 12 game berbayar Dunia S.A.I termasuk Robot Rumble 3D & Bengkel Pecahan Taman Sekata + bonus percuma Street Venture (berkongsi lesen Boss Gerai) + 4 game percuma selamanya. Harga Pengasas RM50 terhad 49 slot pertama (harga biasa RM80 selepas habis). Peringatan: Bilik berbilang pemain (Room) Robot Rumble 3D percuma untuk sementara waktu sahaja.',
    },
    PAS_CUTI: {
      id: 'pas_cuti',
      name: 'Pas Promo Cuti Sekolah 7 Hari (Semua 12 Game)',
      regularName: 'Pas Kilat 48 Jam (Semua 12 Game)',
      price: 10,
      maxDevices: 1,
      promoDurationDays: 7,
      regularDurationDays: 2,
      promoEndsAt: '2027-01-10T23:59:59+08:00',
      games: ['kenal-jawi', 'kenal-abc', 'wira-matematik', 'hikayat-sungai', 'wonder-island', 'kembara-malaysia', 'boss-gerai', 'ember-code', 'nakhoda-jawi', 'robot-rumble', 'robot-rumble-3d', 'taman-sekata'],
    },
    COMBOS: [
      {
        id: 'kombo_cilik', name: 'Kombo Cilik Lengkap (12 Game + Kotak Cilik 11-in-1)',
        price: 69, regularPrice: 99, worth: 158.9,
        games: ['kenal-jawi', 'kenal-abc', 'wira-matematik', 'hikayat-sungai', 'wonder-island', 'kembara-malaysia', 'boss-gerai', 'ember-code', 'nakhoda-jawi', 'robot-rumble', 'robot-rumble-3d', 'taman-sekata', 'kotak-cilik'],
        lead: 'Kesemua 12 game Laman Cilik + Hab 11 permainan prasekolah Kotak Cilik S.A.I (5 peranti sekeluarga).',
      },
      {
        id: 'kombo_keluarga', name: 'Kombo Sekeluarga Penuh (SEMUA 15 Game: 4–17 Thn)',
        price: 79, regularPrice: 109, worth: 173.8,
        games: ['kenal-jawi', 'kenal-abc', 'wira-matematik', 'hikayat-sungai', 'wonder-island', 'kembara-malaysia', 'boss-gerai', 'ember-code', 'nakhoda-jawi', 'robot-rumble', 'robot-rumble-3d', 'taman-sekata', 'kotak-cilik', 'ashes-of-the-veyr'],
        lead: 'Kesemua 12 game Laman Cilik + Kotak Cilik 11-in-1 + Ashes of the Veyr Zon Remaja (5 peranti sekeluarga).',
      },
    ],
    PAKEJ_TEMA: [
      { id: 'tadika', name: 'Kombo Prasekolah & Jawi Asas', age: '4 hingga 6 tahun', price: 19.9,
        games: ['kenal-jawi', 'kenal-abc', 'wonder-island'], lead: 'Jawi, ABC dan English untuk anak prasekolah.' },
      { id: 'jawi', name: 'Kombo Jawi Lengkap DBP', age: '4 hingga 12 tahun', price: 19.9,
        games: ['kenal-jawi', 'nakhoda-jawi'], lead: 'Dari kenal 37 huruf hingga 14 kaedah ejaan Jawi DBP.' },
      { id: 'sekolah', name: 'Kombo Teras Sekolah Rendah KSSR', age: '7 hingga 12 tahun', price: 34.9,
        games: ['wira-matematik', 'taman-sekata', 'hikayat-sungai', 'kembara-malaysia', 'boss-gerai'], lead: 'Matematik, Pecahan KSSR, Sains, Geografi dan kira duit (+ bonus Street Venture).' },
      { id: 'stem', name: 'Kombo STEM, Koding & Robotik 2D+3D', age: '8 hingga 14 tahun', price: 29.9,
        games: ['ember-code', 'robot-rumble', 'robot-rumble-3d', 'boss-gerai'], lead: 'Koding Python, Robotik 2D + 3D dan keusahawanan (+ bonus Street Venture).' },
    ],

    // Promo campaigns, each live at /promo/<slug>. Dates are Malaysia time (+08:00).
    // `endsAt` is optional: without it the page shows no countdown.
    PROMOS: {
      // Slug lama dikekalkan supaya pautan iklan lama masih berfungsi; kini Pakej Semua 12 Game.
      'pakej-5-game': {
        title: 'Pakej Semua 12 Game (Harga Pengasas RM50)',
        heading: 'Pakej Semua 12 Game',
        lead: 'Jawi, ABC, Matematik, Pecahan, Sains, English, Geografi, Duit, Koding & Robotik 2D+3D dalam satu apps. Harga Pengasas RM50 terhad 49 slot pertama (harga biasa RM80 selepas habis) — aktif serta-merta melalui DuitNow QR!',
        price: 50,
        regularPrice: 80,
        games: ['kenal-jawi', 'kenal-abc', 'wira-matematik', 'hikayat-sungai', 'wonder-island', 'kembara-malaysia', 'boss-gerai', 'ember-code', 'nakhoda-jawi', 'robot-rumble', 'robot-rumble-3d', 'taman-sekata'],
        bonusGames: ['street-venture'],
        excludedGames: ['ashes-of-the-veyr', 'kotak-cilik'],
        startsAt: '2026-10-26T00:00:00+08:00',
        points: [
          'Harga Pengasas RM50 terhad kepada 49 pembeli pertama sahaja (harga kembali kepada RM80 selepas slot habis)',
          '1 kod lesen buka kesemua 12 game berbayar: Kenal Jawi, Kenal ABC, Wira Matematik, Hikayat Sungai Ilmu, Wonder Island, Kembara Malaysia Kita, Boss Gerai, Ember Code, Nakhoda Jawi, Robot Rumble, Robot Rumble 3D & Bengkel Pecahan Taman Sekata',
          'Bonus percuma: Street Venture turut terbuka automatik bersama lesen Boss Gerai (+ 4 game percuma selamanya)',
          'Aktifkan sekali guna internet melalui DuitNow QR Serta-merta, kemudian main 100% offline di sehingga 5 peranti sekeluarga',
          'Peringatan: Bilik berbilang pemain (Room) Robot Rumble 3D hanyalah percuma untuk sementara waktu sahaja',
        ],
      },
    },
  };

  DS.waLink = (text) => `https://wa.me/${DS.whatsapp}?text=${encodeURIComponent(text)}`;
  DS.game = (id) => DS.GAMES.find((g) => g.id === id);
  DS.portalGames = (portal = 'cilik') => DS.GAMES.filter((g) => (g.portal || 'cilik') === portal);
  DS.pakejGames = (P) => (P || DS.PAKEJ).games.map(DS.game).filter(Boolean);
  DS.pakejBonusGames = (P) => ((P || DS.PAKEJ).bonusGames || []).map(DS.game).filter(Boolean);
  DS.pakejExcludedGames = (P) => ((P || DS.PAKEJ).excludedGames || []).map(DS.game).filter(Boolean);
  // Jumlah jika beli game dalam pakej satu-satu (elak kira berganda bagi gabungan 2D+3D)
  DS.pakejWorth = (P) => {
    const list = DS.pakejGames(P);
    const ids = new Set(list.map((g) => g.id));
    const sum = list.reduce((a, g) => {
      if (g.gabung && ids.has(g.gabung)) {
        const base = DS.game(g.gabung);
        return a + Math.max(0, g.price - (base ? base.price : 0));
      }
      return a + g.price;
    }, 0);
    return Math.round(sum * 100) / 100;
  };
  // 9.9 -> "RM9.90", 50 -> "RM50"
  DS.rm = (n) => 'RM' + (Number.isInteger(n) ? String(n) : n.toFixed(2));

  global.DS = DS;
})(typeof window !== 'undefined' ? window : globalThis);
