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
    { id: 'kotak-cilik', name: 'Kotak Cilik S.A.I', nameEn: 'Kotak Cilik S.A.I (11-in-1)', nameJawi: 'كوتق چيليق س.ا.ي', path: '/app/kotak-cilik/', img: '/img/kotak-cilik.jpg', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['4-6'], ageText: 'Umur 4–6', ageEn: 'Ages 4–6', ageJawi: 'عمور 4–6', subject: 'Hab 11 Game', subjEn: '11-in-1 Hub', subjJawi: 'حب 11 ڬيم', free: false, price: 'RM29.90', priceNum: 29.9, trial: '3 game penuh percuma (Pecut Kata, Tanglung Ingatan, Kampung Budi)', trialCard: '🎁 Demo percuma: 3 game penuh', trialEn: '🎁 Free demo: 3 full games', trialJawi: '🎁 ديمو ڤرچوما: 3 ڬيم ڤنوه', size: '7 MB', inBundle: false, notice: '🎒 Hab 11 permainan prasekolah (BM/EN + Jawi DBP) · Dijual berasingan RM29.90 (di luar Pakej RM50).', noticeEn: '🎒 11-in-1 Malaysian preschool hub (BM/EN + DBP Jawi) · Sold separately RM29.90 (outside RM50 Pack).', noticeJawi: '🎒 حب 11 ڤرماءينن ڤراسكوله (BM/EN + جاوي د.ب.ڤ) · دجوال براسيڠن RM29.90.', desc: 'Hab prasekolah 11-dalam-1 berlatar kampung Malaysia untuk umur 4–6 tahun: Pecut Kata Kancil, Pulau Huruf Kapten, Boling Kira Kampung, Kebun Sains Si Oren, Tanglung Ingatan, Detektif Helang Cilik, Rali Logik Kancil, Ekspedisi Jip Bijak, Sayap Awan Ilmu, Kampung Budi Kancil & Perisai Wira Cilik. 3 game penuh percuma, 1 kod PK2 #15 buka kesemua 11 game (5 peranti, 100% offline).', descEn: '11-in-1 Malaysian kampung preschool hub for ages 4–6 covering Malay & English literacy, Maths, Science, Memory, Visual Focus, Logic, Problem Solving, Careers, Kindness & Safety. 3 full games free to try; 1 PK2 #15 family code unlocks all 11 games across 5 devices, 100% offline.', descJawi: 'حب ڤراسكوله 11-دالم-1 برلاتر كمڤوڠ مليسيا اونتوق عمور 4–6 تاهون: ليتراسي، ماتماتيك، ساءينس، ميموري، لوڬيك دان نيلاي مورني. 3 ڬيم ڤنوه ڤرچوما دان 100% لوار تالين.' },
    { id: 'kenal-jawi', name: 'Kenal Jawi', nameEn: 'Kenal Jawi', nameJawi: 'كنل جاوي', path: '/app/kenal-jawi/', img: '/img/kenal-jawi.jpg?v=live2', fallback: '/shared/icons/icon-192.png', cat: 'jawi', ages: ['4-6'], ageText: 'Umur 4–6', ageEn: 'Ages 4–6', ageJawi: 'عمور 4–6', subject: 'Jawi DBP', subjEn: 'Malay Jawi', subjJawi: 'جاوي د.ب.ڤ', free: false, price: 'RM9.90', priceNum: 9.9, trial: '17 huruf pertama percuma', trialCard: '🎁 Demo percuma: 17 huruf pertama', trialEn: '🎁 Free demo: first 17 letters', trialJawi: '🎁 ديمو ڤرچوما: 17 حروف ڤرتام', size: '4 MB', inBundle: true, desc: 'Kenal 37 huruf Jawi DBP sambil bermain, lengkap dengan suara sebutan yang jelas dan 8 permainan mini interaktif.', descEn: 'Learn all 37 DBP Malay Jawi letters through play, with clear voice pronunciation and 8 interactive mini-games.', descJawi: 'كنل 37 حروف جاوي د.ب.ڤ سمبيل برماءين، لڠكڤ دڠن سوارا سبوتن يڠ جلس دان 8 ڤرماءينن ميني اينتركتيف.' },
    { id: 'wira-matematik', name: 'Wira Matematik', nameEn: 'Math Hero (Wira Matematik)', nameJawi: 'ويرا ماتماتيك', path: '/app/wira-matematik/', img: '/img/wira-matematik.jpg?v=paid1', fallback: '/shared/icons/icon-192.png', cat: 'math', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 5–10', ageEn: 'Ages 5–10', ageJawi: 'عمور 5–10', subject: 'Matematik KSSR', subjEn: 'KSSR Maths', subjJawi: 'ماتماتيك', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Dunia 1 hingga 5 percuma', trialCard: '🎁 Demo percuma: Dunia 1–5', trialEn: '🎁 Free demo: Worlds 1–5', trialJawi: '🎁 ديمو ڤرچوما: دنيا 1–5', size: '8 MB', inBundle: true, desc: 'RPG Matematik 14 dunia & 42 pertempuran: tambah, tolak, darab, bahagi, wang, masa, pecahan, ukuran dan data. Dwibahasa BM & English.', descEn: 'Math RPG with 14 worlds & 42 battles: addition, subtraction, multiplication, division, money, time, fractions & data. Bilingual BM & EN.', descJawi: 'ار.ڤي.جي ماتماتيك 14 دنيا دان 42 ڤرتمڤورن: تمبه، تولق، ضرب، بهاڬي، واڠ، ماس، ڤچهن دان داتا.' },
    { id: 'taman-sekata', name: 'Bengkel Pecahan Taman Sekata', nameEn: 'Taman Sekata Fractions Workshop', nameJawi: 'بڠكيل ڤچهن تامن سكات', path: '/app/taman-sekata/', img: '/img/taman-sekata.jpg', fallback: '/shared/icons/icon-192.png', cat: 'math', ages: ['7-9', '10-14'], ageText: 'Umur 7–12', ageEn: 'Ages 7–12', ageJawi: 'عمور 7–12', subject: 'Pecahan KSSR', subjEn: 'KSSR Fractions', subjJawi: 'ڤچهن KSSR', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Bab 1 (Kuih Raya) & Kotak Pasir Bebas percuma', trialCard: '🎁 Demo percuma: Bab 1 & Kotak Pasir', trialEn: '🎁 Free demo: Ch. 1 & Sandbox', trialJawi: '🎁 ديمو ڤرچوما: باب 1 دان كوتق ڤاسير', size: '3 MB', inBundle: true, desc: 'Bengkel pecahan interaktif KSSR Tahun 1–6 berlatar Malam Raya kampung: potong kuih lapis, bina jambatan, gear tembaga, air sirap & sepanduk batik bersama Kancil-Bot dan papan PBD. Dwibahasa BM & English.', descEn: 'Handcrafted KSSR Years 1–6 fractions workshop set in a festive kampung: slice kuih lapis, build bridges, mesh brass gears, pour sirap & scale batik banners with Kancil-Bot and PBD mastery dashboard. Bilingual BM & EN.', descJawi: 'بڠكيل ڤچهن اينتركتيف KSSR تاهون 1–6 برلاتر مالم راي كمڤوڠ: ڤوتوڠ كويه لاڤيس، بينا جمبتن، ڬيار تمباڬ، اءير سيرڤ دان سڤندوق باتيك برسام كنچيل-بوت.' },
    { id: 'ashes-of-the-veyr', name: 'Ashes of the Veyr', nameEn: 'Ashes of the Veyr', nameJawi: 'ابو ۏير (Ashes of the Veyr)', path: '/app/ashes-of-the-veyr/', img: '/img/ashes-of-the-veyr.jpg', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['10-14'], ageText: 'Umur 12–17', ageEn: 'Ages 12–17', ageJawi: 'عمور 12–17', subject: 'Taktik & Sastera', subjEn: 'Tactical RPG', subjJawi: 'تكتيك دان سسترا', free: false, price: 'RM14.90', priceNum: 14.9, trial: 'Prolog & Bab 1 (3 pertempuran, ~67 minit demo) percuma', trialCard: '🎁 Demo percuma: Bab 0–1 (~67 min)', trialEn: '🎁 Free demo: Ch. 0–1 (~67 min)', trialJawi: '🎁 ديمو ڤرچوما: باب 0–1 (~67 مينيت)', size: '35 MB', inBundle: false, notice: '⚔️ Dijual berasingan RM14.90 (di luar Pakej RM50) · Dwibahasa BM & EN.', noticeEn: '⚔️ Sold separately RM14.90 (outside RM50 Pack) · Bilingual BM & EN.', noticeJawi: '⚔️ دجوال براسيڠن RM14.90 (د لوار ڤاكيج RM50) · دويبهاس BM دان EN.', desc: 'RPG taktikal berasaskan grid untuk remaja (12–17 thn): 15 pertempuran strategik, 3 sinematik HD Veo, VFX lukisan tangan, Buku Strategi & kod rahsia, peribahasa Melayu KOMSAS serta kawalan mudah alih & desktop. Dwibahasa BM & English.', descEn: 'Grid-based tactical RPG for teens (ages 12–17): 15 strategic battles, 3 HD Veo cinematics, hand-painted combat VFX, Collector’s Strategy Guide & ciphers, Malay KOMSAS proverbs, and full mobile & desktop support. Bilingual BM & English.', descJawi: 'ار.ڤي.جي تكتيكل براساسكن ڬريد اونتوق رماج (12–17 تاهون): 15 ڤرتمڤورن ستراتيڬيك، 3 سينماتيك HD، بوكو ستراتيڬي دان ڤريبهاس ملايو.' },
    { id: 'kenal-abc', name: 'Kenal ABC', nameEn: 'Kenal ABC Phonics', nameJawi: 'كنل ABC', path: '/app/kenal-abc/', img: '/img/kenal-abc.jpg?v=live2', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['4-6'], ageText: 'Umur 4–6', ageEn: 'Ages 4–6', ageJawi: 'عمور 4–6', subject: 'ABC & Fonik', subjEn: 'ABC & Phonics', subjJawi: 'ABC دان فونيك', free: false, price: 'RM5', priceNum: 5, trial: 'Huruf A hingga Q percuma', trialCard: '🎁 Demo percuma: Huruf A–Q', trialEn: '🎁 Free demo: Letters A–Q', trialJawi: '🎁 ديمو ڤرچوما: حروف A–Q', size: '4 MB', inBundle: true, desc: 'Asas huruf A hingga Z dengan bunyi fonik, gambar berwarna, latihan suku kata KV+KV dan eja perkataan.', descEn: 'A to Z letter foundations with phonics sounds, colorful visuals, syllable blending (KV+KV), and spelling practice.', descJawi: 'اساس حروف A هيڠڬ Z دڠن بوڽي فونيك، ڬمبر برورنا، لاتيهن سوكو كات دان ايجاءن ڤركاتاءن.' },
    { id: 'boss-gerai', name: 'Boss Gerai', nameEn: 'Boss Gerai (Stall Boss)', nameJawi: 'بوس ڬراي', path: '/app/boss-gerai/', img: '/img/boss-gerai.jpg', fallback: '/shared/icons/icon-192.png', cat: 'math', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 6–12', ageEn: 'Ages 6–12', ageJawi: 'عمور 6–12', subject: 'Duit & Niaga', subjEn: 'Money & Shop', subjJawi: 'دويت دان نياڬ', free: false, price: 'RM9.90', priceNum: 9.9, trial: '3 lokasi Kuala Lumpur percuma', trialCard: '🎁 Demo percuma: 3 lokasi KL', trialEn: '🎁 Free demo: 3 KL locations', trialJawi: '🎁 ديمو ڤرچوما: 3 لوكاسي KL', size: '6 MB', inBundle: true, desc: 'Buka gerai di 10 pasar malam Malaysia: gabung bahan, masak 60 menu warisan dan kira baki duit pembeli dengan tepat. Lesen ini turut membuka Street Venture!', descEn: 'Run a stall across 10 Malaysian night markets: combine ingredients, cook 60 heritage dishes, and calculate exact Ringgit change. Unlocks Street Venture free!', descJawi: 'بوك ڬراي د 10 ڤاسر مالم مليسيا: ماسق 60 مينو واريثن دان كيرا باقي دويت ڤمبلي دڠن تڤت.' },
    { id: 'ember-code', name: 'Ember Code', nameEn: 'Ember Code', nameJawi: 'ايمبر كود', path: '/app/ember-code/', img: '/img/ember-code.jpg', fallback: '/shared/icons/icon-192.png', cat: 'koding', ages: ['7-9', '10-14'], ageText: 'Umur 7–12', ageEn: 'Ages 7–12', ageJawi: 'عمور 7–12', subject: 'Koding Python', subjEn: 'Python Coding', subjJawi: 'كوديڠ ڤايثون', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Bab 1 (peta 1–3) percuma', trialCard: '🎁 Demo percuma: 3 peta awal', trialEn: '🎁 Free demo: first 3 maps', trialJawi: '🎁 ديمو ڤرچوما: 3 ڤتا اول', size: '5 MB', inBundle: true, desc: 'Tower defence sambil belajar kod: susun arahan JIKA, ULANG & SASAR supaya menara berfikir sendiri, kemudian lihat padanan kod Python sebenar. 15 peta.', descEn: 'Tower defense meets real coding: program IF, LOOP & TARGET logic for smart towers, then see the real Python equivalent across 15 maps.', descJawi: 'بلاجر كوديڠ سمبيل برماءين: سوسون ارهن جك، اولڠ دان ساسر، كمودين ليهت كود ڤايثون سبنر.' },
    { id: 'hikayat-sungai', name: 'Hikayat Sungai Ilmu', nameEn: 'River of Science RPG', nameJawi: 'حكايت سوڠاي علمو', path: '/app/hikayat-sungai/', img: '/img/hikayat-sungai.jpg?v=live2', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['7-9'], ageText: 'Umur 7–9', ageEn: 'Ages 7–9', ageJawi: 'عمور 7–9', subject: 'Sains KSSR', subjEn: 'KSSR Science', subjJawi: 'ساءينس KSSR', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Bab 1 penuh percuma', trialCard: '🎁 Demo percuma: Bab 1 penuh', trialEn: '🎁 Free demo: full Chapter 1', trialJawi: '🎁 ديمو ڤرچوما: باب 1 ڤنوه', size: '7 MB', inBundle: true, desc: 'Pengembaraan RPG Sains bersama Sang Kancil berlatar kampung lukisan tangan, selari dengan silibus Sains KSSR Malaysia. Dwibahasa BM & English.', descEn: 'Hand-painted Malaysian kampung Science RPG with Sang Kancil, aligned to Malaysia KSSR Science syllabus. Bilingual BM & English.', descJawi: 'ڤڠمباراءن ساءينس برسام سڠ كنچيل برلاتركن كمڤوڠ لوكيسن تاڠن مڠيكوت سيليبوس ساءينس مليسيا.' },
    { id: 'lembah-embun', name: 'Lembah Embun', nameEn: 'Lembah Embun (Dew Valley)', nameJawi: 'لمبه امبون', path: '/app/lembah-embun/', img: '/img/lembah-embun.jpg?v=v12', fallback: '/shared/icons/icon-192.png', cat: 'jawi', ages: ['4-6', '7-9', '10-14'], ageText: 'Semua Umur', ageEn: 'All Ages', ageJawi: 'سموا عمور', subject: 'Santai & Jawi', subjEn: 'Cozy & Jawi', subjJawi: 'سنتاي دان جاوي', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', trialCard: '✨ 100% Percuma Selamanya!', trialEn: '✨ 100% Free Forever!', trialJawi: '✨ 100% ڤرچوما سلاماڽ!', size: '3 MB', inBundle: true, desc: 'Ladang fantasi kampung halaman berwajah baharu HD: bertani, memancing dramatik, bela ayam, tangkap kupu-kupu, ubah suai avatar, sinematik intro bersuara & Carta Kampung bersama Kamus Rumi, Jawi & English.', descEn: 'Upgraded HD cozy kampung farming adventure: plant crops, dramatic fishing theater, raise chickens, catch butterflies, avatar customizer & voiced intro — with a Rumi, Jawi & English Kampung Dictionary.', descJawi: 'لادڠ سنتاي HD د كمڤوڠ هلامن: برتاني، ممنچيڠ، تڠكڤ كوڤو-كوڤو دان سينماتيك اينترو برسام قاموس رومي دان جاوي.' },
    { id: 'nakhoda-jawi', name: 'Nakhoda Jawi', nameEn: 'Nakhoda Jawi (Jawi Captain)', nameJawi: 'نخدا جاوي', path: '/app/nakhoda-jawi/', img: '/img/nakhoda-jawi.jpg', fallback: '/shared/icons/icon-192.png', cat: 'jawi', ages: ['7-9', '10-14'], ageText: 'Umur 7–12', ageEn: 'Ages 7–12', ageJawi: 'عمور 7–12', subject: 'Jawi Lanjutan', subjEn: 'Advanced Jawi', subjJawi: 'جاوي لنجوتن', free: false, price: 'RM14.90', priceNum: 14.9, trial: '7 pulau pertama percuma', trialCard: '🎁 Demo percuma: 7 pulau awal', trialEn: '🎁 Free demo: first 7 islands', trialJawi: '🎁 ديمو ڤرچوما: 7 ڤولاو اول', size: '7 MB', inBundle: true, desc: 'Belayar merentas 18 pulau menguasai 14 kaedah ejaan Jawi DBP, 3 Mini Boss dan Pulau Lanun dengan suara nakhoda BM.', descEn: 'Sail across 18 islands mastering 14 official DBP Malay Jawi spelling rules, 3 Mini Bosses, and Pirate Island with Malay voice narration.', descJawi: 'بلاير مرنتس 18 ڤولاو مڠواساءي 14 قاعده ايجاءن جاوي د.ب.ڤ دڠن سوارا نخدا.' },
    { id: 'robot-rumble-3d', name: 'Robot Rumble 3D', nameEn: 'Robot Rumble 3D', nameJawi: 'روبوت رمبل 3D', path: '/app/robot-rumble-3d/', img: '/img/robot-rumble-3d.jpg', fallback: '/shared/icons/icon-192.png', cat: 'koding', ages: ['7-9', '10-14'], ageText: 'Umur 8–14', ageEn: 'Ages 8–14', ageJawi: 'عمور 8–14', subject: 'Robotik 3D', subjEn: '3D Robotics', subjJawi: 'روبوتيك 3D', free: false, price: '2D + 3D RM19.90', priceNum: 19.9, trial: 'Misi M26 hingga M28 percuma', trialCard: '🎁 Demo percuma: Misi M26–M28', trialEn: '🎁 Free demo: Missions M26–M28', trialJawi: '🎁 ديمو ڤرچوما: ميسي M26–M28', size: '6 MB', inBundle: true, notice: '⚠️ Peringatan: Bilik (Room) 3D Rumble percuma untuk sementara sahaja.', noticeEn: '⚠️ Note: 3D Rumble Rooms are free for a limited time only.', noticeJawi: '⚠️ ڤريڠتن: بيليق (Room) 3D Rumble ڤرچوما اونتوق سمنتارا سهاج.', desc: 'Sambungan 3D Robot Rumble: pandu robot ciptaan sendiri merentas 5 pulau dalam 18 misi dan berlumba bersama sehingga 8 rakan dalam Bilik. Peringatan: Bilik berbilang pemain (Room) 3D Rumble hanyalah percuma untuk sementara waktu sahaja.', descEn: '3D sequel to Robot Rumble: drive your custom-built robot across 5 islands in 18 missions and race up to 8 friends in private rooms. Note: 3D Rumble multiplayer Rooms are free for a limited time only.', descJawi: 'سمبوڠن 3D روبوت رمبل: ڤندو روبوت چيڤتاءن سنديري مرنتس 5 ڤولاو دالم 18 ميسي. ڤريڠتن: بيليق بربيلڠ ڤماءين (Room) 3D Rumble هاڽاله ڤرچوما اونتوق سمنتارا وقتو سهاج.' },
    { id: 'wonder-island', name: 'Wonder Island', nameEn: 'Wonder Island', nameJawi: 'وندر اءيلند', path: '/app/wonder-island/', img: '/img/wonder-island.jpg', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['4-6', '7-9'], ageText: 'Umur 4–7', ageEn: 'Ages 4–7', ageJawi: 'عمور 4–7', subject: 'English', subjEn: 'English', subjJawi: 'بهاس ايڠڬريس', free: false, price: 'RM14.90', priceNum: 14.9, trial: 'Dunia Explore (6 game) percuma', trialCard: '🎁 Demo percuma: 6 mini game', trialEn: '🎁 Free demo: 6 mini-games', trialJawi: '🎁 ديمو ڤرچوما: 6 ڬيم ميني', size: '20 MB', inBundle: true, desc: 'Belajar kosa kata dan ungkapan Bahasa Inggeris secara semula jadi melalui 22 permainan mini yang ceria.', descEn: 'Build everyday English vocabulary and phrases naturally through 22 cheerful, kid-friendly mini-games.', descJawi: 'بلاجر كوسا كات دان اوڠكڤن بهاس ايڠڬريس سچارا سمولا جادي ملالوءي 22 ڤرماءينن ميني.' },
    { id: 'kembara-malaysia', name: 'Kembara Malaysia Kita', nameEn: 'Explore Our Malaysia', nameJawi: 'كمبارا مليسيا كيت', path: '/app/kembara-malaysia/', img: '/img/kembara-malaysia.jpg', fallback: '/shared/icons/icon-192.png', cat: 'bahasa', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 6–10', ageEn: 'Ages 6–10', ageJawi: 'عمور 6–10', subject: 'Geografi MY', subjEn: 'MY Geography', subjJawi: 'جيوڬرافي مليسيا', free: false, price: 'RM14.90', priceNum: 14.9, trial: '4 negeri Utara & 3 arked percuma', trialCard: '🎁 Demo percuma: 4 negeri Utara', trialEn: '🎁 Free demo: 4 Northern states', trialJawi: '🎁 ديمو ڤرچوما: 4 نڬري اوتارا', size: '6 MB', inBundle: true, desc: 'Jelajah 16 destinasi Malaysia: kenali bendera negeri, mercu tanda, warisan budaya dan haiwan bersama pasport & sijil.', descEn: 'Explore 16 Malaysian destinations: discover state flags, landmarks, cultural heritage, and wildlife with a collectible passport & certificate.', descJawi: 'جلاجه 16 ديستيناسي مليسيا: كنلي بنديرا نڬري، مرچو تندا، واريثن بودايا دان حيوان.' },
    { id: 'robot-rumble', name: 'Robot Rumble', nameEn: 'Robot Rumble', nameJawi: 'روبوت رمبل', path: '/app/robot-rumble/', img: '/img/robot-rumble.jpg', fallback: '/shared/icons/icon-192.png', cat: 'koding', ages: ['7-9', '10-14'], ageText: 'Umur 8–14', ageEn: 'Ages 8–14', ageJawi: 'عمور 8–14', subject: 'Robotik & Fizik', subjEn: 'Robotics & Physics', subjJawi: 'روبوتيك دان فيزيك', free: false, price: 'RM9.90', priceNum: 9.9, trial: 'Misi M1 hingga M5 percuma', trialCard: '🎁 Demo percuma: Misi M1–M5', trialEn: '🎁 Free demo: Missions M1–M5', trialJawi: '🎁 ديمو ڤرچوما: ميسي M1–M5', size: '5 MB', inBundle: true, desc: 'Bina robot, tulis kod dan uji di 25 misi: kuasai tork, geseran, sensor dan tenaga dengan suara BEEP Bahasa Melayu.', descEn: 'Build robots, write code, and test across 25 physics missions: master torque, friction, sensors, and energy with BEEP voice guidance.', descJawi: 'بينا روبوت، توليس كود دان اوجي د 25 ميسي: كواساءي تورك، ڬيسيرن، سينسور دان تناڬ.' },
    { id: 'street-venture', name: 'Street Venture', nameEn: 'Street Venture', nameJawi: 'ستريت ۏينچر', path: '/app/street-venture/', img: '/img/street-venture.jpg', fallback: '/shared/icons/icon-192.png', cat: 'math', ages: ['4-6', '7-9', '10-14'], ageText: 'Umur 6–12', ageEn: 'Ages 6–12', ageJawi: 'عمور 6–12', subject: 'Duit & Niaga', subjEn: 'Money & Shop', subjJawi: 'دويت دان نياڬ', free: false, price: 'Bonus Boss Gerai', priceNum: 9.9, trial: '3 lokasi Kuala Lumpur percuma', trialCard: '🎁 Percuma dgn lesen Boss Gerai', trialEn: '🎁 Free bonus with Boss Gerai', trialJawi: '🎁 ڤرچوما دڠن ليسين بوس ڬراي', size: '5 MB', inBundle: true, desc: 'Versi klasik Boss Gerai: ambil pesanan dalam BM, English & Mandarin, masak, kira baki duit dan urus stok gerai. Dibuka percuma dengan lesen Boss Gerai!', descEn: 'Classic edition of Boss Gerai: take orders in BM, English & Mandarin, cook dishes, count change, and manage stall stock. Unlocked free with Boss Gerai!', descJawi: 'ۏرسي كلاسيك بوس ڬراي: امبيل ڤسنن دالم BM، ايڠڬريس دان مندرين سرتا كيرا باقي دويت.' },
    { id: 'awanara', name: 'AWANARA — The Living Isle', nameEn: 'AWANARA — The Living Isle', nameJawi: 'اوانارا — ڤولاو هيدوڤ', path: '/app/awanara/', img: '/img/awanara.jpg', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['4-6', '7-9', '10-14'], ageText: 'Semua Umur', ageEn: 'All Ages', ageJawi: 'سموا عمور', subject: 'Santai & Zen', subjEn: 'Cozy & Zen', subjJawi: 'سنتاي دان زين', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', trialCard: '✨ 100% Percuma Selamanya!', trialEn: '✨ 100% Free Forever!', trialJawi: '✨ 100% ڤرچوما سلاماڽ!', size: '8 MB', inBundle: true, desc: 'Pulau terapung yang tenang di atas lautan awan: berkebun, bancuh teh untuk tetamu Cloudrest dan Mod Zen tanpa pemasa atau tekanan.', descEn: 'A peaceful floating island above the clouds: garden, brew tea for Cloudrest guests, and unwind in Zen Mode with zero timers or pressure.', descJawi: 'ڤولاو تراڤوڠ يڠ تنڠ د اتس لاوتن اون: بركبون، بنچوه تيه دان مود زين تنڤا تكنن.' },
    { id: 'misi-selamat-ubat', name: 'Misi Selamat Ubat', nameEn: 'Safe Medicine Mission', nameJawi: 'ميسي سلامت اوبت', path: '/app/misi-selamat-ubat/', img: '/img/misi-selamat-ubat.jpg?v=live3', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['7-9', '10-14'], ageText: 'Umur 9–12', ageEn: 'Ages 9–12', ageJawi: 'عمور 9–12', subject: 'Kesihatan', subjEn: 'Health Safety', subjJawi: 'كصيحتن', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', trialCard: '✨ 100% Percuma Selamanya!', trialEn: '✨ 100% Free Forever!', trialJawi: '✨ 100% ڤرچوما سلاماڽ!', size: '4 MB', inBundle: true, desc: 'Belajar simpan ubat selamat di rumah dan jadi pegawai farmasi cilik yang menyemak label, tarikh luput dan ubat rosak di kaunter.', descEn: 'Learn safe home medicine storage and play as a junior pharmacist checking labels, expiry dates, and damaged medicines at the clinic counter.', descJawi: 'بلاجر سيمڤن اوبت سلامت د رومه دان جادي ڤڬاواي فارماسي چيليق مڽيمق لابيل دان تاريخ لوڤوت.' },
    { id: 'skuad-penjaga-sungai', name: 'Skuad Penjaga Sungai', nameEn: 'River Guardians Squad', nameJawi: 'سكواد ڤنجاڬ سوڠاي', path: '/app/skuad-penjaga-sungai/', img: '/img/skuad-penjaga-sungai.jpg', fallback: '/shared/icons/icon-192.png', cat: 'sains', ages: ['7-9', '10-14'], ageText: 'Umur 7–12', ageEn: 'Ages 7–12', ageJawi: 'عمور 7–12', subject: 'Alam Sekitar', subjEn: 'Environment', subjJawi: 'عالم سكيتر', free: true, price: 'Percuma Selamanya', priceNum: 0, trial: '100% Percuma penuh', trialCard: '✨ 100% Percuma Selamanya!', trialEn: '✨ 100% Free Forever!', trialJawi: '✨ 100% ڤرچوما سلاماڽ!', size: '5 MB', inBundle: true, desc: 'Asingkan sisa kitar semula sebelum jatuh ke sungai dan cuci penapis air berlapis merentas 15 peta dari hulu kampung ke hutan bakau.', descEn: 'Sort recyclable waste before it enters the river and backwash layered water filters across 15 maps from kampung streams to mangrove forests.', descJawi: 'اسيڠكن سيسا كيتر سمولا سبلوم جاتوه ك سوڠاي دان چوچي ڤناڤيس اءير مرنتس 15 ڤتا.' }
  ];

  const SCHOOL_HOLIDAY_END_MS = Date.parse('2027-01-10T23:59:59+08:00');
  let liveCatalog = {
    foundersActive: true,
    foundersSold: 0,
    foundersRemaining: 49,
    foundersLimit: 49,
    schoolHolidayPromo: Date.now() <= SCHOOL_HOLIDAY_END_MS,
    recipientName: 'MOHAMMAD AFIQ BIN KHAIRUDIN',
    bankName: 'Maybank (DuitNow QR)'
  };

  function getPlanMeta(key) {
    const f = liveCatalog.foundersActive;
    const hol = liveCatalog.schoolHolidayPromo;
    const map = {
      semua: {
        apiId: f ? 'pakej_semua_founders' : 'pakej_semua_std',
        label: f
          ? 'Pakej Lengkap Semua 12 Game — Harga Pengasas (termasuk Robot Rumble 3D & Taman Sekata + Bonus Street Venture)'
          : 'Pakej Lengkap Semua 12 Game (termasuk Robot Rumble 3D & Taman Sekata + Bonus Street Venture)',
        amount: f ? 50 : 80,
        meta: '5 peranti sekeluarga · Sekali bayar kekal · Aktif serta-merta & 100% offline'
      },
      kombo_cilik: {
        apiId: f ? 'kombo_cilik_founders' : 'kombo_cilik_std',
        label: 'Kombo Cilik Lengkap (12 Game Laman Cilik + Kotak Cilik S.A.I 11-dalam-1)',
        amount: f ? 69 : 99,
        meta: '5 peranti sekeluarga · 12 Game + Hab 11 Game Prasekolah · Kekal'
      },
      kombo_keluarga: {
        apiId: f ? 'kombo_keluarga_founders' : 'kombo_keluarga_std',
        label: 'Kombo Sekeluarga Penuh (SEMUA 15 Game: 12 Game Cilik + Kotak Cilik 11-in-1 + Ashes of the Veyr)',
        amount: f ? 79 : 109,
        meta: '5 peranti sekeluarga · Semua 15 Game (4–17 Thn) · Kekal'
      },
      pas_cuti: {
        apiId: 'pas_cuti',
        label: hol ? 'Pas Promo Cuti Sekolah 7 Hari (Semua 12 Game Laman Cilik)' : 'Pas Kilat 48 Jam (Semua 12 Game Laman Cilik)',
        amount: 10,
        meta: hol
          ? '1 peranti · 7 hari penuh (Promo Cuti Sekolah hingga 10 Jan 2027) · Mula saat aktif'
          : '1 peranti · 48 jam (2 hari) penuh · Mula saat kod diaktifkan'
      },
      kotakcilik: {
        apiId: 'kotak_cilik',
        label: 'Kotak Cilik S.A.I — Hab 11 Permainan Prasekolah (4–6 thn)',
        amount: 29.9,
        meta: '5 peranti sekeluarga · 11 Game Prasekolah (BM/EN + Jawi DBP) · Kekal'
      },
      tadika: {
        apiId: 'pakej_tadika',
        label: 'Kombo Prasekolah & Jawi Asas (3 Game: Kenal Jawi, Kenal ABC, Wonder Island)',
        amount: 19.9,
        meta: '5 peranti sekeluarga · 3 Game Prasekolah (4–7 Thn) · Kekal'
      },
      jawi: {
        apiId: 'pakej_jawi',
        label: 'Kombo Jawi Lengkap DBP (2 Game: Kenal Jawi + Nakhoda Jawi)',
        amount: 19.9,
        meta: '5 peranti sekeluarga · 2 Game Jawi DBP (4–12 Thn) · Kekal'
      },
      sekolah: {
        apiId: 'pakej_rendah',
        label: 'Kombo Teras Sekolah Rendah KSSR (5 Game: Wira Matematik, Taman Sekata, Hikayat Sungai, Kembara Malaysia & Boss Gerai + Street Venture)',
        amount: 34.9,
        meta: '5 peranti sekeluarga · 5 Game Teras KSSR + Bonus Street Venture · Kekal'
      },
      stem: {
        apiId: 'pakej_stem',
        label: 'Kombo STEM, Koding & Robotik 2D+3D (4 Game: Ember Code, Robot Rumble 2D + 3D & Boss Gerai + Street Venture)',
        amount: 29.9,
        meta: '5 peranti sekeluarga · 4 Game STEM & Robotik 2D+3D · Kekal'
      },
      robot3d: {
        apiId: 'rr_combo',
        label: 'Gabungan Robot Rumble 2D + 3D',
        amount: 19.9,
        meta: '5 peranti sekeluarga · 25 misi 2D + 18 misi 3D · Kekal'
      },
      veyr: {
        apiId: 'ashes_veyr',
        label: 'Ashes of the Veyr — RPG Taktikal & Sastera Melayu (Remaja 12–17 thn)',
        amount: 14.9,
        meta: '5 peranti sekeluarga · Edisi Penuh 5 Bab Remaja · Kekal'
      }
    };
    return map[key] || map.semua;
  }

  const INQUIRY_TOPICS = {
    cadangan: 'Saya ingin tanya cadangan game yang paling sesuai untuk umur anak saya.',
    pulih: 'Saya pernah membeli lesen sebelum ini dan ingin minta bantuan hantar semula kod lesen saya.',
    sekolah: 'Saya guru / pihak tadika & sekolah dan ingin bertanya tentang lesen kelas / sekolah.',
    teknikal: 'Saya perlukan bantuan teknikal (cara simpan offline / aktifkan kod lesen pada peranti anak).'
  };

  if (window.DSI18n) {
    window.DSI18n.register({
      'brand.tagline': { ms: 'Santai Asah Ilmu · Laman Cilik', en: 'Playful Learning · Kids Portal', jawi: 'سنتاي اسه علمو · لامن چيليق' },
      'header.pill': { ms: '✨ 18 Game Belajar · 0 Iklan · 100% Offline', en: '✨ 18 Learning Apps · 0 Ads · 100% Offline', jawi: '✨ 18 ڬيم بلاجر · 0 ايكلن · 100% لوار تالين' },
      'header.kidmode': { ms: '🛡️ Mod Anak', en: '🛡️ Kids Mode', jawi: '🛡️ مود انق' },
      'header.parent': { ms: '🔒 Ibu Bapa', en: '🔒 Parents', jawi: '🔒 ايبو باڤ' },
      'arcade.title': { ms: 'Pilih Permainan & Jom Santai Asah Ilmu!', en: 'Pick a Game & Play to Learn!', jawi: 'ڤيليه ڤرماءينن دان جوم سنتاي اسه علمو!' },
      'arcade.sub': { ms: 'Laman cilik mengasah kemahiran anak — paparan sebenar dalam game, 0 iklan & boleh main 100% offline.', en: 'Real live in-game previews · 18 Malaysian kids learning apps (including 11-in-1 Kotak Cilik) · zero ads & 100% offline.', jawi: 'لامن چيليق مڠاسه كماهيرن انق — ڤاڤرن سبنر دالم ڬيم، 0 ايكلن دان بوليه ماءين 100% لوار تالين.' },
      'cat.all': { ms: 'Semua', en: 'All', jawi: 'سموا' },
      'cat.jawi': { ms: 'Jawi', en: 'Jawi', jawi: 'جاوي' },
      'cat.math': { ms: 'Matematik', en: 'Maths', jawi: 'ماتماتيك' },
      'cat.abc': { ms: 'ABC', en: 'ABC', jawi: 'ABC' },
      'cat.coding': { ms: 'Koding', en: 'Coding', jawi: 'كوديڠ' },
      'cat.science': { ms: 'Sains', en: 'Science', jawi: 'ساءينس' },
      'cat.free': { ms: 'Percuma', en: 'Free', jawi: 'ڤرچوما' },
      'age.label': { ms: 'Umur:', en: 'Age:', jawi: 'عمور:' },
      'age.all': { ms: 'Semua', en: 'All', jawi: 'سموا' },
      'age.4_6': { ms: '4–6 Thn', en: '4–6 Yrs', jawi: '4–6 تاهون' },
      'age.7_9': { ms: '7–9 Thn', en: '7–9 Yrs', jawi: '7–9 تاهون' },
      'age.10_14': { ms: '10–14 Thn', en: '10–14 Yrs', jawi: '10–14 تاهون' },
      'search.placeholder': { ms: 'Cari game: Jawi, Pecahan, Sifir, Sains, Robot...', en: 'Search games: Jawi, Fractions, Maths, Science, Robot...', jawi: 'چاري ڬيم: جاوي، ڤچهن، سيفير، ساءينس، روبوت...' },
      'empty.msg': { ms: 'Tiada permainan padan dengan tapisan anda buat masa ini.', en: 'No games match your filter right now.', jawi: 'تياد ڤرماءينن ڤادن دڠن تاڤيسن اندا بوات ماس اين.' },
      'empty.reset': { ms: 'Tunjukkan semua 18 permainan', en: 'Show all 18 games', jawi: 'تونجوقكن سموا 18 ڤرماءينن' },
      'teen.tag': { ms: '⚔️ ZON REMAJA (12–17 TAHUN) · SGIELD STUDIO', en: '⚔️ TEEN ZONE (AGES 12–17) · SGIELD STUDIO', jawi: '⚔️ زون رماج (12–17 تاهون) · SGIELD STUDIO' },
      'teen.title': { ms: 'Ada anak remaja 12–17 tahun? Terokai Ashes of the Veyr', en: 'Have a teen aged 12–17? Explore Ashes of the Veyr', jawi: 'اد انق رماج 12–17 تاهون؟ تروكاءي Ashes of the Veyr' },
      'teen.desc': { ms: 'RPG taktikal grid deterministik & peribahasa Melayu KOMSAS (15 pertempuran, dwibahasa BM & EN, 100% offline). Ditempatkan di halaman matang khusus di luar Laman Cilik — dijual berasingan RM14.90.', en: 'Deterministic grid tactical RPG & Malay KOMSAS literary proverbs (15 battles, bilingual BM & EN, 100% offline). Hosted on a dedicated mature page outside Laman Cilik — RM14.90 separately.', jawi: 'ار.ڤي.جي تكتيكل ڬريد دان ڤريبهاس ملايو KOMSAS (15 ڤرتمڤورن، دويبهاس BM دان EN). دجوال براسيڠن RM14.90 د هلامن خصوص رماج.' },
      'teen.btn': { ms: '⚔️ Buka Zon Remaja (/remaja/) →', en: '⚔️ Open Teen Zone (/remaja/) →', jawi: '⚔️ بوك زون رماج (/remaja/) →' },
      'parent.pill': { ms: '🔒 RUANG IBU BAPA · SOKONG PEMBANGUNAN DUNIA S.A.I', en: '🔒 PARENTS ZONE · SUPPORT DUNIA S.A.I', jawi: '🔒 رواڠ ايبو باڤ · سوكوڠ ڤمباڠونن دنيا S.A.I' },
      'parent.heading': { ms: 'Sokong & Dapatkan Lesen Keluarga — Bayar Sekali, Main Tanpa Iklan', en: 'Support & Unlock Family License — Pay Once, Play Ad-Free', jawi: 'سوكوڠ دان داڤتكن ليسين كلوارڬ — باير سكالي، ماءين تنڤا ايكلن' },
      'parent.sub': { ms: 'Semua 18 game & hab Laman Cilik boleh dicuba percuma dahulu. Jika anak seronok dan ibu bapa ingin buka versi penuh, pilih pakej di bawah, imbas QR DuitNow dan terus klik WhatsApp — mesej siap terisi automatik!', en: 'Try all 18 Laman Cilik apps free first. If your child loves them, pick a bundle below, scan DuitNow QR and tap WhatsApp — your message is pre-filled automatically!', jawi: 'سموا 18 ڬيم لامن چيليق بوليه دچوبا ڤرچوما دهولو. ڤيليه ڤاكيج د باوه، ايمبس كود QR DuitNow دان كليك WhatsApp.' },
      'trust.1.t': { ms: '100% Offline', en: '100% Offline', jawi: '100% لوار تالين' },
      'trust.1.s': { ms: 'Main tanpa Wi-Fi / data', en: 'Play without Wi-Fi or data', jawi: 'ماءين تنڤا Wi-Fi اتاو داتا' },
      'trust.2.t': { ms: 'Tiada Iklan · 0 Akaun', en: 'Zero Ads · 0 Accounts', jawi: 'تياد ايكلن · 0 اكاءون' },
      'trust.2.s': { ms: 'Selamat untuk anak kecil', en: 'Safe for young kids', jawi: 'سلامت اونتوق انق كچيل' },
      'trust.3.t': { ms: '1 Kod · 5 Peranti', en: '1 Code · 5 Devices', jawi: '1 كود · 5 ڤرنتي' },
      'trust.3.s': { ms: 'Bayar sekali, tiada bulanan', en: 'Pay once, no subscriptions', jawi: 'باير سكالي، تياد بولنن' },
      'trust.4.t': { ms: 'Katalog Semasa', en: 'Current Catalog', jawi: 'كاتالوڬ سماس' },
      'trust.4.s': { ms: '13 Disember 2026', en: '13 December 2026', jawi: '13 ديسيمبر 2026' },
      'ctrl.kid.t': { ms: '🛡️ Kunci Mod Kanak-Kanak (Zon Selamat + Pemasa Lembut)', en: '🛡️ Kids Safe-Zone Lock + Soft Screen-Time Timer', jawi: '🛡️ كونچي مود كانق-كانق (زون سلامت + ڤماسا لمبوت)' },
      'ctrl.kid.s': { ms: 'Aktifkan sebelum serahkan telefon/tablet kepada anak — menyembunyikan semua pautan luar (WhatsApp, bayaran) di belakang Pintu Ibu Bapa.', en: 'Turn on before handing the phone/tablet to your child — locks external links and checkout behind a dynamic Parental Gate.', jawi: 'اكتيفكن سبلوم سرهكن تيليفون كڤد انق — مڽمبوڽيكن سموا ڤاءوتن لوار د بلاكڠ ڤينتو ايبو باڤ.' },
      'ctrl.timer': { ms: 'Pemasa lembut:', en: 'Soft timer:', jawi: 'ڤماسا لمبوت:' },
      'ctrl.nolimit': { ms: 'Tiada Had', en: 'No Limit', jawi: 'تياد حد' },
      'ctrl.kid.btn': { ms: '🛡️ Kunci Mod Anak Sekarang', en: '🛡️ Lock Kids Mode Now', jawi: '🛡️ كونچي مود انق سكارڠ' },
      'ctrl.pin.save': { ms: 'Simpan PIN (Pilihan)', en: 'Save PIN (Optional)', jawi: 'سيمڤن ڤين (ڤيليهن)' },
      'ctrl.pin.default': { ms: 'Lalai: soalan darab dinamik (pilihan PIN untuk anak 9–12 thn)', en: 'Default: dynamic multiplication gate (optional PIN for ages 9–12)', jawi: 'لالاي: سوءالن ضرب ديناميك (ڤيليهن ڤين اونتوق انق 9–12 تاهون)' },
      'ctrl.vault.t': { ms: '💾 Sandaran & Pindah Kemajuan (Tanpa Akaun · PDPA A1727)', en: '💾 Backup & Transfer Progress (Account-Free · PDPA A1727)', jawi: '💾 سندرن دان ڤينده كماجوان (تنڤا اكاءون)' },
      'ctrl.vault.s': { ms: 'Eksport bintang, kemajuan permainan & lesen sebagai fail JSON luar talian — pindah antara telefon/tablet dengan 1 klik.', en: 'Export stars, progress & license as an offline JSON file — move across phones or tablets in 1 tap.', jawi: 'ايكسڤورت بينتڠ، كماجوان ڤرماءينن دان ليسين سباڬاي فايل JSON لوار تالين.' },
      'ctrl.vault.export': { ms: '📥 Muat Turun Sandaran (.json)', en: '📥 Download Backup (.json)', jawi: '📥 موات تورون سندرن (.json)' },
      'ctrl.vault.import': { ms: '📂 Pulihkan Fail', en: '📂 Restore File', jawi: '📂 ڤوليهكن فايل' },
      'ctrl.vault.status': { ms: 'Data disimpan setempat pada peranti ini sahaja.', en: 'Data stays stored locally on this device only.', jawi: 'داتا دسيمڤن ستمڤت ڤد ڤرنتي اين سهاج.' },
      'step1.title': { ms: 'Pilih pakej lesen, kombo atau pas cuti anda', en: 'Choose your license pack, combo or holiday pass', jawi: 'ڤيليه ڤاكيج ليسين، كومبو اتاو ڤس چوتي اندا' },
      'step2.pill': { ms: '🇲🇾 LANGKAH 2 · BAYAR DUITNOW QR', en: '🇲🇾 STEP 2 · PAY VIA DUITNOW QR', jawi: '🇲🇾 لڠكه 2 · باير DUITNOW QR' },
      'step2.caption': { ms: 'Tekan butang di atas untuk jana amaun unik sen supaya akses terbuka automatik sebaik anda selesai membayar.', en: 'Tap the button above to generate a unique sen amount so full access unlocks automatically right after payment.', jawi: 'تكن بوتڠ د اتس اونتوق جانا اماون اونيك سين سوڤايا اكسيس تربوك اوتوماتيك سلڤس باير.' },
      'step2.save': { ms: '📥 Simpan QR', en: '📥 Save QR', jawi: '📥 سيمڤن QR' },
      'step2.zoom': { ms: '🔍 Besarkan QR', en: '🔍 Enlarge QR', jawi: '🔍 بسركن QR' },
      'step3.label': { ms: 'LANGKAH 3 · MESEJ WHATSAPP SIAP TERISI', en: 'STEP 3 · PRE-FILLED WHATSAPP MESSAGE', jawi: 'لڠكه 3 · ميسيج WHATSAPP سياڤ ترايسي' },
      'step3.copy': { ms: '📋 Salin Mesej', en: '📋 Copy Message', jawi: '📋 سالين ميسيج' },
      'step3.havecode': { ms: 'Sudah ada kod?', en: 'Already have a code?', jawi: 'سوده اد كود؟' },
      'step3.pastecode': { ms: 'Tampal kod lesen di sini →', en: 'Paste license code here →', jawi: 'تمڤل كود ليسين د سيني →' },
      'step3.launcher': { ms: 'Buka Pelancar Apps ↗', en: 'Open App Launcher ↗', jawi: 'بوك ڤلنچر اڤس ↗' },
      'road.title': { ms: 'Peta Laluan Kurikulum Malaysia (Ikut Peringkat Umur Anak)', en: 'Malaysian Curriculum Roadmap (By Age Stage)', jawi: 'ڤتا لالوان كوريكولوم مليسيا (ايكوت ڤريڠكت عمور انق)' },
      'road.sub': { ms: 'Direka mengikut keupayaan motor & kognitif 3 peringkat perkembangan (KSPK Prasekolah, KSSR Tahap 1 & Tahap 2) bersama pedoman ejaan Jawi DBP.', en: 'Designed across 3 developmental stages (Preschool KSPK, Primary Level 1 & Level 2 KSSR) with official DBP Jawi spelling.', jawi: 'دريكا مڠيكوت كاوڤاياءن 3 ڤريڠكت ڤركمبڠن برسام ڤدومن ايجاءن جاوي د.ب.ڤ.' },
      'safe.title': { ms: 'Manifesto Zon Selamat Kanak-Kanak Malaysia 2026', en: 'Malaysia 2026 Child Safe-Zone Manifesto', jawi: 'مانيفيستو زون سلامت كانق-كانق مليسيا 2026' },
      'safe.link': { ms: 'Baca Dasar Privasi penuh →', en: 'Read full Privacy Policy →', jawi: 'باچ داسر ڤريۏاسي ڤنوه →' },
      'cara.title': { ms: 'Cara aktifkan kod lesen selepas bayar (kurang 2 minit)', en: 'How to activate your license code (under 2 minutes)', jawi: 'چارا اكتيفكن كود ليسين سلڤس باير (كورڠ 2 مينيت)' },
      'cara.sub': { ms: 'Tiada pendaftaran akaun atau kata laluan — kod lesen disimpan terus dalam pelayar peranti anak.', en: 'No accounts or passwords needed — your license code stays saved right inside the device browser.', jawi: 'تياد ڤندفترن اكاءون اتاو كات لالوان — كود ليسين دسيمڤن تروس دالم ڤلاير ڤرنتي انق.' },
      'compare.title': { ms: 'Mengapa ibu bapa Malaysia memilih DUNIA S.A.I', en: 'Why Malaysian parents choose DUNIA S.A.I', jawi: 'مڠاڤ ايبو باڤ مليسيا مميليه دنيا S.A.I' },
      'soon.title': { ms: 'Akan datang 2027 — daftar minat percuma', en: 'Coming in 2027 — free waitlist', jawi: 'اكن داتڠ 2027 — دفتر مينت ڤرچوما' },
      'soon.sub': { ms: 'Permainan baharu yang sedang dibangunkan hasil kajian ibu bapa & guru Malaysia.', en: 'Upcoming learning games built from research with Malaysian parents & teachers.', jawi: 'ڤرماءينن بهارو يڠ سدڠ دباڠونكن حاصيل كاجين ايبو باڤ دان ڬورو مليسيا.' },
      'faq.title': { ms: 'Soalan lazim ibu bapa', en: 'Parent FAQ', jawi: 'سوءالن لازيم ايبو باڤ' },
      'footer.quick': { ms: 'Pautan Pantas', en: 'Quick Links', jawi: 'ڤاءوتن ڤنتس' },
      'footer.contact': { ms: 'Hubungi & Ekosistem', en: 'Contact & Ecosystem', jawi: 'هوبوڠي دان ايكوسيستم' },
      'modal.trial': { ms: 'Demo Percuma', en: 'Free Demo', jawi: 'ديمو ڤرچوما' },
      'modal.price': { ms: 'Harga Versi Penuh', en: 'Full Version Price', jawi: 'هرڬ ۏرسي ڤنوه' },
      'modal.size': { ms: 'Saiz Offline', en: 'Offline Size', jawi: 'ساءيز لوار تالين' },
      'modal.bundle': { ms: 'Status Pakej', en: 'Bundle Status', jawi: 'ستاتوس ڤاكيج' },
      'dock.home': { ms: 'Utama', en: 'Home', jawi: 'اوتام' },
      'dock.catalog': { ms: 'Katalog', en: 'Games', jawi: 'كاتالوڬ' },
      'dock.bundle': { ms: 'Pakej', en: 'Bundles', jawi: 'ڤاكيج' },
      'dock.parent': { ms: 'Ibu Bapa', en: 'Parents', jawi: 'ايبو باڤ' }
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
      const curLang = window.DSI18n ? window.DSI18n.getState().uiLang : 'ms';
      if (statusEl) {
        if (curLang === 'en') {
          statusEl.textContent = `${shown} of ${cards.length} games`;
        } else if (curLang === 'jawi') {
          statusEl.innerHTML = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${shown} درڤد ${cards.length} ڬيم</bdi>`;
        } else {
          statusEl.textContent = `${shown} daripada ${cards.length} game`;
        }
      }
      if (emptyMsg) emptyMsg.hidden = shown > 0;
    }

    function applyCardsLang() {
      const lang = window.DSI18n ? window.DSI18n.getState().uiLang : 'ms';
      const byId = new Map(GAMES.map(g => [g.id, g]));

      cards.forEach(card => {
        const infoBtn = card.querySelector('[data-info-id]');
        const id = infoBtn ? infoBtn.getAttribute('data-info-id') : '';
        const g = byId.get(id);
        if (!g) return;

        const titleEl = card.querySelector('.card-banner h3');
        const badgeEl = card.querySelector('.card-badge-price');
        const ageEl = card.querySelector('.pill-age');
        const subjEl = card.querySelector('.pill-subj');
        const trialEl = card.querySelector('.card-trial-txt');
        const noticeEl = card.querySelector('.card-room-notice');
        const playEl = card.querySelector('.btn-play-3d');

        if (titleEl) {
          if (lang === 'jawi' && g.nameJawi) {
            titleEl.innerHTML = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.nameJawi}</bdi>`;
          } else {
            titleEl.textContent = lang === 'en' ? (g.nameEn || g.name) : g.name;
          }
        }
        if (badgeEl) {
          if (g.free) {
            badgeEl.innerHTML = lang === 'jawi'
              ? '<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">ڤرچوما</bdi>'
              : (lang === 'en' ? 'FREE' : 'PERCUMA');
          } else if (g.id === 'street-venture') {
            badgeEl.innerHTML = lang === 'jawi'
              ? '<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">بونوس ڬراي</bdi>'
              : (lang === 'en' ? 'Free Bonus' : 'Bonus Gerai');
          }
        }
        if (ageEl) {
          ageEl.innerHTML = lang === 'jawi'
            ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.ageJawi}</bdi>`
            : (lang === 'en' ? g.ageEn : g.ageText);
        }
        if (subjEl) {
          subjEl.innerHTML = lang === 'jawi'
            ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.subjJawi}</bdi>`
            : (lang === 'en' ? g.subjEn : g.subject);
        }
        if (trialEl) {
          trialEl.innerHTML = lang === 'jawi'
            ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.trialJawi}</bdi>`
            : (lang === 'en' ? g.trialEn : g.trialCard);
        }
        if (noticeEl && g.notice) {
          noticeEl.innerHTML = lang === 'jawi'
            ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.noticeJawi || g.notice}</bdi>`
            : (lang === 'en' ? (g.noticeEn || g.notice) : g.notice);
        }
        if (playEl) {
          playEl.innerHTML = lang === 'jawi'
            ? '<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">▶ ماءين!</bdi>'
            : (lang === 'en' ? '▶ PLAY!' : '▶ MAIN!');
        }
      });

      applyFilters();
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
        const c = 11 + Math.floor(Math.random() * 14); // 11..24
        const add = Math.random() >= 0.4;
        expectedGateAnswer = String(add ? (a * b + c) : (a * b - c));
        if (gateDesc) gateDesc.textContent = 'Pintu Keselamatan Ibu Bapa — selesaikan pengiraan dua langkah ini (atau tetapkan PIN 4-digit untuk anak 9–12 thn):';
        if (gateQuestion) gateQuestion.textContent = `(${a} × ${b}) ${add ? '+' : '−'} ${c} = ?`;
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

    // ---------- 4. Live Founders Counter + Sangga-Style Instant DuitNow QR Unique-Sen + WhatsApp Hub ----------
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
    const qrSelectedTitle = document.getElementById('qr-selected-title');
    const qrSelectedMeta = document.getElementById('qr-selected-meta');
    const qrReadyView = document.getElementById('qr-ready-view');
    const qrPayView = document.getElementById('qr-pay-view');
    const qrSuccessView = document.getElementById('qr-success-view');
    const qrStartBtn = document.getElementById('qr-start-btn');
    const qrStatusMsg = document.getElementById('qr-status-msg');
    const waSecondaryDetails = document.getElementById('wa-secondary-details');
    const waPreviewText = document.getElementById('wa-preview-text');
    const waSendBtn = document.getElementById('wa-send-btn');
    const waCopyBtn = document.getElementById('wa-copy-btn');

    let selectedPlan = 'semua';
    let selectedPayStatus = 'sudah';
    let selectedInqTopic = 'cadangan';
    let selectedTipRM = 0;

    // Persist affiliate ?ref=<code> across visits for 20% promoter attribution
    let savedAffCode = '';
    try {
      const refParam = new URLSearchParams(location.search).get('ref');
      if (refParam && /^[A-Za-z0-9_-]{2,24}$/.test(refParam.trim())) {
        savedAffCode = refParam.trim().toUpperCase();
        localStorage.setItem('ds_aff_ref', savedAffCode);
      } else {
        savedAffCode = localStorage.getItem('ds_aff_ref') || '';
      }
    } catch (_) {}

    function setQrMsg(text, cls) {
      if (!qrStatusMsg) return;
      if (!text) {
        qrStatusMsg.hidden = true;
        qrStatusMsg.className = 'ds-qr-msg';
        qrStatusMsg.textContent = '';
        return;
      }
      qrStatusMsg.hidden = false;
      qrStatusMsg.className = 'ds-qr-msg ' + (cls || 'is-warn');
      qrStatusMsg.textContent = text;
    }

    function calcCustomSelection() {
      const picked = customCbs.filter(cb => cb.checked);
      const slots = picked.map(cb => Number(cb.getAttribute('data-slot'))).filter(Boolean);
      const hasSlot11 = slots.includes(11);
      const hasSlot12 = slots.includes(12);
      const baseAmount = picked.reduce((sum, cb) => {
        const slot = Number(cb.getAttribute('data-slot'));
        const price = parseFloat(cb.getAttribute('data-game-price') || '0');
        // Avoid double-charging Robot Rumble 2D (RM9.90) when Robot Rumble 2D+3D (RM19.90) is also checked
        if (slot === 12 && hasSlot11) return sum + Math.max(0, price - 9.9);
        return sum + price;
      }, 0);
      return {
        picked,
        slots: hasSlot12 && !hasSlot11 ? [...slots, 11] : slots,
        baseAmount: Math.round(baseAmount * 100) / 100
      };
    }

    function applyLiveCatalogUI() {
      const f = liveCatalog.foundersActive;
      const rem = liveCatalog.foundersRemaining;
      const lim = liveCatalog.foundersLimit || 49;
      const hol = liveCatalog.schoolHolidayPromo;

      const fPill = document.getElementById('founders-live-pill');
      const fText = document.getElementById('founders-live-text');
      const fCount = document.getElementById('founders-live-count');
      if (fPill && fText && fCount) {
        fPill.classList.toggle('is-soldout', !f);
        if (f) {
          fText.innerHTML = `🔥 <b>Harga Pengasas RM50</b> (terhad ${lim} pembeli pertama — harga biasa <b>RM80</b> selepas slot habis)`;
          fCount.textContent = `Baki ${rem}/${lim} Slot`;
        } else {
          fText.innerHTML = '🏆 <b>Harga Semasa RM80</b> — Kesemua 12 Game Laman Cilik (+ bonus Street Venture · 5 peranti)';
          fCount.textContent = 'Kuota Pengasas Penuh';
        }
      }

      const hText = document.getElementById('holiday-live-text');
      const hBadge = document.getElementById('holiday-live-badge');
      if (hText && hBadge) {
        if (hol) {
          hText.innerHTML = '🎉 <b>Promo Cuti Sekolah:</b> Pas RM10 kini <b>7 Hari Penuh</b> (asal 48 jam selepas 10 Jan 2027)';
          hBadge.textContent = 'RM10 · 7 Hari';
        } else {
          hText.innerHTML = '⚡ <b>Pas Kilat 48 Jam (RM10):</b> Cuba kesemua 12 game penuh di 1 peranti selama 2 hari!';
          hBadge.textContent = 'RM10 · 48 Jam';
        }
      }

      const sTag = document.getElementById('plan-semua-tag');
      const sPrice = document.getElementById('plan-semua-price');
      if (sTag) sTag.textContent = f
        ? `🔥 HARGA PENGASAS · BAKI ${rem}/${lim} SLOT (SELEPAS INI RM80)`
        : '🏆 PALING POPULAR · JIMAT RM49 (NILAI ASAL RM129)';
      if (sPrice) sPrice.innerHTML = f ? '<s>RM80</s>RM50' : '<s>RM129</s>RM80';

      const cTag = document.getElementById('plan-cilik-tag');
      const cPrice = document.getElementById('plan-cilik-price');
      if (cTag) cTag.textContent = f
        ? '🌟 KOMBO BERBALOI · JIMAT RM89.90 (HARGA BIASA RM99)'
        : '🌟 KOMBO BERBALOI · JIMAT RM59.90';
      if (cPrice) cPrice.innerHTML = f ? '<s>RM99</s>RM69' : '<s>RM158.90</s>RM99';

      const kTag = document.getElementById('plan-keluarga-tag');
      const kPrice = document.getElementById('plan-keluarga-price');
      if (kTag) kTag.textContent = f
        ? '👑 SEMUA EKOSISTEM 4–17 THN · JIMAT RM94.80 (HARGA BIASA RM109)'
        : '👑 SEMUA EKOSISTEM 4–17 THN · JIMAT RM64.80';
      if (kPrice) kPrice.innerHTML = f ? '<s>RM109</s>RM79' : '<s>RM173.80</s>RM109';

      const pTag = document.getElementById('plan-cuti-tag');
      const pTitle = document.getElementById('plan-cuti-title');
      const pDesc = document.getElementById('plan-cuti-desc');
      if (pTag) pTag.textContent = hol ? '🎉 PROMO CUTI SEKOLAH · 7 HARI PENUH (ASAL 48 JAM)' : '⚡ CUBA PANTAS · 48 JAM (2 HARI)';
      if (pTitle) pTitle.textContent = hol ? '⚡ Pas Promo Cuti Sekolah 7 Hari (Semua 12 Game)' : '⚡ Pas Kilat 48 Jam (Semua 12 Game)';
      if (pDesc) pDesc.innerHTML = hol
        ? 'Cuba kesemua 12 game penuh Laman Cilik sepanjang <b>1 minggu (7 hari)</b> di 1 peranti · tempoh bermula saat kod diaktifkan (kembali 48 jam selepas 10 Jan 2027).'
        : 'Cuba kesemua 12 game penuh Laman Cilik selama <b>48 jam (2 hari)</b> di 1 peranti · tempoh bermula saat kod diaktifkan.';

      if (switchBundleBtn) switchBundleBtn.textContent = f ? 'Tukar ke Pakej Lengkap RM50' : 'Tukar ke Pakej Lengkap RM80';
      updateOrderHub();
    }

    function showQrReadyView(clearDraft) {
      if (clearDraft && window.DSCloud) window.DSCloud.saveQrDraft('main', null);
      if (qrPayView) qrPayView.hidden = true;
      if (qrSuccessView) qrSuccessView.hidden = true;
      if (qrReadyView) qrReadyView.hidden = selectedPlan === 'tanya';
      setQrMsg('', '');
    }

    function renderQrSuccess(code, isProvisional, orderId, planName) {
      if (qrReadyView) qrReadyView.hidden = true;
      if (qrPayView) qrPayView.hidden = true;
      if (!qrSuccessView) return;
      qrSuccessView.hidden = false;
      setQrMsg('', '');
      const statusCopy = isProvisional
        ? 'Akses serta-merta (24 jam ehsan) sudah aktif pada peranti ini sementara resit QR anda disemak oleh admin. Sebaik disahkan, lesen anda dinaik taraf kepada akses penuh kekal (5 peranti) secara automatik!'
        : 'Bayaran anda telah disahkan oleh admin dan akses penuh anda kini aktif sepenuhnya (100% offline selepas ini)!';
      qrSuccessView.innerHTML =
        `<div class="ds-qr-success-card">` +
          `<h4>🎉 Akses Penuh Telah Dibuka!</h4>` +
          `<p style="margin:0 0 8px;font-size:12.8px;color:#065f46;line-height:1.45">${statusCopy}</p>` +
          `<div style="font-size:12.5px;color:#065f46;font-weight:700">${escHtml(planName || '')}</div>` +
          `<div class="ds-qr-code-pill" id="qr-suc-code">${escHtml(code)}</div>` +
          `<p style="margin:2px 0 10px;font-size:11.8px;color:#065f46">Simpan kod pendek di atas untuk digunakan pada peranti keluarga lain di <b>/app/#lesen</b>.</p>` +
          `<div style="display:grid;gap:8px">` +
            `<a class="btn btn-play-3d" href="/app/">▶ Buka Pelancar &amp; Main Sekarang (/app/) →</a>` +
            `<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">` +
              `<button type="button" class="btn btn-outline btn-sm" id="qr-suc-copy">📋 Salin Kod</button>` +
              (isProvisional && orderId
                ? `<button type="button" class="btn btn-outline btn-sm" id="qr-suc-check">🔄 Semak Status</button>`
                : `<button type="button" class="btn btn-outline btn-sm" id="qr-suc-new">← Beli Pelan Lain</button>`) +
            `</div>` +
            (isProvisional && orderId ? `<button type="button" class="btn btn-outline btn-sm" id="qr-suc-new">← Buat Pesanan Baharu</button>` : '') +
          `</div>` +
        `</div>`;

      const cpBtn = document.getElementById('qr-suc-copy');
      if (cpBtn) {
        cpBtn.addEventListener('click', () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).then(() => {
              cpBtn.textContent = '✓ Kod Disalin!';
              setTimeout(() => { cpBtn.textContent = '📋 Salin Kod'; }, 1600);
            }).catch(() => {});
          }
        });
      }
      const newBtn = document.getElementById('qr-suc-new');
      if (newBtn) newBtn.addEventListener('click', () => { showQrReadyView(true); updateOrderHub(); });

      const chkBtn = document.getElementById('qr-suc-check');
      if (chkBtn && orderId && window.DSCloud) {
        chkBtn.addEventListener('click', async () => {
          chkBtn.disabled = true;
          setQrMsg('Menyemak status pengesahan dengan pelayan...', 'is-warn');
          try {
            const st = await window.DSCloud.checkQrStatus(orderId);
            if (st.status === 'approved' && st.code) {
              const act = await window.DSCloud.activateCode(st.code);
              if (act && act.ok) {
                window.DSCloud.saveQrDraft('main', null);
                renderQrSuccess(st.code, false, null, st.planName || planName);
              } else {
                setQrMsg((act && act.message) || 'Bayaran disahkan, namun gagal menyegerak token pada peranti ini. Cuba tampal kod di /app/#lesen.', 'is-warn');
              }
              return;
            }
            if (st.status === 'rejected') {
              window.DSCloud.saveQrDraft('main', null);
              window.DSCloud.removeCodeLocal(code);
              showQrReadyView(true);
              setQrMsg(`Pesanan #${orderId} tidak dapat disahkan kerana tiada kemasukan bayaran ditemui.`, 'is-err');
              return;
            }
            setQrMsg('Masih menunggu semakan admin. Permainan kekal terbuka sementara waktu — anda boleh terus main!', 'is-ok');
          } catch (_) {
            setQrMsg('Tiada sambungan ke pelayan buat masa ini.', 'is-warn');
          } finally {
            chkBtn.disabled = false;
          }
        });
      }
    }

    function renderQrPendingVerify(draft) {
      if (qrReadyView) qrReadyView.hidden = true;
      if (qrPayView) qrPayView.hidden = true;
      if (!qrSuccessView || !draft) return;
      qrSuccessView.hidden = false;
      setQrMsg('', '');
      qrSuccessView.innerHTML =
        `<div class="ds-qr-success-card" style="background:#fffbeb;border-color:#facc15">` +
          `<h4 style="color:#92400e">⏳ Bukti Bayaran Diterima · #${escHtml(draft.orderId)}</h4>` +
          `<p style="margin:0 0 10px;font-size:12.8px;color:#78350f;line-height:1.45">Maklumat bayaran <b>RM ${escHtml(draft.amountFormatted || '')}</b> (${escHtml(draft.planName || draft.planId)}) sedang disemak oleh admin. Sebaik disahkan, tekan <b>Semak Status</b> di bawah untuk mengaktifkan kod lesen anda secara automatik.</p>` +
          `<div style="display:grid;gap:8px">` +
            `<button type="button" class="btn btn-play-3d" id="qr-pend-check">🔄 Semak Status Pengesahan</button>` +
            `<button type="button" class="btn btn-outline btn-sm" id="qr-pend-new">← Tukar Pelan / Pesanan Baharu</button>` +
          `</div>` +
        `</div>`;

      const chkBtn = document.getElementById('qr-pend-check');
      if (chkBtn && window.DSCloud) {
        chkBtn.addEventListener('click', async () => {
          chkBtn.disabled = true;
          setQrMsg('Menyemak status pengesahan dengan pelayan...', 'is-warn');
          try {
            const st = await window.DSCloud.checkQrStatus(draft.orderId);
            if (st.status === 'approved' && st.code) {
              const act = await window.DSCloud.activateCode(st.code);
              if (act && act.ok) {
                window.DSCloud.saveQrDraft('main', null);
                renderQrSuccess(st.code, false, null, st.planName || draft.planName);
              } else {
                setQrMsg((act && act.message) || 'Bayaran disahkan, namun gagal mengaktifkan kod pada peranti ini.', 'is-warn');
              }
              return;
            }
            if (st.status === 'rejected') {
              showQrReadyView(true);
              setQrMsg(`Pesanan #${draft.orderId} tidak dapat disahkan kerana tiada kemasukan bayaran ditemui.`, 'is-err');
              return;
            }
            setQrMsg('Masih menunggu semakan admin. Cuba tekan Semak Status semula sebentar lagi.', 'is-warn');
          } catch (_) {
            setQrMsg('Tiada sambungan ke pelayan buat masa ini.', 'is-warn');
          } finally {
            chkBtn.disabled = false;
          }
        });
      }
      const newBtn = document.getElementById('qr-pend-new');
      if (newBtn) newBtn.addEventListener('click', () => { showQrReadyView(true); updateOrderHub(); });
    }

    function renderQrPayView(draft) {
      if (!qrPayView || !draft) return;
      if (qrReadyView) qrReadyView.hidden = true;
      if (qrSuccessView) qrSuccessView.hidden = true;
      qrPayView.hidden = false;
      setQrMsg('', '');

      if (draft.status === 'pending_verify') {
        if (draft.code) renderQrSuccess(draft.code, true, draft.orderId, draft.planName);
        else renderQrPendingVerify(draft);
        return;
      }

      const amt = draft.amountFormatted || '0.00';
      const recip = draft.recipientName || liveCatalog.recipientName;
      const bank = draft.bankName || liveCatalog.bankName;
      const defaultPayer = draft.payerName || (parentNameInput ? parentNameInput.value.trim() : '');

      if (qrAmountBadge) qrAmountBadge.textContent = `RM ${amt}`;
      if (qrZoomAmount) qrZoomAmount.textContent = `Amaun tepat untuk dibayar: RM ${amt}`;

      qrPayView.innerHTML =
        `<div class="ds-qr-recip">Penerima Sah: ${escHtml(recip)} · ${escHtml(bank)}</div>` +
        `<div class="ds-qr-amt-box">` +
          `<span class="ds-qr-amt-label">AMAUN TEPAT UNTUK DIBAYAR (NO. RUJUKAN #${escHtml(draft.orderId)})</span>` +
          `<div class="ds-qr-amt-row">` +
            `<span class="ds-qr-amt-val">RM ${escHtml(amt)}</span>` +
            `<button type="button" class="btn btn-outline btn-sm" id="qr-copy-amt-btn">📋 Salin ${escHtml(amt)}</button>` +
          `</div>` +
          `<div style="font-size:11.8px;color:#854d0e;font-weight:700;margin-top:3px">${escHtml(draft.planName || draft.planId)}</div>` +
        `</div>` +
        `<div class="qr-frame" style="padding:10px;margin-bottom:8px">` +
          `<img src="/img/duitnow-qr.png?v=maybank1" alt="DuitNow QR Maybank rasmi DUNIA S.A.I" width="210" height="284" style="width:min(210px,100%);height:auto">` +
        `</div>` +
        `<div class="qr-btn-row" style="margin-bottom:8px">` +
          `<a class="btn btn-duitnow btn-sm" href="/img/duitnow-qr.png?v=maybank1" download="DuitNow-QR-Maybank-DUNIA-SAI.png">📥 Simpan QR</a>` +
          `<button type="button" class="btn btn-outline btn-sm" id="qr-pay-zoom-btn">🔍 Besarkan QR</button>` +
        `</div>` +
        `<div class="ds-qr-guide"><b>Panduan 1 Telefon:</b> Tekan <i>Simpan QR</i> → buka MAE / TNG / CIMB / bank anda → pilih <i>Scan from Gallery</i> → masukkan amaun tepat termasuk sen (<b>RM ${escHtml(amt)}</b>) supaya sistem mengecam bayaran anda.</div>` +
        `<div class="ds-qr-claim-form">` +
          `<label>Nama Pembayar / Nama pada Resit<input type="text" id="qr-payer-name" placeholder="cth: Siti Aminah" autocomplete="name" value="${escHtml(defaultPayer)}"></label>` +
          `<label>No. Rujukan Resit / Masa Bayaran<input type="text" id="qr-payment-ref" placeholder="cth: MAE 839201 / 9:15 mlm" autocomplete="off" value="${escHtml(draft.paymentRef || '')}"></label>` +
          `<button type="button" class="btn btn-play-3d" id="qr-claim-btn" style="width:100%;min-height:48px">✅ Saya Sudah Bayar RM ${escHtml(amt)} — Aktifkan Sekarang</button>` +
          `<button type="button" class="btn btn-outline btn-sm" id="qr-change-plan-btn">← Tukar Pelan / Batal Pesanan</button>` +
        `</div>`;

      const copyAmtBtn = document.getElementById('qr-copy-amt-btn');
      if (copyAmtBtn) {
        copyAmtBtn.addEventListener('click', () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(amt).then(() => {
              copyAmtBtn.textContent = `✓ ${amt} Disalin`;
              setTimeout(() => { copyAmtBtn.textContent = `📋 Salin ${amt}`; }, 1600);
            }).catch(() => {});
          }
        });
      }
      const payZoomBtn = document.getElementById('qr-pay-zoom-btn');
      if (payZoomBtn) {
        payZoomBtn.addEventListener('click', () => {
          const qb = document.getElementById('qr-modal-backdrop');
          if (qb) qb.hidden = false;
        });
      }
      const changeBtn = document.getElementById('qr-change-plan-btn');
      if (changeBtn) {
        changeBtn.addEventListener('click', () => {
          showQrReadyView(true);
          updateOrderHub();
        });
      }

      const payerInp = document.getElementById('qr-payer-name');
      const refInp = document.getElementById('qr-payment-ref');
      if (payerInp) {
        payerInp.addEventListener('input', () => {
          draft.payerName = payerInp.value;
          if (window.DSCloud) window.DSCloud.saveQrDraft('main', draft);
        });
      }
      if (refInp) {
        refInp.addEventListener('input', () => {
          draft.paymentRef = refInp.value;
          if (window.DSCloud) window.DSCloud.saveQrDraft('main', draft);
        });
      }

      const claimBtn = document.getElementById('qr-claim-btn');
      if (claimBtn && window.DSCloud) {
        claimBtn.addEventListener('click', async () => {
          const payer = (payerInp ? payerInp.value : '').trim();
          const ref = (refInp ? refInp.value : '').trim();
          if (payer.length < 2) {
            setQrMsg('Sila masukkan Nama Pembayar (sekurang-kurangnya 2 aksara).', 'is-err');
            if (payerInp) payerInp.focus();
            return;
          }
          if (ref.length < 3) {
            setQrMsg('Sila masukkan No. Rujukan Resit atau masa bayaran (sekurang-kurangnya 3 aksara, cth: MAE 839201).', 'is-err');
            if (refInp) refInp.focus();
            return;
          }
          claimBtn.disabled = true;
          claimBtn.textContent = '⏳ Mengaktifkan akses anda...';
          setQrMsg('', '');
          try {
            const res = await window.DSCloud.claimQrOrder({
              orderId: draft.orderId,
              payerName: payer,
              paymentRef: ref
            });
            draft.status = 'pending_verify';
            draft.code = res.code || null;
            draft.payerName = payer;
            draft.paymentRef = ref;
            window.DSCloud.saveQrDraft('main', draft);
            if (res.optimistic && res.code) {
              renderQrSuccess(res.code, true, draft.orderId, draft.planName);
            } else {
              renderQrPendingVerify(draft);
            }
          } catch (err) {
            setQrMsg(err.message || 'Gagal mengesahkan bayaran. Sila cuba lagi atau hubungi WhatsApp 011-3786 5789.', 'is-err');
            claimBtn.disabled = false;
            claimBtn.textContent = `✅ Saya Sudah Bayar RM ${amt} — Aktifkan Sekarang`;
          }
        });
      }
    }

    function updateOrderHub() {
      planBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-plan-id') === selectedPlan)));
      payStatusBtns.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-pay-status') === selectedPayStatus)));
      inqChips.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-inq-topic') === selectedInqTopic)));
      tipChips.forEach(b => b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-tip-rm')) === selectedTipRM)));

      const isInquiryOnly = selectedPlan === 'tanya';
      if (customBox) customBox.hidden = selectedPlan !== 'custom';
      if (inquiryBox) inquiryBox.hidden = !isInquiryOnly;
      if (tipBox) tipBox.hidden = isInquiryOnly;
      if (waSecondaryDetails && isInquiryOnly) waSecondaryDetails.open = true;

      const pName = parentNameInput ? parentNameInput.value.trim() : '';
      const cAge = childAgeInput ? childAgeInput.value.trim() : '';

      let baseAmount = 0;
      let amountLabel = liveCatalog.foundersActive ? 'RM50' : 'RM80';
      let itemLine = '';
      let summaryTitle = '';
      let summaryMeta = '';

      if (selectedPlan === 'custom') {
        const custom = calcCustomSelection();
        baseAmount = custom.baseAmount;
        const names = custom.picked.map(cb => cb.getAttribute('data-game-name'));
        if (custom.picked.length === 0) {
          amountLabel = selectedTipRM > 0 ? formatRM(selectedTipRM) : 'Pilih Game';
          itemLine = 'game pilihan berasingan (saya ingin senaraikan game yang sesuai)';
          summaryTitle = 'Pilih sekurang-kurangnya 1 game di sebelah kiri';
          summaryMeta = 'Tandakan game yang dimahukan untuk jana amaun tepat.';
        } else {
          amountLabel = formatRM(baseAmount + selectedTipRM);
          itemLine = `${custom.picked.length} game pilihan (${names.join(', ')}) — ${formatRM(baseAmount)}`;
          summaryTitle = `Pilihan Tersuai (${custom.picked.length} Game)`;
          summaryMeta = `5 peranti sekeluarga · ${names.slice(0, 3).join(', ')}${names.length > 3 ? '…' : ''}`;
        }
        if (customNudge) {
          const bundlePrice = liveCatalog.foundersActive ? 50 : 80;
          const bundleThreshold = liveCatalog.foundersActive ? 40 : 65;
          const hasSlot11InBundle = custom.slots.includes(11);
          const bundleEligibleAmount = custom.picked
            .filter(cb => cb.getAttribute('data-outside-bundle') !== 'true')
            .reduce((sum, cb) => {
              const slot = Number(cb.getAttribute('data-slot'));
              const price = parseFloat(cb.getAttribute('data-game-price') || '0');
              if (slot === 12 && hasSlot11InBundle) return sum + Math.max(0, price - 9.9);
              return sum + price;
            }, 0);
          customNudge.hidden = bundleEligibleAmount < bundleThreshold;
          if (bundleEligibleAmount >= bundleThreshold) {
            const msgEl = document.getElementById('nudge-copy');
            if (msgEl) {
              msgEl.innerHTML = `💡 Pilihan game anda sudah berjumlah <b>${formatRM(bundleEligibleAmount)}</b> — lebih berbaloi ambil <b>Pakej Lengkap RM${bundlePrice}</b> untuk buka kesemua 12 game Laman Cilik (+ bonus Street Venture)!`;
            }
          }
        }
      } else if (isInquiryOnly) {
        amountLabel = 'Pertanyaan';
      } else {
        const plan = getPlanMeta(selectedPlan);
        baseAmount = plan.amount;
        amountLabel = formatRM(baseAmount + selectedTipRM);
        itemLine = `${plan.label} (${formatRM(baseAmount)})`;
        summaryTitle = plan.label;
        summaryMeta = plan.meta;
      }

      const activePayVisible = qrPayView && !qrPayView.hidden;
      const activeSucVisible = qrSuccessView && !qrSuccessView.hidden;
      if (qrReadyView && !activePayVisible && !activeSucVisible) {
        qrReadyView.hidden = isInquiryOnly;
      }
      if (!activePayVisible && !activeSucVisible) {
        if (qrAmountBadge) qrAmountBadge.textContent = isInquiryOnly ? 'Pertanyaan Percuma' : amountLabel;
        if (qrZoomAmount) qrZoomAmount.textContent = isInquiryOnly ? 'QR DuitNow DUNIA S.A.I' : `Jumlah pilihan anda: ${amountLabel}`;
      }
      if (qrSelectedTitle) qrSelectedTitle.textContent = summaryTitle;
      if (qrSelectedMeta) qrSelectedMeta.textContent = summaryMeta;
      if (qrStartBtn) {
        const disabledCustom = selectedPlan === 'custom' && calcCustomSelection().picked.length === 0;
        qrStartBtn.disabled = disabledCustom;
        qrStartBtn.textContent = disabledCustom
          ? 'Tandakan Game Dahulu di Sebelah Kiri'
          : `⚡ Bayar Guna DuitNow QR (${amountLabel}) — Aktif Serta-merta`;
      }

      let msg = 'Salam DUNIA S.A.I (Santai Asah Ilmu),';
      if (pName) msg += ` saya ${pName}.`;

      if (isInquiryOnly) {
        msg += `\n\n${INQUIRY_TOPICS[selectedInqTopic] || INQUIRY_TOPICS.cadangan}`;
      } else if (selectedPayStatus === 'sudah') {
        msg += `\n\nSaya telah membuat bayaran ${amountLabel} melalui DuitNow QR untuk:\n• ${itemLine}`;
        if (selectedTipRM > 0) msg += `\n• Tambahan sukarela Tabung Game Baharu: +RM${selectedTipRM}`;
        msg += '\n\nSaya akan lampirkan resit bayaran di sini untuk dapatkan kod lesen.';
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

    if (qrStartBtn && window.DSCloud) {
      qrStartBtn.addEventListener('click', async () => {
        if (selectedPlan === 'tanya') return;
        const tipSen = Math.max(0, Math.round(selectedTipRM * 100));
        const payload = { tipSen };
        if (savedAffCode) payload.affCode = savedAffCode;

        if (selectedPlan === 'custom') {
          const custom = calcCustomSelection();
          if (!custom.slots.length) {
            setQrMsg('Sila tandakan sekurang-kurangnya 1 permainan dahulu.', 'is-err');
            return;
          }
          payload.planId = 'custom_mix';
          payload.customGames = custom.slots;
        } else {
          payload.planId = getPlanMeta(selectedPlan).apiId;
        }

        qrStartBtn.disabled = true;
        qrStartBtn.textContent = '⏳ Menjana amaun unik DuitNow QR...';
        setQrMsg('', '');
        try {
          const order = await window.DSCloud.createQrOrder(payload);
          const draft = {
            orderId: order.orderId,
            planId: order.planId,
            planName: order.planName,
            uniqueSen: order.uniqueSen,
            amountFormatted: order.amountFormatted,
            recipientName: order.recipientName,
            bankName: order.bankName,
            status: 'awaiting_payment',
            payerName: parentNameInput ? parentNameInput.value.trim() : '',
            paymentRef: ''
          };
          window.DSCloud.saveQrDraft('main', draft);
          renderQrPayView(draft);
        } catch (err) {
          if (err && (err.code === 'FOUNDERS_SOLD_OUT' || err.status === 409)) {
            window.DSCloud.fetchCatalog().then(cat => {
              if (!cat) return;
              liveCatalog = Object.assign(liveCatalog, {
                foundersActive: Boolean(cat.foundersActive),
                foundersSold: Number(cat.foundersSold || 0),
                foundersRemaining: Number(cat.foundersRemaining || 0),
                foundersLimit: Number(cat.foundersLimit || 49),
                schoolHolidayPromo: Boolean(cat.schoolHolidayPromo)
              });
              applyLiveCatalogUI();
            }).catch(() => {});
          }
          setQrMsg(err.message || 'Gagal menghubungi pelayan DuitNow QR. Anda masih boleh bayar & hantar resit melalui WhatsApp di bawah.', 'is-err');
          if (waSecondaryDetails) waSecondaryDetails.open = true;
          updateOrderHub();
        }
      });
    }

    planBtns.forEach(btn => btn.addEventListener('click', () => {
      selectedPlan = btn.getAttribute('data-plan-id') || 'semua';
      showQrReadyView(false);
      updateOrderHub();
    }));
    payStatusBtns.forEach(btn => btn.addEventListener('click', () => { selectedPayStatus = btn.getAttribute('data-pay-status') || 'sudah'; updateOrderHub(); }));
    inqChips.forEach(btn => btn.addEventListener('click', () => { selectedInqTopic = btn.getAttribute('data-inq-topic') || 'cadangan'; updateOrderHub(); }));
    tipChips.forEach(btn => btn.addEventListener('click', () => { selectedTipRM = parseInt(btn.getAttribute('data-tip-rm') || '0', 10); updateOrderHub(); }));
    customCbs.forEach(cb => cb.addEventListener('change', updateOrderHub));
    if (parentNameInput) parentNameInput.addEventListener('input', updateOrderHub);
    if (childAgeInput) childAgeInput.addEventListener('input', updateOrderHub);
    if (switchBundleBtn) switchBundleBtn.addEventListener('click', () => { selectedPlan = 'semua'; showQrReadyView(false); updateOrderHub(); });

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

    // Restore any unfinished DuitNow QR order draft (e.g., returning from banking app)
    applyLiveCatalogUI();
    if (window.DSCloud) {
      const existingDraft = window.DSCloud.readQrDraft('main');
      if (existingDraft) {
        renderQrPayView(existingDraft);
      }
      window.DSCloud.fetchCatalog().then(cat => {
        if (!cat) return;
        liveCatalog = Object.assign(liveCatalog, {
          foundersActive: Boolean(cat.foundersActive),
          foundersSold: Number(cat.foundersSold || 0),
          foundersRemaining: Number(cat.foundersRemaining || 0),
          foundersLimit: Number(cat.foundersLimit || 49),
          schoolHolidayPromo: Boolean(cat.schoolHolidayPromo),
          recipientName: cat.recipientName || liveCatalog.recipientName,
          bankName: cat.bankName || liveCatalog.bankName
        });
        applyLiveCatalogUI();
      }).catch(() => {});
    }

    // ---------- 5. Game Details Modal ("i" button on every cartridge) ----------
    const gmBackdrop = document.getElementById('game-modal-backdrop');
    const gmImg = document.getElementById('gm-img');
    const gmTitle = document.getElementById('gm-title');
    const gmTags = document.getElementById('gm-tags');
    const gmDesc = document.getElementById('gm-desc');
    const gmNotice = document.getElementById('gm-room-notice');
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
      const lang = window.DSI18n ? window.DSI18n.getState().uiLang : 'ms';
      currentModalGame = g;
      if (gmImg) {
        gmImg.src = g.img;
        gmImg.onerror = () => { gmImg.onerror = null; gmImg.src = g.fallback; };
        gmImg.alt = `Paparan sebenar dalam game ${g.name}`;
      }
      if (gmTitle) {
        if (lang === 'jawi' && g.nameJawi) {
          gmTitle.innerHTML = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.nameJawi}</bdi>`;
        } else {
          gmTitle.textContent = lang === 'en' ? (g.nameEn || g.name) : g.name;
        }
      }
      const ageDisp = lang === 'jawi' ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.ageJawi}</bdi>` : (lang === 'en' ? g.ageEn : g.ageText);
      const subjDisp = lang === 'jawi' ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.subjJawi}</bdi>` : (lang === 'en' ? g.subjEn : g.subject);
      if (gmTags) gmTags.innerHTML = `<span class="pill-age">${ageDisp}</span><span class="pill-subj">${subjDisp}</span>`;
      if (gmDesc) {
        if (lang === 'jawi' && g.descJawi) {
          gmDesc.innerHTML = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.descJawi}</bdi>`;
        } else {
          gmDesc.textContent = lang === 'en' ? (g.descEn || g.desc) : g.desc;
        }
      }
      if (gmNotice) {
        if (g.notice) {
          gmNotice.hidden = false;
          gmNotice.innerHTML = lang === 'jawi'
            ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.noticeJawi || g.notice}</bdi>`
            : (lang === 'en' ? (g.noticeEn || g.notice) : g.notice);
        } else {
          gmNotice.hidden = true;
          gmNotice.textContent = '';
        }
      }
      if (gmTrial) gmTrial.innerHTML = lang === 'jawi' ? `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${g.trialJawi}</bdi>` : (lang === 'en' ? g.trialEn : g.trial);
      if (gmPrice) gmPrice.textContent = g.free ? (lang === 'en' ? 'Free Forever' : lang === 'jawi' ? 'ڤرچوما سلاماڽ' : g.price) : g.price;
      if (gmSize) gmSize.textContent = `${g.size} · 100% Offline`;
      if (gmBundle) {
        if (lang === 'en') {
          gmBundle.textContent = g.free
            ? 'Free forever'
            : g.id === 'street-venture'
              ? 'Free bonus with Boss Gerai & RM50 Bundle'
              : g.id === 'robot-rumble-3d'
                ? 'Included in RM50 Bundle · or 2D + 3D RM19.90'
                : g.inBundle
                  ? 'Included in RM50 Bundle'
                  : 'Sold separately (outside RM50 Bundle)';
        } else if (lang === 'jawi') {
          const jawiStatus = g.free
            ? 'ڤرچوما سلاماڽ'
            : g.id === 'street-venture'
              ? 'بونوس ڤرچوما دڠن بوس ڬراي دان ڤاكيج RM50'
              : g.id === 'robot-rumble-3d'
                ? 'ترماسوق ڤاكيج RM50 · اتاو 2D + 3D RM19.90'
                : g.inBundle
                  ? 'ترماسوق ڤاكيج RM50'
                  : 'دجوال براسيڠن (د لوار ڤاكيج RM50)';
          gmBundle.innerHTML = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${jawiStatus}</bdi>`;
        } else {
          gmBundle.textContent = g.free
            ? 'Percuma selamanya'
            : g.id === 'street-venture'
              ? 'Bonus percuma dgn Boss Gerai & Pakej RM50'
              : g.id === 'robot-rumble-3d'
                ? 'Termasuk Pakej RM50 · atau 2D + 3D RM19.90'
                : g.inBundle
                  ? 'Termasuk Pakej RM50'
                  : 'Dijual berasingan (di luar Pakej RM50)';
        }
      }
      if (gmPlay) {
        gmPlay.href = g.path;
        gmPlay.innerHTML = lang === 'jawi'
          ? (g.free ? '<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">▶ ماءين ڤرچوما!</bdi>' : '<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">▶ ماءين ديمو!</bdi>')
          : lang === 'en'
            ? (g.free ? '▶ PLAY FREE!' : '▶ PLAY DEMO!')
            : (g.free ? '▶ MAIN PERCUMA!' : '▶ MAIN DEMO!');
      }
      if (gmBuyBtn) {
        const bp = liveCatalog.foundersActive ? 'RM50' : 'RM80';
        gmBuyBtn.hidden = g.free || isKidsLockOn();
        gmBuyBtn.textContent = lang === 'en'
          ? (g.id === 'robot-rumble-3d' ? `🎁 Buy ${bp} All-Games / 2D+3D RM19.90` : `🎁 Buy / DuitNow QR (${g.price})`)
          : (g.id === 'robot-rumble-3d' ? `🎁 Beli Pakej ${bp} / 2D+3D RM19.90` : `🎁 Beli / QR DuitNow (${g.price})`);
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
          } else if (g.id === 'kotak-cilik') {
            selectedPlan = 'kotakcilik';
          } else if (g.id === 'ashes-of-the-veyr') {
            selectedPlan = 'veyr';
          } else {
            selectedPlan = 'custom';
            customCbs.forEach(cb => {
              const targetId = g.id === 'street-venture' ? 'boss-gerai' : g.id;
              cb.checked = cb.getAttribute('data-game-id') === targetId;
            });
          }
          showQrReadyView(false);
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

    function escHtml(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function gameLabelFor(g, lang) {
      const local = GAMES.find(item => item.id === g.id);
      if (lang === 'jawi' && local && local.nameJawi) {
        return `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">${escHtml(local.nameJawi)}</bdi>`;
      }
      if (lang === 'en' && local && local.nameEn) return escHtml(local.nameEn);
      return escHtml(g.name);
    }

    function renderRm50Breakdown() {
      const rmBox = document.getElementById('rm50-breakdown');
      if (!rmBox || !window.DS || !window.DS.PAKEJ) return;
      const lang = window.DSI18n ? window.DSI18n.getState().uiLang : 'ms';
      const P = window.DS.PAKEJ;
      const paid = window.DS.pakejGames(P);
      const bonus = window.DS.pakejBonusGames ? window.DS.pakejBonusGames(P) : [];
      const bonusNames = bonus.map(g => `<b>${gameLabelFor(g, lang)}</b>`).join(', ') || '<b>Street Venture</b>';
      const chipsHtml = paid.map(g => {
        const cls = (g.id === 'taman-sekata' || g.id === 'robot-rumble-3d') ? 'plan-title-chip is-new' : 'plan-title-chip';
        return `<span class="${cls}">${gameLabelFor(g, lang)}</span>`;
      }).join('');

      let labelTxt = `✅ Termasuk kesemua ${paid.length} game berbayar (termasuk Robot Rumble 3D &amp; Taman Sekata):`;
      let bonusTxt = `🎁 Bonus percuma: ${bonusNames} (terbuka automatik dengan lesen Boss Gerai) + 4 game percuma selamanya.`;
      let noteTxt = `⚠️ Peringatan: Bilik (Room) <b>Robot Rumble 3D</b> percuma untuk sementara waktu sahaja. Hab 11-dalam-1 <b>Kotak Cilik S.A.I</b> (RM29.90), judul remaja (<b>Zon Remaja /remaja/</b>) &amp; game baharu selepas 13 Disember 2026 dijual berasingan.`;

      if (lang === 'en') {
        labelTxt = `✅ Includes all ${paid.length} paid games (including Robot Rumble 3D &amp; Taman Sekata):`;
        bonusTxt = `🎁 Free bonus: ${bonusNames} (unlocked automatically with Boss Gerai licence) + 4 forever-free games.`;
        noteTxt = `⚠️ Note: <b>Robot Rumble 3D</b> multiplayer Rooms are free for a limited time only. <b>Kotak Cilik S.A.I</b> 11-in-1 Preschool Hub (RM29.90), teen titles (<b>Teen Zone /remaja/</b>) &amp; new releases after 13 December 2026 are sold separately.`;
      } else if (lang === 'jawi') {
        labelTxt = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">✅ ترماسوق كسموا ${paid.length} ڬيم برباير (ترماسوق روبوت رمبل 3D دان تامن سكات):</bdi>`;
        bonusTxt = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">🎁 بونوس ڤرچوما: ${bonusNames} (تربوك اوتوماتيك دڠن ليسين بوس ڬراي) + 4 ڬيم ڤرچوما سلاماڽ.</bdi>`;
        noteTxt = `<bdi dir="rtl" lang="ms-Arab" class="ds-jawi-txt">⚠️ ڤريڠتن: بيليق (Room) روبوت رمبل 3D ڤرچوما اونتوق سمنتارا سهاج. كوتق چيليق س.ا.ي (RM29.90)، جودول رماج (/remaja/) دان ڬيم بهارو سلڤس 13 ديسيمبر 2026 دجوال براسيڠن.</bdi>`;
      }

      rmBox.innerHTML =
        `<span class="plan-breakdown-row">` +
          `<span class="plan-breakdown-label">${labelTxt}</span>` +
          `<span class="plan-title-chips">${chipsHtml}</span>` +
        `</span>` +
        `<span class="plan-meta-line is-bonus">${bonusTxt}</span>` +
        `<span class="plan-meta-line is-note">${noteTxt}</span>`;
    }

    // ---------- 8. Language & DBP Jawi Live Switcher ----------
    if (window.DSI18n) {
      window.DSI18n.bindControls();
      window.DSI18n.applyDOM();
    }
    applyCardsLang();
    renderRm50Breakdown();
    window.addEventListener('ds:langchange', () => {
      applyCardsLang();
      renderRm50Breakdown();
      if (currentModalGame && gmBackdrop && !gmBackdrop.hidden) {
        openGameModal(currentModalGame.id);
      }
    });

    // Register Dunia Sai PWA service worker so offline caching activates cleanly
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }
  });
})();
