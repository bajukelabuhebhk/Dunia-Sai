# DUNIA S.A.I (Santai Asah Ilmu) — oleh SgieldSai

Satu ekosistem web & PWA (tanpa *build step*) untuk semua permainan pendidikan Malaysia **DUNIA S.A.I** oleh pasukan dua beranak **SgieldSai**. Cloudflare Pages terus menyiarkan fail dalam repo ini setiap kali ada push ke `main`.

## Laluan Utama

| Laluan | Isi |
| --- | --- |
| `/` | **Laman Cilik (4–14 Thn)**: 17 permainan kanak-kanak, penapis kategori & umur, Mod Anak (Parental Gate + Pemasa Lembut), sandaran JSON 1-klik (`DSSaveVault`), Pakej Lengkap RM50, QR DuitNow & WhatsApp |
| `/remaja/` | **Zon Remaja (12–17 Thn · Sgield Studio)**: halaman matang berasingan untuk *Ashes of the Veyr* (RM14.90 berasingan, pengaktif 1-tampal `PK2 #14`, QR DuitNow & WhatsApp, dwibahasa BM & EN) |
| `/app/` | **Pelancar Apps (PWA)**: semua permainan dengan tab Laman Cilik & Zon Remaja, pengaktif kod lesen 1-tampal (`DSLesen`), simpanan luar talian & nama anak |
| `/app/<id>/` | Fail permainan sebenar + `/app/<id>/manifest-files.json` untuk kemas kini modular |
| `/promo/<slug>` | Halaman promo dijana daripada `PROMOS` dalam `shared/js/config.js` (contoh `/promo/pakej-5-game`) |
| `/polisi/` & `/privasi/` | Polisi Lesen Keluarga 5 Peranti & Dasar Privasi Zero-PII (PDPA A1727 / ONSA 2025) |
| `/main`, `/lesen`, `/beli`, `/studio` | Pautan pendek untuk dikongsi |
| `/pantau/` | Panel tandakan peranti pemilik & statistik tanpa nama (`/api/jejak`, `/api/maklum-balas`) |

## Katalog Semasa (Single Source of Truth)

<!-- CATALOG:START -->
_Dijana automatik daripada `shared/js/config.js` & `catalog.json` oleh `node tools/kemas-kini.mjs` (cutoff: **13 Disember 2026** · SW `2168c75d30`)._

- **Jumlah Katalog Ekosistem:** **19 permainan** (18 di *Laman Cilik* `/` + 1 di *Zon Remaja* `/remaja/`).
- **Pakej Lengkap Laman Cilik:** **Pakej Semua 12 Game · RM50** (nilai asal RM129, 5 peranti sekeluarga, + bonus *Street Venture* + 4 game percuma selamanya).
- **Kapasiti Slot `PK2` (32-bit):** Slot aktif sehingga `#15` (**17 slot kosong `#16–#32`** sedia untuk game baharu).
- **Jumlah Saiz Aset Diterbitkan:** 131.7 MB (teras 2.9 MB + 19 folder permainan).

> ⚠️ **Amaran Saiz Fail (> 15 MiB, had keras Cloudflare 25 MiB):** `app/wonder-island/index.html` (19.99 MiB).

| Permainan (`id`) | Portal | Umur | Slot PK2 | Harga | Status Pakej | Had Demo | Saiz Offline |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Kenal Jawi** (`kenal-jawi`) | Laman Cilik (`/`) | 4 hingga 6 tahun | #1 | RM9.90 | Pakej RM50 | 17 huruf pertama | 3.3 MB (1 fail) |
| **Kenal ABC** (`kenal-abc`) | Laman Cilik (`/`) | 4 hingga 6 tahun | #2 | RM5 | Pakej RM50 | Huruf A hingga Q | 3.6 MB (280 fail) |
| **Wira Matematik** (`wira-matematik`) | Laman Cilik (`/`) | 5 hingga 10 tahun | #3 | RM9.90 | Pakej RM50 | Dunia 1 hingga 5 | 7.5 MB (260 fail) |
| **Hikayat Sungai Ilmu** (`hikayat-sungai`) | Laman Cilik (`/`) | 7 hingga 9 tahun | #4 | RM9.90 | Pakej RM50 | Bab 1 | 7.3 MB (161 fail) |
| **Wonder Island** (`wonder-island`) | Laman Cilik (`/`) | 4 hingga 7 tahun | #5 | RM14.90 | Pakej RM50 | Dunia Explore (6 game) | 20.0 MB (2 fail) |
| **Kembara Malaysia Kita** (`kembara-malaysia`) | Laman Cilik (`/`) | 6 hingga 10 tahun | #6 | RM14.90 | Pakej RM50 | 4 negeri Zon Utara dan 3 arked | 5.8 MB (44 fail) |
| **Boss Gerai** (`boss-gerai`) | Laman Cilik (`/`) | 6 hingga 12 tahun | #8 | RM9.90 | Pakej RM50 | 3 lokasi Kuala Lumpur | 3.5 MB (1 fail) |
| **Street Venture** (`street-venture`) | Laman Cilik (`/`) | 6 hingga 12 tahun | #8 | Bonus boss-gerai | Bonus RM50 | 3 lokasi Kuala Lumpur | 0.7 MB (1 fail) |
| **Ember Code** (`ember-code`) | Laman Cilik (`/`) | 7 hingga 12 tahun | #9 | RM9.90 | Pakej RM50 | Bab 1 (peta 1 hingga 3) | 1.9 MB (1 fail) |
| **Nakhoda Jawi** (`nakhoda-jawi`) | Laman Cilik (`/`) | 7 hingga 12 tahun | #10 | RM14.90 | Pakej RM50 | 7 pulau pertama | 6.2 MB (234 fail) |
| **Robot Rumble** (`robot-rumble`) | Laman Cilik (`/`) | 8 hingga 14 tahun | #11 | RM9.90 | Pakej RM50 | Misi M1 hingga M5 | 6.3 MB (126 fail) |
| **Robot Rumble 3D** (`robot-rumble-3d`) | Laman Cilik (`/`) | 8 hingga 14 tahun | #12 | 2D + 3D RM19.90 | Pakej RM50 | Misi M26 hingga M28 | 0.9 MB (1 fail) |
| **Bengkel Pecahan Taman Sekata** (`taman-sekata`) | Laman Cilik (`/`) | 7 hingga 12 tahun | #13 | RM9.90 | Pakej RM50 | Bab 1 (Kuih Raya) & Kotak Pasir Bebas | 2.4 MB (42 fail) |
| **Kotak Cilik S.A.I** (`kotak-cilik`) | Laman Cilik (`/`) | 4 hingga 6 tahun | #15 | RM29.90 (Hab 11 Game · Berasingan) | Berasingan | 3 game penuh percuma (Pecut Kata, Tanglung Ingatan, Kampung Budi) | 6.6 MB (471 fail) |
| **Ashes of the Veyr** (`ashes-of-the-veyr`) | Zon Remaja (`/remaja/`) | 12 hingga 17 tahun | #14 | RM14.90 (Berasingan · Zon Remaja) | Berasingan | Prolog & Bab 1 (3 pertempuran, ~67 minit demo) | 34.4 MB (90 fail) |
| **Lembah Embun** (`lembah-embun`) | Laman Cilik (`/`) | Semua umur | Percuma | Percuma | Percuma Selamanya | Percuma sepenuhnya | 2.7 MB (1 fail) |
| **AWANARA — The Living Isle** (`awanara`) | Laman Cilik (`/`) | Semua umur | Percuma | Percuma | Percuma Selamanya | Percuma sepenuhnya | 7.2 MB (3 fail) |
| **Misi Selamat Ubat** (`misi-selamat-ubat`) | Laman Cilik (`/`) | 9 hingga 12 tahun | Percuma | Percuma | Percuma Selamanya | Percuma sepenuhnya | 3.5 MB (24 fail) |
| **Skuad Penjaga Sungai** (`skuad-penjaga-sungai`) | Laman Cilik (`/`) | 7 hingga 12 tahun | Percuma | Percuma | Percuma Selamanya | Percuma sepenuhnya | 5.0 MB (48 fail) |
<!-- CATALOG:END -->

## Cara Ia Berfungsi

- **Satu Apps PWA & Offline:** `manifest.json` (`scope: /`, mula di `/app/`) dan `sw.js` meliputi semua permainan. Kali pertama permainan dibuka (atau melalui butang *Simpan offline*), failnya disimpan dalam cache `ds-games` untuk kegunaan 100% tanpa internet. Skrip & gaya teras menggunakan strategi *network-first* supaya kemas kini portal terus kelihatan pada lawatan pertama.
- **Kemas Kini Modular & Jimat Data:** `files.json` dan `/app/<id>/manifest-files.json` menyenaraikan hash setiap fail supaya hanya fail yang berubah dimuat turun semula.
- **Kriptografi Lesen Ed25519 Luar Talian:** `shared/js/lesen-lib.js` dan semua permainan berbayar menggunakan tandatangan digital **Ed25519** (TweetNaCl-js 1.0.3, Kunci Awam `#2`) dalam format bitmask 32-bit `PK2-` (serta sokongan legasi v1 `KJ1-..PK1-`). Pengesahan berlaku 100% di peranti tanpa pelayan.
- **Butang 🏠 & 💬:** `tools/kemas-kini.mjs` menyuntik `shared/js/balik.js` pada setiap permainan supaya anak mudah kembali ke `/app/` dan ibu bapa boleh menghantar maklum balas peribadi (dilindungi pintu tahan 3 saat).

## Aliran Kerja Harian & Tambah Game Baharu (Slot `#15–#32`)

1. **Tukar harga / metadata:** Sunting `shared/js/config.js` **dan** `catalog.json` (kedua-duanya disemak silang automatik oleh `kemas-kini.mjs`).
2. **Tambah game baharu:**
   - Salin binaan permainan ke `/app/<id>/` dan gambar kulit `945×750` ke `/img/<id>.jpg`.
   - Daftarkan slot `PK2` seterusnya (`#15–#32`) dalam `shared/js/lesen-lib.js` (`KJL2.GAMES`), `shared/js/config.js` (`DS.GAMES`), `catalog.json`, `index.html` / `site.js` (atau `/remaja/`), serta **Penjana Lesen v2** (fail peribadi di luar repo).
   - Jalankan skrip pengesahan & kemas kini:
     ```bash
     node tools/kemas-kini.mjs
     ```
   - Skrip ini menyuntik butang 🏠, mengesahkan **Single Source of Truth** (`config.js ↔ catalog.json ↔ lesen-lib.js ↔ /app/ ↔ /img/`), menyemak amaran saiz fail **> 15 MiB** (dan menyekat **≥ 24.5 MiB** sebelum had keras 25 MiB Cloudflare Pages), menulis `/app/<id>/manifest-files.json`, `/files.json`, `sw.js`, dan mengemas kini jadual katalog dalam `README.md` ini.
3. **Pautan lesen satu sentuhan:**
   - Laman Cilik / Pakej: `https://dunia-sai.pages.dev/app/?lesen=<KOD>`
   - Zon Remaja (*Ashes of the Veyr* `#14`): `https://dunia-sai.pages.dev/remaja/?lesen=<KOD>`

## Privasi Zero-PII & Pantau Pelawat (`/pantau/`)

`shared/js/jejak.js` menghantar kiraan agregat tanpa nama ke `/api/jejak` (Cloudflare D1): lawatan halaman, permainan dibuka/dimain, tempoh main, dan klik WhatsApp. **Tiada nama, kod lesen, kuki, atau alamat IP disimpan** (pelawat dianggarkan menggunakan hash harian berputar). Maklum balas ibu bapa (`/api/maklum-balas`) menapis e-mel, nombor telefon dan pautan secara automatik sebelum disimpan.

## Deploy di Cloudflare

- **Cloudflare Pages** (disyorkan): sambung repo ini (boleh dijadikan **Private Repository** — Cloudflare Pages tetap menyokong deploy percuma), framework `None`, build command kosong, output directory `/`.
- **Had Cloudflare:** `25 MiB` bagi setiap fail tunggal. `node tools/kemas-kini.mjs` memberi amaran awal pada `> 15 MiB` dan menyekat `≥ 24.5 MiB`.
