# Ritme Assistant

Next.js 16 (App Router) + TypeScript + Supabase. Backend API memakai Next.js Route Handlers; tidak ada server Express terpisah.

## Jalankan

```powershell
npm install
npm run dev
```

Buka http://localhost:3000 untuk landing. Workspace (`/workspace`) hanya terbuka setelah login, jadi butuh Supabase di `.env.local` (lihat di bawah).

### Script

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` / `npm start` | Build dan jalankan produksi |
| `npm run typecheck` | Generate route types lalu `tsc --noEmit` |
| `npm run lint` / `lint:fix` | ESLint (flat config `eslint-config-next`) |
| `npm run format` / `format:check` | Prettier untuk `src/` dan config |
| `npm test` | Unit test logika workspace (`tests/`, `node --test` dengan TypeScript native) |
| `npm run tokens` / `tokens:check` | Generate / periksa `src/styles/tokens.css` (tema Tailwind) dari `design/tokens.json` |
| `npm run check` | Semua pemeriksaan di atas; jalankan sebelum membuka PR |

## Alur branch

- `production`: kode yang berjalan di produksi. Hanya menerima merge dari `staging`.
- `staging`: integrasi dan uji sebelum rilis. Semua pekerjaan masuk ke sini lewat pull request.
- Branch kerja dibuat dari `staging`, satu branch per pekerjaan: `feat/…` (fitur), `fix/…` (perbaikan), `refactor/…` (struktur tanpa ubah perilaku), `chore/…` (tooling/konfigurasi), `docs/…`.
- CI (`.github/workflows/ci.yml`) menjalankan `npm run check` dan `npm run build` pada setiap PR serta push ke `staging`/`production`. Build berjalan dalam mode demo tanpa secret.
- Pesan commit mengikuti Conventional Commits (`feat(api): …`, `fix: …`). `npm run check` dan `npm run build` harus lulus sebelum PR.

## Aktifkan Supabase dan Garmin pribadi

1. Buat project Supabase, jalankan `supabase/migrations/0001_initial.sql` di SQL Editor.
2. Buat/invite satu pengguna di Supabase Auth. Magic link tidak membuat pengguna baru secara otomatis.
3. Atur redirect URL Supabase ke `http://localhost:3000/auth/callback` (dan URL production nanti).
4. Salin `.env.example` menjadi `.env.local`; isi URL Supabase, publishable key, dan UUID pengguna sebagai `RITME_OWNER_USER_ID`.
5. Buat Garmin Personal API key dari Garmin Connect milikmu. Tempel key itu di **Pengaturan → Hubungkan Garmin** setelah login; key disimpan terenkripsi di Supabase Vault (migrasi `0005`), tidak ada variabel lingkungan Garmin.
6. Masuk melalui `/login`, tekan **Sinkronkan** di header workspace, lalu buka **Aktivitas Garmin** (`/workspace/activities`).

Personal API Garmin ditujukan untuk data satu akun pribadi, bukan produk komersial multi-pengguna. Token akses dibuat server-side dari key terenkripsi dan tidak disimpan di browser. Untuk produk multi-pengguna, integrasi perlu beralih ke Garmin Connect Developer Program Business.

## Struktur

```
src/
  app/                    Routing saja: halaman tipis + Route Handlers
    (marketing)/          Landing "/"
    (app)/workspace/      Workspace (perlu login pemilik): hari ini, run, history, plan, coach, activities, settings, profile
    (auth)/               /login, /auth/callback
    api/                  /api/activities, /api/garmin/sync, /api/status, /api/auth/login, /api/auth/register
  features/               Logika per domain
    activities/           query, format, ActivityTable
    auth/                 ownerSession, guard workspace
    garmin/               klien Personal API, mapper murni, layanan sync
    workspace/            logika murni (split, filter tanggal, coach demo), komponen, Server Actions
  lib/                    Infrastruktur bersama (Supabase SSR)
  proxy.ts                Refresh sesi Supabase
  styles/                 Entry Tailwind (app.css) + tokens.css hasil generate
design/tokens.json        Sumber design token → `npm run tokens`
tests/                    Unit test (node --test)
docs/                     PRD, PM handoff, design system, catatan verifikasi
supabase/migrations/      Skema + Row Level Security
scripts/                  sync-tokens.ts
```

Route group `(marketing)`, `(app)`, `(auth)` tidak mengubah URL. Kode di `features/*` yang mengakses secret atau database memakai `import 'server-only'`.

Seluruh UI ditulis dalam TypeScript + Tailwind CSS. Workspace memakai Server Components; pilihan tampilan (sesi, split, filter tanggal) disimpan di URL (`searchParams`), sedangkan target, penanda rencana, dan chat demo disimpan lewat Server Actions di cookie httpOnly. Komponen client hanya dipakai bila perlu interaksi browser (navigasi aktif, sinkronisasi, validasi filter). Tautan lama seperti `/workspace#settings` dan `/app.html` diarahkan ke route barunya.

## Kontrak API

Semua route `/api/*` mengembalikan error dengan bentuk yang sama (`src/lib/http.ts`):

```json
{ "error": { "code": "unauthenticated", "message": "Masuk terlebih dahulu." } }
```

Kode: `invalid_request` (400), `unauthenticated` (401), `forbidden` (403), `internal` (500), `upstream_failed` (502), `not_configured` (503). Pesan ditujukan ke pengguna dan tidak pernah memuat secret atau detail upstream.

Konfigurasi dibaca hanya lewat `src/lib/env/public.ts` (nilai publik Supabase) dan `src/lib/env/server.ts` (owner UUID; `server-only`). Tipe tabel Supabase ada di `src/types/database.ts`; perbarui bersama migrasi.

## Batas saat ini

- Tanpa kredensial, Garmin dan Supabase belum dapat diuji dengan akun nyata; tidak ada koneksi yang diklaim berhasil.
- Sinkronisasi pertama membaca daftar 30 aktivitas terakhir. Detail per-km, sleep/HRV, nutrisi, dan coach AI belum dihubungkan ke data nyata; dashboard demo tetap memakai fixture.
- Rekomendasi pemulihan atau medis belum dihasilkan. Selalu tampilkan sumber/waktu data dan batasi klaim ketika metrik tidak tersedia.
- Jangan commit `.env.local`; `.gitignore` sudah mengecualikannya. Tidak ada service-role key di browser.

Referensi: https://nextjs.org/docs/app/getting-started/installation ; https://supabase.com/docs/guides/auth/server-side ; https://developer.garmin.com/gc-developer-program/personal/personal-faq/
