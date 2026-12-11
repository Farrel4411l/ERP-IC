# IC-ERP — Sistem Informasi Operasional Dasar Informatics Community

Aplikasi web **Server-Side Rendered (SSR)** berbasis **Node.js + Express + EJS** dengan database **Supabase (PostgreSQL)** untuk operasional mendasar organisasi kampus **Informatics Community** (IBI Kwik Kian Gie).

> *Catatan Versi:* Repositori ini memuat **IC-ERP Versi Mendasar (Core)** — meliputi Autentikasi, Dashboard, Manajemen Pengguna (7 Role), Jadwal Acara, Design Polling, Keuangan Kas Bulanan, dan Profil/Avatar. Fitur lanjutan & pengembangan divisi tersedia terpisah pada repositori `ERP-IC-FEATURE-UPDATE`.

## Fitur Utama

- **Autentikasi & Keamanan Sesi:** Login berbasis `bcryptjs`, cookie sesi `httpOnly`, serta proteksi CSRF di semua form.
- **Manajemen Pengguna (7 Role):** `superadmin`, `admin`, `acara`, `publidok`, `perkap`, `humas`, `bendahara` beserta jabatan dan foto profil.
- **Jadwal Acara:** CRUD jadwal kegiatan beserta status waktu (`Hari ini`, `Akan datang`, `Selesai`).
- **Design Polling:** Polling perbandingan desain (tautan Canva, 2–8 opsi, 1 suara per anggota).
- **Keuangan Kas Bulanan:** Checklist iuran kas bulanan 12 bulan untuk 30 anggota kepengurusan.
- **Profil Akun:** Upload/hapus foto profil (Multer) & ubah password mandiri.

## Cara Menjalankan

1. Jalankan `supabase/schema.sql` dilanjutkan `supabase/migration_all.sql` di **Supabase SQL Editor**.
2. Salin `.env.example` menjadi `.env`, lalu isi `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `SESSION_SECRET`.
3. Pasang dependency dan jalankan seed awal:
   ```bash
   npm install
   npm run seed      # akun superadmin & admin
   npm run seed:all  # 30 akun pengurus Informatics Community
   npm run dev       # atau: npm start
   ```
4. Buka `http://localhost:3000`.

Dokumentasi teknis lengkap tersedia di [LOGS.md](./LOGS.md) dan [docs/INDEX.md](./docs/INDEX.md).
