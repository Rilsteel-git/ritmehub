# MCP lokal untuk data Ritme

Server MCP yang berjalan **di komputermu** (stdio), dengan endpoint HTTP opsional di aplikasi (lihat bagian "Endpoint HTTP"). Claude bisa membaca ringkasan data Ritme: tidur, HRV, denyut istirahat, Body Battery, aktivitas, kesiapan, dan rencana. Secara bawaan **hanya baca**. Token yang dibuat dengan `--write` juga bisa menyimpan check-in dan target. Tidak ada tool yang menghapus data, dan tidak ada data mentah Garmin, key Garmin, atau key AI.

## Tool

| Tool | Isi |
| --- | --- |
| `ritme_today` | Perkiraan kesiapan 0–100 beserta komponennya, check-in gejala hari ini, dan saran penyesuaian sesi hari ini |
| `ritme_wellness` | Ringkasan harian: tidur, HRV, denyut istirahat, stres, Body Battery, langkah |
| `ritme_activities` | Aktivitas terbaru: jarak, durasi, detak rata-rata |
| `ritme_plan` | Target aktif dan rencana beberapa pekan ke depan |

Tool tulis (hanya jalan dengan token `--write`):

| Tool | Isi |
| --- | --- |
| `ritme_save_checkin` | Simpan check-in gejala (sehat, lemas, demam, sakit) untuk hari ini atau sampai 30 hari ke belakang |
| `ritme_set_target` | Buat target aktif baru; target lama dipindah ke riwayat, tidak dihapus |
| `ritme_import_activities` | Impor riwayat aktivitas dari aplikasi lain (misalnya Strava), maksimal 500 per panggilan. Hanya menambah; impor ulang tidak membuat baris ganda, dan yang cocok dengan aktivitas Garmin dilewati |
| `ritme_update_target` | Ubah nama event, tanggal, waktu target, atau hari latihan pada target aktif |

Kesiapan adalah perkiraan Ritme, bukan skor Training Readiness Garmin.

## Memasang

1. Buat token (disimpan di `.env.mcp`, tidak ditampilkan dan tidak ikut git):

   ```powershell
   npm run mcp:token            # hanya baca
   npm run mcp:token -- --write # boleh menulis
   ```

2. Skrip mencetak satu perintah `insert into public.mcp_tokens ...` berisi **hash** token. Jalankan di database proyek yang sama dengan `.env.local`. Hash itu bukan rahasia; tokennya sendiri hanya ada di `.env.mcp`.
3. Daftarkan ke Claude Code (sesuaikan lokasi proyek):

   ```powershell
   claude mcp add ritme --scope user -- node "C:\path\ke\GarminAssistent\mcp\main.ts"
   ```

## Endpoint HTTP (untuk klien yang tidak bisa menjalankan proses lokal)

Aplikasi juga menyajikan server yang sama di `POST /api/mcp` (Streamable HTTP, tanpa sesi). Pakai ini bila klien tidak bisa menjalankan `mcp/main.ts`, misalnya klien yang hanya mendukung server MCP lewat HTTP.

- Autentikasi: header `Authorization: Bearer <token>`, token `ritme_mcp_…` yang sama dengan yang dibuat `npm run mcp:token`. Token hanya diteruskan ke fungsi `mcp_*` (yang memeriksa hash-nya); tidak disimpan di server dan tidak memakai service role key.
- Tanpa token atau bentuk token salah → `401`. `GET` dan `DELETE` → `405`.
- Tool dan izin tulis sama persis dengan versi lokal: token tanpa `--write` tetap hanya baca.
- Hanya pakai lewat HTTPS. Token ini membuka data kesehatan, jadi buat token **khusus perangkat/klien** ini dan cabut bila perangkat hilang.
- Contoh `.mcp.json` untuk plugin:

  ```json
  {
    "mcpServers": {
      "ritme": {
        "type": "http",
        "url": "https://<domain-aplikasi>/api/mcp",
        "headers": { "Authorization": "Bearer ${RITME_MCP_TOKEN}" }
      }
    }
  }
  ```

## Mencabut atau mengganti

- Cabut: `update public.mcp_tokens set revoked_at = now() where token_hash = '<hash>';`
- Ganti: `npm run mcp:token -- --rotate`, daftarkan hash baru, lalu cabut yang lama.

## Keamanan

- Database hanya menyimpan hash token. Fungsi `mcp_*` memeriksa hash dan hanya menyentuh baris milik pemilik token. Fungsi baca tidak bisa menulis. Fungsi tulis (`mcp_save_checkin`, `mcp_save_goal`, `mcp_update_goal`) juga memeriksa kolom `can_write`, memvalidasi semua nilai, dan tidak bisa menghapus data. Token lama tetap hanya baca.
- Tidak memakai service role key. Yang dipakai hanya publishable key dan token.
- Data yang dibaca Claude lewat MCP masuk ke percakapan, jadi perlakukan seperti data kesehatan pribadi.
- Migrasi `0010_mcp_read_access.sql` dan `0012_mcp_checkins.sql` sudah ada di staging. `0014_mcp_write_access.sql` baru; untuk production perlu persetujuan terpisah.
