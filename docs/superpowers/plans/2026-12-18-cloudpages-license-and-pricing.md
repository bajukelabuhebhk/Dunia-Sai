# Sistem Lesen Cloudflare Pages D1 & Struktur Pakej DUNIA S.A.I — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement Sangga-Digital-equivalent Cloudflare Pages D1 licensing (`DS-...` short codes, DuitNow QR unique-sen checkout, instant 24h provisional unlock, real 5-device cap, 100% offline Ed25519 device-bound tokens across all 15 paid games, private admin HTML console) plus the live 49-slot RM50 → RM80 Founders counter, RM10 School Holiday 7-Day Pass (auto-reverting to RM10 48-Hour Pass after 10 Jan 2027), and upgraded combo pricing on `dunia-sai.pages.dev`.

**Architecture:** All license endpoints live directly inside `Dunia-Sai-repo` as Cloudflare Pages Functions (`functions/api/lesen/[[path]].js`) backed by the existing D1 binding (`env.DB`) with auto-created `ds_*` tables. The server signs device-bound offline Ed25519 tokens (`DST1.<b64uPayload>.<b64uSig64>`) verified synchronously (`<1ms`, zero network required after initial activation) by `/shared/js/ds-cloud-license.js` across `/`, `/app/`, `/remaja/`, and all 15 paid games. A private standalone local admin console (`penjana-lesen-dunia-sai-v3.html`, never committed to git) mirrors `penjana-lesen-sangga-digital.html` for 1-click DuitNow QR verification, manual code issuance, device resets, revocations, and promoter 20% commission tracking.

**Tech Stack:** Cloudflare Pages Functions (ES Modules), Cloudflare D1 (SQLite), TweetNaCl Ed25519 (zero-dependency pure JS), Vanilla JS/HTML/CSS (Dunia S.A.I portal + 14 games), React/TypeScript/Vite (Ashes of the Veyr), Node.js built-in test runner (`node --test`) + Vitest.

**Spec:** [2026-12-18-cloudpages-license-and-pricing-design.md](../specs/2026-12-18-cloudpages-license-and-pricing-design.md)

## Global Constraints
- Never commit private keys, `DS_ADMIN_KEY`, `DS_SIGN_KEY`, or `penjana-lesen-dunia-sai-v3.html` to `Dunia-Sai-repo`.
- Add `docs` to `.assetsignore` so internal specs/plans are never published to Cloudflare Pages.
- Zero external checkout/buy buttons inside any game; purchases happen on `/` (`#pakej`), `/remaja/` (`#beli`), and `/promo/` only, with Parental Gate preserved in Kids Mode.
- Maintain CSP `connect-src 'self' data: blob: https://dunia-sai.pages.dev` (zero external API domains needed).
- Preserve `node tools/kemas-kini.mjs` Single Source of Truth pass and Cloudflare Pages `< 24.5 MiB` per-file ceiling.
- Founders RM50 cap = **49 remaining slots** (`FOUNDERS_LIMIT = 49`), auto-switching to RM80 (`pakej_semua_std`) / RM99 (`kombo_cilik_std`) / RM109 (`kombo_keluarga_std`) once 49 paid Founders licenses are active.
- RM10 Pass (`pas_cuti`): **7 days** (`durationDays: 7`) during School Holiday Promo (`now <= 2027-01-10T23:59:59+08:00`), auto-reverting to **48 hours / 2 days** (`durationDays: 2`) after `2027-01-10T23:59:59+08:00`; `startOnActivate: true`, `maxDevices: 1`.

## Review Focus
- **Expired 24h provisional token while completely offline:** Browser clock past `payload.exp` must immediately lock the game back to Demo even with zero network access (`DSCloud.hasGame(slot)` returns `false`).
- **Token copied via DevTools to a second phone:** `payload.dev !== localStorage.ds_device_id` must be rejected synchronously offline (`reason: 'device-mismatch'`).
- **49th vs 50th Founders RM50 checkout race/boundary:** When `foundersSold === 49`, `GET /api/lesen/catalog` must report `foundersActive: false, foundersRemaining: 0`, and `POST /api/lesen/qr/create` for `pakej_semua_founders` must reject with `FOUNDERS_SOLD_OUT` (guiding client to `pakej_semua_std` RM80).
- **School Holiday Promo cutoff boundary (`2027-01-10T23:59:59+08:00` vs `2027-01-11T00:00:00+08:00`):** Before cutoff `pas_cuti` issues `durationDays: 7`; 1 second after cutoff `pas_cuti` issues `durationDays: 2` (48h) with `priceSen: 1000` in both cases.
- **Multiple simultaneous licenses on one device:** A family activating Pakej 12 Game (`DS-PAKEJ-...`) AND Kotak Cilik (`DS-KOTAK-...`) AND Ashes (`DS-VEYR-...`) on one tablet must retain all unlocked games simultaneously, and revoking one code must not wipe the other valid tokens.

---

### Task 1: Keypair Generation & Shared Server Core (`servers/lesen-core/`)

**Files:**
- Create: `servers/lesen-core/catalog.js`
- Create: `servers/lesen-core/crypto.js`
- Modify: `.assetsignore` (add `docs` & `tests`)
- Test: `tests/lesen-core.test.mjs`
- Private local artifact (outside repo): `/home/afiq/.gemini/antigravity/scratch/.secrets-dunia-sai/admin-key.txt`, `sign-key.json` (`chmod 600`)

**Interfaces:**
- Produces `servers/lesen-core/catalog.js`:
  - `FOUNDERS_LIMIT = 49`
  - `SCHOOL_HOLIDAY_PROMO_END = '2027-01-10T23:59:59+08:00'`
  - `isSchoolHolidayPromo(nowMs?: number): boolean`
  - `buildCatalog(opts?: { foundersSold?: number, nowMs?: number }): Record<string, PlanSpec>`
  - `getPlan(planId: string, opts?: { foundersSold?: number, nowMs?: number }): PlanSpec | null`
  - `ALL_GAME_SLOTS: Record<number, { id: string, name: string, priceSen: number }>`
- Produces `servers/lesen-core/crypto.js`:
  - `signOfflineToken(payload: object, secretKeyB64: string): string` (`DST1.<b64uPayload>.<b64uSig64>`)
  - `verifyOfflineToken(token: string, publicKeyB64: string, opts?: { deviceId?: string, nowSec?: number }): { ok: boolean, payload?: object, reason?: string }`
  - `generateKeyPairB64(): { publicKey: string, secretKey: string }`
  - `randomCode(prefix: string): string` (`DS-PAKEJ-XXXX-XXXX`)
  - `randomOrderId(): string` (`DSQR-XXXXXX`)
  - `constantTimeEqual(a: string, b: string): boolean`

- [ ] **Step 1: Write failing unit tests in `tests/lesen-core.test.mjs`** covering:
  - `isSchoolHolidayPromo` before (`2026-12-20`) vs 1s after (`2027-01-11T00:00:00+08:00`) -> `pas_cuti` `durationDays` switches `7 -> 2` while `priceSen === 1000`.
  - `buildCatalog({ foundersSold: 48 })` keeps `pakej_semua_founders` (`RM50`), `kombo_cilik_founders` (`RM69`), `kombo_keluarga_founders` (`RM79`) active with `foundersRemaining === 1`; `foundersSold: 49` switches active full packs to `pakej_semua_std` (`RM80`), `kombo_cilik_std` (`RM99`), `kombo_keluarga_std` (`RM109`) with `foundersRemaining === 0`.
  - `signOfflineToken` + `verifyOfflineToken` pass on valid token, fail on tampered payload, fail on wrong `deviceId` (`device-mismatch`), fail on expired `exp` (`expired`), and pass when `exp === null`.
- [ ] **Step 2: Run `node --test tests/lesen-core.test.mjs`** and confirm FAIL (modules missing).
- [ ] **Step 3: Implement `servers/lesen-core/crypto.js` and `servers/lesen-core/catalog.js`** (embedding minimal TweetNaCl Ed25519 sign/verify so it works identically in Cloudflare Workers and Node.js without npm deps) and update `.assetsignore` with `docs` and `tests`.
- [ ] **Step 4: Generate production Ed25519 signing keypair + 64-char `DS_ADMIN_KEY`** into `/home/afiq/.gemini/antigravity/scratch/.secrets-dunia-sai/` (`chmod 600`, NEVER in repo) and record the **public key only** for client verification.
- [ ] **Step 5: Run `node --test tests/lesen-core.test.mjs`** and confirm PASS.

---

### Task 2: Cloudflare Pages Functions API (`functions/api/lesen/[[path]].js`)

**Files:**
- Create: `functions/api/lesen/[[path]].js`
- Test: `tests/lesen-api.test.mjs`

**Interfaces:**
- Consumes: `servers/lesen-core/catalog.js`, `servers/lesen-core/crypto.js`
- Produces HTTP endpoints on `https://dunia-sai.pages.dev/api/lesen/*`:
  - `GET /api/lesen/health` → `{ ok, service: 'dunia-sai-lesen', dbReady, signReady, adminReady, foundersRemaining, foundersLimit: 49, schoolHolidayPromo }`
  - `GET /api/lesen/catalog` → `{ ok, qrReady: true, recipientName, bankName, foundersActive, foundersSold, foundersRemaining, foundersLimit: 49, schoolHolidayPromo, schoolHolidayEndsAt, plans }`
  - `POST /api/lesen/qr/create` (`{ planId, customGames?, tipSen?, deviceId, deviceLabel?, affCode? }`) → `{ ok, orderId, planId, planName, games, baseSen, tipSen, uniqueSen, amountFormatted, recipientName, bankName, optimisticEligible, durationDays, startOnActivate }`
  - `POST /api/lesen/qr/claim` (`{ orderId, deviceId, payerName, paymentRef }`) → `{ ok, status: 'pending_verify', optimistic, orderId, code, token?, provisionalUntil? }` (issues 24h 1-device provisional license + signed `DST1.` token immediately if device is eligible!)
  - `GET /api/lesen/qr/status/:orderId?deviceId=...` → `{ ok, orderId, status, amountFormatted, code, expiresAt, reviewedAt }`
  - `POST /api/lesen/activate` (`{ code, deviceId, deviceLabel? }`) → `{ ok, token, devicesUsed, maxDevices, provisional, orderId, license }` (enforces `max_devices` in D1, activates deferred `startOnActivate` timer on first activation, returns signed offline `DST1.` token; returns `403 REVOKED`, `403 EXPIRED`, `409 DEVICE_LIMIT`)
  - `POST /api/lesen/deactivate` (`{ code, deviceId }`) → `{ ok: true }`
  - Admin endpoints (`X-Admin-Key: <DS_ADMIN_KEY>`, open CORS `*` for `file://` local HTML console):
    - `GET /api/lesen/admin/list` → `{ ok, stats, foundersSold, foundersRemaining, schoolHolidayPromo, items, qrOrders, affiliates }`
    - `POST /api/lesen/admin/issue` (`{ planId, customGames?, buyerRef?, buyerPhone?, affCode?, priceSen?, maxDevices?, durationDays?, startOnActivate?, note? }`) → `{ ok, code, planId, planName, games, maxDevices, durationDays, startOnActivate, expiresAt, priceSen }`
    - `POST /api/lesen/admin/qr-approve` (`{ orderId }`) → upgrades provisional license to permanent/full duration & full `max_devices` (5 for permanent packs, 1 for `pas_cuti`), marks `qr_orders.status = 'approved'`
    - `POST /api/lesen/admin/qr-reject` (`{ orderId, reason?, blockDevice? }`) → revokes provisional license, blocks device in `ds_blocked_devices`, marks `qr_orders.status = 'rejected'`
    - `POST /api/lesen/admin/revoke` (`{ code }`)
    - `POST /api/lesen/admin/reset-devices` (`{ code }`)

- [ ] **Step 1: Write failing end-to-end API tests in `tests/lesen-api.test.mjs`** using an in-memory SQLite-compatible mock D1 driver covering:
  - Full QR happy path (`qr/create` unique sen → `qr/claim` instant 24h provisional 1-device token → `admin/qr-approve` upgrades to 5-device permanent → 5 devices activate OK → 6th device hits `409 DEVICE_LIMIT` → `admin/reset-devices` frees slots).
  - Fraud rejection path (`qr/claim` → `admin/qr-reject` revokes code & blocks device → subsequent `activate` returns `403 REVOKED` & next `qr/create` returns `optimisticEligible: false`).
  - Founders 49-slot exhaustion (`49` active Founders licenses → `foundersRemaining === 0` → `qr/create` for `pakej_semua_founders` returns `409 FOUNDERS_SOLD_OUT` while `pakej_semua_std` RM80 succeeds).
  - RM10 School Holiday Pass (`pas_cuti`): issues `7` days during promo (`startOnActivate: true`, timer starts on first `activate`) and `2` days (48h) after `2027-01-10T23:59:59+08:00`.
  - Admin auth rejection (`403 FORBIDDEN` on missing/wrong `X-Admin-Key`).
- [ ] **Step 2: Run `node --test tests/lesen-api.test.mjs`** and confirm FAIL.
- [ ] **Step 3: Implement `functions/api/lesen/[[path]].js`** with auto-schema initialization (`CREATE TABLE IF NOT EXISTS` for `ds_licenses`, `ds_activations`, `ds_qr_orders`, `ds_blocked_devices`), origin-aware CORS (`dunia-sai.pages.dev`, `*.dunia-sai.pages.dev`, `localhost`, `127.0.0.1`; `*` on `/health`, `/catalog`, `/admin/*`), and clean error responses.
- [ ] **Step 4: Run `node --test tests/lesen-api.test.mjs`** and confirm PASS.

---

### Task 3: Offline Client Engine (`shared/js/ds-cloud-license.js`), `shared/js/lesen.js`, `shared/js/ds-save-vault.js` & `tools/kemas-kini.mjs`

**Files:**
- Create: `shared/js/ds-cloud-license.js`
- Modify: `shared/js/lesen.js`
- Modify: `shared/js/ds-save-vault.js` (exclude `ds_device_id` & device-bound tokens from portable save vault export so saves stay portable without copying device-bound tokens)
- Modify: `tools/kemas-kini.mjs` (inject `<script src="/shared/js/ds-cloud-license.js"></script>` alongside `balik.js`, and upgrade existing `<!-- dunia-sai -->` marker idempotently)
- Test: `tests/ds-cloud-client.test.mjs`

**Interfaces:**
- Produces `window.DSCloud` (synchronous + async):
  - `getDeviceId(): string`
  - `hasGame(slot: number): boolean` (100% offline synchronous Ed25519 verify across all cached tokens in `localStorage['ds_cloud_tokens_v1']`)
  - `getGameInfo(slot: number): { ok: true, code, planName, provisional, expiresAt, games } | null`
  - `listActiveTokens(): Array<VerifiedTokenRecord>`
  - `activateCode(rawText: string): Promise<{ ok: boolean, code?, games?, planName?, provisional?, expiresAt?, devicesUsed?, maxDevices?, error?, message? }>`
  - `deactivateCode(code: string): Promise<{ ok: boolean }>`
  - `reconcileAll(): Promise<void>` (silent online refresh for provisional / periodic revocation check; never fails offline)
  - `createQrOrder(params): Promise<object>`
  - `claimQrOrder(params): Promise<object>`
  - `checkQrStatus(orderId): Promise<object>`
  - `fetchCatalog(): Promise<object>`
  - `saveQrDraft(scope, draft)` / `readQrDraft(scope)`
  - `extractCode(rawText): string | null` (extracts `DS-[A-Z0-9]+-[A-Z0-9]{4}-[A-Z0-9]{4}` from pasted WhatsApp text)
- Modifies `window.DSLesen` (`shared/js/lesen.js`):
  - `isFull(game)` checks `DSCloud.hasGame(game.lic.pk2)` FIRST, then legacy `PK2-`/`v1` fallback.
  - `activateAsync(text)` detects `DS-...` codes → activates via `DSCloud.activateCode(text)` (returning unlocked games list matching existing UI), OR falls back to synchronous `DSLesen.activate(text)` for legacy `PK2-`.

- [ ] **Step 1: Write failing client engine tests in `tests/ds-cloud-client.test.mjs`** (testing offline verify, expiry enforcement while offline, device mismatch rejection, multi-token coexistence e.g. Pakej + Kotak Cilik + Ashes, and revoking 1 token without deleting others).
- [ ] **Step 2: Run `node --test tests/ds-cloud-client.test.mjs`** and confirm FAIL.
- [ ] **Step 3: Implement `shared/js/ds-cloud-license.js`** (with our generated production `DS_CLOUD_PUBKEY` embedded and TweetNaCl Ed25519 synchronous verifier), update `shared/js/lesen.js`, and update `tools/kemas-kini.mjs` so every game HTML loads `/shared/js/ds-cloud-license.js` synchronously in `<head>`.
- [ ] **Step 4: Run `node --test tests/ds-cloud-client.test.mjs`** and confirm PASS.

---

### Task 4: Wire All 15 Paid Games to `DSCloud` (100% Offline + In-Game `DS-...` Activation)

**Files:**
- Modify 13 HTML games (`app/<id>/index.html`): `kenal-jawi`, `kenal-abc`, `wira-matematik`, `hikayat-sungai`, `wonder-island`, `kembara-malaysia`, `boss-gerai`, `street-venture`, `ember-code`, `nakhoda-jawi`, `robot-rumble`, `robot-rumble-3d`, `taman-sekata`
- Modify: `app/kotak-cilik/shared/kc-licence.js`
- Modify & rebuild: `/home/afiq/.gemini/antigravity/scratch/ashes-of-the-veyr/src/core/licence.ts` + `src/components/LicenceModal.tsx` → sync `dist/` (excluding `veo_clips/`) to `app/ashes-of-the-veyr/` & rebuild `ashes-of-the-veyr-itch.zip`
- Test: `tests/games-cloud-bridge.test.mjs` + `npm test` in `ashes-of-the-veyr`

- [ ] **Step 1: Update the 13 single-file HTML games** cleanly via verified targeted edits:
  - Startup check: `if (!full && window.DSCloud && window.DSCloud.hasGame(SLOT)) { full = true; licence = window.DSCloud.getGameInfo(SLOT); }`
  - In-game unlock handler: if pasted text contains a `DS-...` code, call `window.DSCloud.activateCode(raw)` (async), show loading/status message, and unlock immediately on success (keeping existing 3-second Parental Gate intact, and zero buy buttons inside games!).
- [ ] **Step 2: Update `app/kotak-cilik/shared/kc-licence.js`** (`GAME = 15`) to check `window.DSCloud.hasGame(15)` synchronously and activate `DS-...` codes asynchronously in its modal.
- [ ] **Step 3: Update `ashes-of-the-veyr`** (`src/core/licence.ts` & `src/components/LicenceModal.tsx`) so `loadSavedLicence()` accepts `window.DSCloud?.hasGame(14)` AND `LicenceModal` activates `DS-...` codes online via `window.DSCloud.activateCode()` while preserving offline `PK2-` for standalone `itch.io`. Run `npm test && npm run build`, sync `dist/` (excluding `veo_clips/`) into `app/ashes-of-the-veyr/`, and rebuild `ashes-of-the-veyr-itch.zip`.
- [ ] **Step 4: Run `node tools/kemas-kini.mjs` and write/run `tests/games-cloud-bridge.test.mjs`** asserting all 15 paid games include `<script src="/shared/js/ds-cloud-license.js"></script>` and hook `DSCloud.hasGame`.

---

### Task 5: Update Portal Pricing, Live 49-Slot Founders Counter, RM10 Cuti Sekolah Pass & Instant DuitNow QR Checkout UI

**Files:**
- Modify: `shared/js/config.js` (update `PAKEJ`, `PAKEJ_TEMA`, `PROMOS`, `COMBOS`, `PAS_CUTI`)
- Modify: `catalog.json` (sync bundle, combos, promo metadata)
- Modify: `index.html`, `site.js`, `styles.css` (new plan grid: ⚡ Pas Cuti Sekolah 7 Hari RM10 → auto 48 Jam, 🏆 Pakej Lengkap 12 Game RM50 with live D1 49-slot badge → auto RM80, 🌟 Kombo Cilik Lengkap RM69→RM99, 👑 Kombo Sekeluarga Penuh RM79→RM109, updated 4 Thematic Combos, Kotak Cilik RM29.90, Ashes RM14.90, single games; **Sangga-style Instant DuitNow QR Unique-Sen Checkout + 24h instant unlock flow**, with WhatsApp kept cleanly as secondary support/inquiry button!)
- Modify: `app/index.html` (support async `DS-...` activation via `#lesen` and `?lesen=DS-...`, display active cloud license status, device count, provisional banner, and 1-click "Nyahaktif Peranti Ini")
- Modify: `remaja/index.html` (add Instant DuitNow QR Unique-Sen Checkout for Ashes of the Veyr RM14.90 + async `DS-...` activation in `#lesen` & `?lesen=...`)
- Modify: `promo/template.html` (reflect live RM50 49-slot Founders counter → RM80 + instant QR checkout link)

- [ ] **Step 1: Update `shared/js/config.js` and `catalog.json`** with the exact approved pricing ladder, 49-slot Founders metadata, and RM10 7-day School Holiday Pass (auto-reverts to 48h after `2027-01-10`).
- [ ] **Step 2: Upgrade `index.html`, `styles.css`, and `site.js`** to fetch live Founders count & holiday promo state from `/api/lesen/catalog` (with clean static fallback if offline), display the upgraded plans/combos, and wire the **Instant DuitNow QR Unique-Sen Checkout** (Create QR Order → Show Exact Unique Sen `RM 50.07` + Copy + 1-phone Gallery guide → Submit Name & Receipt Ref → Instant 24h Unlock + Auto-activate `/app/` + Saved `DS-...` code!), while keeping WhatsApp inquiry/support intact.
- [ ] **Step 3: Upgrade `app/index.html`, `remaja/index.html`, and `promo/template.html`** to support `DS-...` cloud activation, `?lesen=DS-...` 1-click links, provisional/permanent badges, and instant DuitNow QR on `/remaja/`.
- [ ] **Step 4: Run `node tools/kemas-kini.mjs`** and verify SSOT passes with 0 errors.

---

### Task 6: Private Admin Console (`penjana-lesen-dunia-sai-v3.html`)

**Files:**
- Create (OUTSIDE repo — private only!):
  - `/home/afiq/.gemini/antigravity/scratch/penjana-lesen-dunia-sai-v3.html`
  - `/home/afiq/Documents/work job/penjana-lesen-dunia-sai-v3.html`

- [ ] **Step 1: Build `penjana-lesen-dunia-sai-v3.html`** mirroring `penjana-lesen-sangga-digital.html`'s exact clean UX & layout, tailored to DUNIA S.A.I:
  1. **Sambungan Pelayan CloudPages (`https://dunia-sai.pages.dev/api/lesen`)** + `Admin API Key` + *Ingat dalam pelayar komputer peribadi ini* + live stats bar (`🔥 Baki Slot Pengasas RM50`, `🔔 QR Menunggu Sahkan`, `💰 Jualan QR Disahkan`, `🔑 Lesen Aktif`, `📱 DuitNow QR`, `✍️ Manual / Promo`, `⚡ Status Promo Cuti Sekolah`).
  2. **🔔 Bayaran DuitNow QR Menunggu Pengesahan** (filter tabs: Menunggu Sahkan / Disahkan / Ditolak / Semua) with **Amaun Unik Sen**, Pembayar & Resit, Pelan/Game, Kod `DS-...`, and 1-click **✅ Sahkan Bayaran** / **❌ Tiada Bayaran**.
  3. **🔑 Jana Kod Lesen Manual** — live plan picker (all 20+ plans + custom game slot checkboxes `#1–#15`), buyer ref, optional buyer WhatsApp (for 1-click `wa.me` send!), affiliate code (20%), price override (e.g. RM0 gantian untuk 1 pembeli lama!), ready-made WhatsApp message with 1-click `/app/?lesen=DS-...` or `/remaja/?lesen=DS-...` activation link.
  4. **📋 Senarai Semua Lesen Aktif dalam Cloudflare D1** — search & filter (`Semua / DuitNow QR / Manual / Aktif / Ehsan / Dibatalkan`), live device count (`X / 5`), 1-click **📋 Mesej**, **↻ Reset Peranti**, **✕ Batal Lesen**.
  5. **🤝 Ringkasan Promoter (Affiliate 20%) & Eksport CSV** computed live from Cloudflare D1 records.
- [ ] **Step 2: Syntax-check all JS in `penjana-lesen-dunia-sai-v3.html`** via `node` `vm.Script` and confirm identical copy written to both `/home/afiq/Documents/work job/penjana-lesen-dunia-sai-v3.html` and `/home/afiq/.gemini/antigravity/scratch/penjana-lesen-dunia-sai-v3.html`.

---

### Task 7: Verification, Live Browser QA, Cloudflare Secrets Setup & PR Merge

- [ ] **Step 1: Run full automated test suite**:
  - `node --test tests/lesen-core.test.mjs tests/lesen-api.test.mjs tests/ds-cloud-client.test.mjs tests/games-cloud-bridge.test.mjs`
  - `npm --prefix /home/afiq/.gemini/antigravity/scratch/ashes-of-the-veyr test`
  - `node tools/kemas-kini.mjs`
- [ ] **Step 2: Live browser QA** (local preview server with mock/real API on Desktop `1280×800` & Mobile `375×812`) verifying `/`, `/remaja/`, `/app/`, QR checkout UI, `DSCloud` offline unlock on games, `0` console errors, `0` 404s, `0` horizontal overflow.
- [ ] **Step 3: Commit on feature branch (`feat/cloudpages-d1-licensing-and-pricing`), push, open & merge PR into `main`**, sync local `main`.
- [ ] **Step 4: Set Cloudflare Pages secrets (`DS_ADMIN_KEY` & `DS_SIGN_KEY`)** — check if `wrangler` is authenticated or provide exact 2-step Cloudflare Pages Dashboard instructions + path to the locally saved keys in `/home/afiq/.gemini/antigravity/scratch/.secrets-dunia-sai/` (never printing secret values in chat logs unnecessarily; keep keys safely in the local file!).
