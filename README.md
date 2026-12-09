# Ritme Assistant

Next.js 16 (App Router) + TypeScript + Supabase. Backend API memakai Next.js Route Handlers; tidak ada server Express terpisah.

## Jalankan

```powershell
npm install
npm run dev
```

Buka http://localhost:3000 untuk landing dan http://localhost:3000/workspace untuk aplikasi. Tanpa `.env.local`, keduanya berjalan dalam mode demo. `npm run check` memeriksa TypeScript dan logika prototipe; `npm run build` memeriksa build produksi.

## Aktifkan Supabase dan Garmin pribadi

1. Buat project Supabase, jalankan `supabase/migrations/0001_initial.sql` di SQL Editor.
2. Buat/invite satu pengguna di Supabase Auth. Magic link tidak membuat pengguna baru secara otomatis.
3. Atur redirect URL Supabase ke `http://localhost:3000/auth/callback` (dan URL production nanti).
4. Salin `.env.example` menjadi `.env.local`; isi URL Supabase, publishable key, dan UUID pengguna sebagai `RITME_OWNER_USER_ID`.
5. Buat Garmin Personal API key dari Garmin Connect milikmu. Isi `GARMIN_PERSONAL_API_KEY` hanya di `.env.local` pada server, bukan di variabel `NEXT_PUBLIC_` atau browser.
6. Masuk melalui `/login`, lalu buka `/activities` dan tekan **Sinkronkan Garmin**. Tombol sync di navbar workspace juga memakai endpoint server saat Supabase dikonfigurasi.

Personal API Garmin ditujukan untuk data satu akun pribadi, bukan produk komersial multi-pengguna. Token akses dibuat server-side dari key dan tidak disimpan di browser. Untuk produk multi-pengguna, integrasi perlu beralih ke Garmin Connect Developer Program Business.

## Struktur

- `app/`: halaman Next.js dan Route Handlers TypeScript.
- `app/api/garmin/sync`: ambil 30 aktivitas terbaru dan simpan/upsert ke Supabase.
- `app/api/activities`: baca aktivitas milik akun pemilik.
- `app/activities`: tampilan data Garmin nyata setelah sync.
- `lib/`: auth, Supabase SSR, dan adapter Garmin.
- `supabase/migrations/`: tabel aktivitas dan target beserta Row Level Security.
- `prototype/`: sumber desain/demo sebelumnya.
- `public/`: aset demo yang dipakai sementara oleh halaman Next.js.

Landing dan workspace lama disajikan melalui halaman Next.js agar seluruh fungsi prototipe tetap tersedia. Isi UI lama masih memakai HTML/CSS/JavaScript yang dimuat oleh komponen Next.js; migrasi ke komponen React native akan dilakukan bertahap. Halaman `/activities`, login, dan API baru sudah menggunakan TypeScript.

## Batas saat ini

- Tanpa kredensial, Garmin dan Supabase belum dapat diuji dengan akun nyata; tidak ada koneksi yang diklaim berhasil.
- Sinkronisasi pertama membaca daftar 30 aktivitas terakhir. Detail per-km, sleep/HRV, nutrisi, dan coach AI belum dihubungkan ke data nyata; dashboard demo tetap memakai fixture.
- Rekomendasi pemulihan atau medis belum dihasilkan. Selalu tampilkan sumber/waktu data dan batasi klaim ketika metrik tidak tersedia.
- Jangan commit `.env.local`; `.gitignore` sudah mengecualikannya. Tidak ada service-role key di browser.

Referensi: https://nextjs.org/docs/app/getting-started/installation ; https://supabase.com/docs/guides/auth/server-side ; https://developer.garmin.com/gc-developer-program/personal/personal-faq/
