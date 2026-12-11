# Logika Bisnis & Algoritma IC-ERP (Versi Mendasar)

Dokumen ini merinci logika bisnis setiap modul aktif pada **IC-ERP Versi Mendasar**:

---

## 1. Autentikasi (`src/routes/auth.routes.js`)
- `username` dinormalisasi lowercase; `password` dibandingkan via `bcrypt.compare` terhadap hash user atau `DUMMY_HASH` agar waktu respons seragam.
- Login sukses mengganti objek sesi (`userId` + `csrf` baru) dan mengarahkan ke `/dashboard`.

## 2. Dashboard (`src/routes/dashboard.routes.js`)
- Menjalankan 6 query paralel (`usersService.count`, `schedulesService.countAll`, `schedulesService.countUpcoming`, `schedulesService.upcoming(5)`, `pollsService.list`, `financesService.getKasOverview`).
- Menampilkan tagihan kas pribadi bulan berjalan sesuai `currentMonthName` dan `monthlyAmount`.

## 3. Manajemen Pengguna (`src/routes/users.routes.js`, `src/services/users.service.js`)
- Validasi: `name` (2–100 char), `username` (`/^[a-z0-9_.]{3,30}$/`), `role` (7 role valid), `jabatan` (opsional <= 100 char), `password` (>= 8 char saat buat baru).
- Menangani error duplikat `23505`, sanitasi karakter `,`, `(`, `)` pada `.or(...)`, serta proteksi anti-self-demotion dan anti-self-deletion untuk Superadmin.

## 4. Jadwal Acara (`src/routes/schedules.routes.js`, `src/services/schedules.service.js`)
- Validasi tanggal kalender riil (`isValidDateString`) dan `end_time > event_time`.
- Kalkulasi status otomatis (`today`, `upcoming`, `done`) berdasarkan `todayISO()` dengan `APP_TIMEZONE` (`Asia/Jakarta`).

## 5. Design Polling (`src/routes/polls.routes.js`, `src/services/polls.service.js`)
- Mendukung 2–8 opsi desain bertautan Canva; mem-parse `option_texts[]` & `option_links[]`.
- `toggleVote()` mendukung vote/unvote/pindah pilihan, pruning vote saat opsi dihapus, dan sinkronisasi *best-effort* ke `design_poll_votes`.

## 6. Keuangan / Kas Bulanan (`src/routes/finances.routes.js`, `src/services/finances.service.js`)
- Matriks iuran kas 12 bulan (`November`–`Oktober`) periode `2026/2027` (`Rp20.000/bulan`) untuk 30 anggota pengurus.
- Mendukung toggle validasi kas secara AJAX (`Accept: application/json`) maupun form standar, lengkap dengan Optimistic UI & rollback di client.

## 7. Profil & Upload Avatar (`src/routes/profile.routes.js`, `src/utils/upload.js`)
- Ubah password mandiri dengan verifikasi password lama + indikator kekuatan password.
- Upload foto profil (`JPG`/`PNG`/`GIF`/`WebP`, maks `2 MB`) ke `public/uploads/avatars/`, menghapus foto lama, dan menyimpan URL ke `users.avatar_url`.
