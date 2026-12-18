# Reka Bentuk Sistem Lesen Cloudflare Pages D1 & Struktur Pakej DUNIA S.A.I

**Tarikh:** 18 Disember 2026  
**Projek:** `dunia-sai.pages.dev` (`Dunia-Sai-repo`) + Konsol Admin Peribadi (`penjana-lesen-dunia-sai-v3.html`)

---

## 1. Tujuan & Matlamat
Menyamakan pengalaman pembayaran DuitNow QR, pengaktifan lesen, kawalan had peranti, dan konsol admin `dunia-sai.pages.dev` dengan **Sangga Digital**, disambungkan terus ke **Cloudflare Pages Functions + D1 (`env.DB`)** pada `dunia-sai.pages.dev`:

- **Aktifkan sekali guna internet, main 100% offline selamanya** melalui token kriptografi **Ed25519 terikat peranti** (`deviceId` + senarai slot game + `exp`).
- **DuitNow QR Amaun Unik Sen** (cth. `RM50.07`) + **Akses Sementara 24 Jam (1 peranti)** sejurus ibu bapa menghantar bukti bayaran — selamat kerana token sementara luput automatik selepas 24 jam (walaupun kekal offline) dan boleh dibatalkan serta peranti disekat jika tiada kemasukan bank.
- **Pengesahan 1-Klik di Konsol HTML Peribadi**: klik **✅ Sahkan Bayaran** menaik taraf lesen kepada **Kekal (5 peranti sekeluarga)** secara automatik; sokong juga janaan manual, reset slot peranti, batal lesen, dan jejak promoter 20%.
- **Kaunter Langsung Promosi Pengasas 49 Slot (`RM50` → Auto `RM80`)** dijana terus daripada D1 tanpa ubah suai manual apabila habis.

### Bukan Matlamat (Non-Goals)
- Tiada penghijrahan paksa untuk 1 pembeli lama (pemilik akan keluarkan kod baharu `DS-...` secara manual jika perlu; sokongan `PK2-` dikekalkan secara pasif untuk versi standalone `itch.io` *Ashes of the Veyr*).
- Tiada akaun pengguna, log masuk kata laluan, atau penyimpanan data peribadi kanak-kanak (kekal patuh Zero-PII untuk kanak-kanak; rekod bayaran ibu bapa disimpan terpisah dalam jadual pesanan admin D1 sahaja).

---

## 2. Seni Bina (Pendekatan Dipilih: Pendekatan A — Langsung di Cloudflare Pages)

**Alternatif yang dipertimbangkan:**
- **Pendekatan A *(Dipilih)*:** Endpoint `/api/lesen/*` terus di `Dunia-Sai-repo/functions/api/lesen/[[path]].js` menggunakan binding D1 `env.DB` yang sedia ada pada projek Cloudflare Pages `dunia-sai`. Auto-deploy pada setiap push ke `main`, sifar Worker berasingan, dan CSP kekal `'self'`.
- **Pendekatan B *(Ditolak)*:** Kongsi Worker `sangga-pay.sgieldead.workers.dev` dan D1 `sangga-licenses`. Memerlukan deploy Wrangler berasingan untuk perubahan katalog Dunia S.A.I serta membuka CSP `dunia-sai.pages.dev` kepada domain luaran.

### Komponen Sistem
1. **Backend Cloudflare Pages Functions**
   - `functions/api/lesen/[[path]].js` (router catch-all `/api/lesen/*`; sudah diliputi oleh `_routes.json` `/api/*`).
   - `servers/lesen-core/catalog.js` — Single Source of Truth pelan, harga, slot game, & had 49 slot Pengasas (`FOUNDERS_LIMIT = 49`).
   - `servers/lesen-core/crypto.js` — Tandatangan & pengesahan token Ed25519 (TweetNaCl tulen, serasi Cloudflare Workers + Node + pelayar), penjanaan kod pendek `DS-<TAG>-XXXX-XXXX`, & perbandingan rahsia masa malar.
   - **Jadual Cloudflare D1 (`env.DB`, auto-cipta melalui `CREATE TABLE IF NOT EXISTS`):**
     - `ds_licenses` (kod, pelan, `games_json`, `max_devices`, `status`, `duration_days`, `start_on_activate`, `expires_at`, `provisional`, `is_founders`, `price_sen`, `source`, `order_id`, `buyer_ref`, `aff_code`, `meta_json`, `created_at`)
     - `ds_activations` (`id`, `license_code`, `device_id`, `device_label`, `activated_at`, `last_seen_at`, `revoked_at`)
     - `ds_qr_orders` (`order_id`, `plan_id`, `plan_name`, `games_json`, `base_sen`, `tip_sen`, `unique_sen`, `device_id`, `device_label`, `payer_name`, `payment_ref`, `aff_code`, `status`, `license_code`, `provisional_until`, `created_at`, `claimed_at`, `reviewed_at`, `review_note`)
     - `ds_blocked_devices` (`device_id`, `reason`, `order_id`, `blocked_at`)
   - **Rahsia Cloudflare Pages (ditetapkan sekali di tetapan Cloudflare Pages / Wrangler):**
     - `DS_ADMIN_KEY` — kunci admin 64-aksara untuk konsol HTML peribadi (`X-Admin-Key`).
     - `DS_SIGN_KEY` — kunci rahsia Ed25519 64-bait (base64) untuk menandatangani token offline; kunci awam sepadan dibenamkan dalam klien `/shared/js/ds-cloud-license.js`.

2. **Enjin Klien Luar Talian (`/shared/js/ds-cloud-license.js`)**
   - Disuntik secara **segerak** oleh `tools/kemas-kini.mjs` sebelum `</head>` dalam semua permainan `/app/*/index.html`, serta dimuatkan oleh `/`, `/app/`, `/remaja/`, dan `/promo/`.
   - Menyimpan senarai token offline yang disahkan dalam `localStorage['ds_cloud_tokens_v1']` (menyokong lebih daripada 1 lesen serentak pada peranti yang sama, cth. Pakej RM50 + Kotak Cilik + Ashes).
   - **Semakan segerak `<1ms` tanpa internet:** sahkan tandatangan Ed25519 + `payload.dev === localStorage['ds_device_id']` + `(!payload.exp || nowSec <= payload.exp)` + `payload.games.includes(slot)`.
   - **Rekonsiliasi latar belakang (bila online sahaja):** token sementara (`prov: true`) disemak automatik untuk naik taraf senyap ke Kekal (5 peranti) selepas admin klik ✅ Sahkan, atau ditarik balik serta-merta jika dibatalkan/ditolak. Jika offline, token sah terus berfungsi tanpa gangguan.
   - **Jambatan 15 permainan berbayar:** setiap permainan berbayar (13 HTML tunggal + `kotak-cilik/shared/kc-licence.js` + `ashes-of-the-veyr/src/core/licence.ts`) menyemak `window.DSCloud?.hasGame(SLOT)` dan membolehkan pengaktifan kod `DS-...` terus dalam dialog lesen masing-masing (di samping pengaktifan 1-klik di `/app/#lesen`, `/remaja/#lesen`, dan `/?lesen=...`).

3. **Struktur Harga, Promosi Pengasas 49 Slot & Kombo Baharu**

| Plan ID | Nama Pelan | Slot Game | Harga Pengasas *(49 Slot)* | Harga Biasa *(Auto)* | Nilai Asal | Peranti & Tempoh |
|---|---|---|---|---|---|---|
| `pas_cuti` | ⚡ **Promo Cuti Sekolah 7 Hari** *(Auto kembali ke **Pas 48 Jam** selepas 10 Jan 2027)* | `#1–#6, #8–#13` (+SV) | **RM10** *(7 Hari · Promo Cuti Sekolah)* | **RM10** *(48 Jam · Asal)* | — | 1 peranti · 7 hari semasa cuti sekolah, auto 48 jam selepas cuti *(mula saat aktif)* |
| `pakej_semua_founders` / `pakej_semua_std` | 🏆 Pakej Lengkap 12 Game | `#1–#6, #8–#13` (+SV) | **RM50** *(Terhad 49 slot)* | **RM80** | RM129.00 | 5 peranti · Kekal |
| `kombo_cilik_founders` / `kombo_cilik_std` | 🌟 Kombo Cilik Lengkap (12 Game + Kotak Cilik 11-in-1) | `#1–#6, #8–#13, #15` | **RM69** | **RM99** | RM158.90 | 5 peranti · Kekal |
| `kombo_keluarga_founders` / `kombo_keluarga_std` | 👑 Kombo Sekeluarga Penuh (SEMUA 15 Game: 4–17 Thn) | `#1–#6, #8–#15` | **RM79** | **RM109** | RM173.80 | 5 peranti · Kekal |
| `pakej_tadika` | 🧸 Kombo Prasekolah & Jawi Asas (3 Game) | `#1, #2, #5` | **RM19.90** | **RM19.90** | RM29.80 | 5 peranti · Kekal |
| `pakej_jawi` | 🌙 Kombo Jawi Lengkap DBP (2 Game) | `#1, #10` | **RM19.90** | **RM19.90** | RM24.80 | 5 peranti · Kekal |
| `pakej_rendah` | 🎒 Kombo Teras Sekolah Rendah KSSR (5 Game) | `#3, #4, #6, #8, #13` | **RM34.90** | **RM34.90** | RM54.50 | 5 peranti · Kekal |
| `pakej_stem` | 🤖 Kombo STEM, Koding & Robotik 2D+3D (4 Game) | `#8, #9, #11, #12` | **RM29.90** | **RM29.90** | RM39.70 | 5 peranti · Kekal |
| `kotak_cilik` | 🎒 Kotak Cilik S.A.I (Hab 11 Game Prasekolah) | `#15` | **RM29.90** | **RM29.90** | RM29.90 | 5 peranti · Kekal |
| `ashes_veyr` | ⚔️ Ashes of the Veyr (Zon Remaja 12–17 Thn) | `#14` | **RM14.90** | **RM14.90** | RM14.90 | 5 peranti · Kekal |
| `rr_combo` | 🏎️ Robot Rumble 2D + 3D | `#11, #12` | **RM19.90** | **RM19.90** | RM19.90 | 5 peranti · Kekal |
| `single_<id>` | 🎯 11 Game Tunggal Berasingan | 1 slot | **RM5 – RM14.90** | **RM5 – RM14.90** | — | 5 peranti · Kekal |

- **Logik Kaunter 49 Slot Pengasas:**
  - `foundersSold` dikira secara langsung daripada D1 (`ds_licenses WHERE is_founders = 1 AND status = 'active' AND price_sen > 0`).
  - `foundersRemaining = Math.max(0, 49 - foundersSold)`.
  - Apabila `foundersRemaining > 0`, `/api/lesen/catalog` menandakan `foundersActive: true` dan laman web memaparkan baki slot sebenar (cth. `🔥 Harga Pengasas RM50 · Baki 49/50 slot · Selepas ini RM80`).
  - Sebaik `foundersRemaining === 0`, pelan Pengasas ditutup secara automatik oleh pelayan dan laman web memaparkan harga standard (`RM80` / `RM99` / `RM109`).

4. **Aliran Checkout Web (`/` `#pakej`, `/remaja/` `#beli`, `/promo/pakej-5-game`, `/app/#lesen`)**
   - Menggantikan aliran manual "imbas & wajib tunggu WhatsApp" dengan modal/panel **DuitNow QR Serta-merta** ala Sangga Digital:
     - Pilih pelan (+ pilihan tip sokongan sukarela `+RM0/+RM10/+RM20`) → klik **⚡ Bayar Guna DuitNow QR — Aktif Serta-merta** → jana Amaun Unik Sen (`RM50.07`) + panduan 1 telefon (*Simpan Gambar QR* → *Scan from Gallery*).
     - Isi Nama Pembayar + No. Rujukan Resit/Masa → klik **✅ Saya Sudah Bayar — Aktifkan Sekarang** → terus aktif 24 jam (1 peranti) & papar kod `DS-...` + butang buka `/app/`.
     - Kekalkan tab/butang **💬 WhatsApp (011-3786 5789)** sebagai saluran bantuan/pertanyaan/sekolah.

5. **Konsol Admin Peribadi (`penjana-lesen-dunia-sai-v3.html`)**
   - Disimpan secara peribadi di `/home/afiq/Documents/work job/penjana-lesen-dunia-sai-v3.html` dan `/home/afiq/.gemini/antigravity/scratch/penjana-lesen-dunia-sai-v3.html` (tidak pernah dimuat naik ke GitHub).
   - Seiras `penjana-lesen-sangga-digital.html`: sambungan terus ke `https://dunia-sai.pages.dev/api/lesen` via `X-Admin-Key`, kad statistik (termasuk **Baki Slot Pengasas RM50**), jadual pengesahan 1-klik DuitNow QR, penjana manual (semua pelan + pilihan tersuai + kod promoter), jadual semua lesen aktif D1 (carian, kiraan peranti `X/5`, salin mesej WhatsApp, reset peranti, batal lesen), dan laporan komisen promoter 20%.

---

## 3. Pengesahan & Ujian
- Ujian unit automatik (Node) untuk kriptografi Ed25519, D1 mock end-to-end (`qr/create` → `qr/claim` → 24h provisional → `admin/qr-approve` → 5-device permanent → 6th device `409 DEVICE_LIMIT` → `admin/revoke` & `admin/reset-devices`, serta peralihan automatik 49 slot Pengasas `RM50 → RM80`).
- `npm test` pada `ashes-of-the-veyr` (`27/27+` lulus) & `node tools/kemas-kini.mjs` (SSOT + SW + had saiz 25 MiB lulus).
- QA pelayar Desktop (`1280×800`) & Telefon (`375×812`) pada `/`, `/remaja/`, `/app/`, dan game yang diaktifkan.
- Penetapan rahsia `DS_ADMIN_KEY` & `DS_SIGN_KEY` pada Cloudflare Pages (bersama salinan selamat tempatan untuk admin).
