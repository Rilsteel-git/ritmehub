# MCP lokal untuk data Ritme

Server MCP yang berjalan **hanya di komputermu** (stdio, tanpa alamat publik). Claude bisa membaca ringkasan data Ritme: tidur, HRV, denyut istirahat, Body Battery, aktivitas, kesiapan, dan rencana. **Hanya baca**: tidak ada yang bisa ditulis atau dihapus, dan tidak ada data mentah Garmin, key Garmin, atau key AI.

## Tool

| Tool | Isi |
| --- | --- |
| `ritme_today` | Perkiraan kesiapan 0–100 beserta komponennya, check-in gejala hari ini, dan saran penyesuaian sesi hari ini |
| `ritme_wellness` | Ringkasan harian: tidur, HRV, denyut istirahat, stres, Body Battery, langkah |
| `ritme_activities` | Aktivitas terbaru: jarak, durasi, detak rata-rata |
| `ritme_plan` | Target aktif dan rencana beberapa pekan ke depan |

Kesiapan adalah perkiraan Ritme, bukan skor Training Readiness Garmin.

## Memasang

1. Buat token (disimpan di `.env.mcp`, tidak ditampilkan dan tidak ikut git):

   ```powershell
   npm run mcp:token
   ```

2. Skrip mencetak satu perintah `insert into public.mcp_tokens ...` berisi **hash** token. Jalankan di database proyek yang sama dengan `.env.local`. Hash itu bukan rahasia; tokennya sendiri hanya ada di `.env.mcp`.
3. Daftarkan ke Claude Code (sesuaikan lokasi proyek):

   ```powershell
   claude mcp add ritme --scope user -- node "C:\path\ke\GarminAssistent\mcp\main.ts"
   ```

## Mencabut atau mengganti

- Cabut: `update public.mcp_tokens set revoked_at = now() where token_hash = '<hash>';`
- Ganti: `npm run mcp:token -- --rotate`, daftarkan hash baru, lalu cabut yang lama.

## Keamanan

- Database hanya menyimpan hash token. Fungsi `mcp_daily`, `mcp_activities`, dan `mcp_goals` memeriksa hash, hanya mengembalikan baris milik pemilik token, dan tidak bisa menulis.
- Tidak memakai service role key. Yang dipakai hanya publishable key dan token.
- Data yang dibaca Claude lewat MCP masuk ke percakapan, jadi perlakukan seperti data kesehatan pribadi.
- Migrasi `0010_mcp_read_access.sql` dan `0012_mcp_checkins.sql` sudah ada di staging. Untuk production perlu persetujuan terpisah.
