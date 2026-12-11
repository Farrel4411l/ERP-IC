# Catatan Riwayat Pengembangan IC-ERP (Versi Mendasar)

Dokumen ini mencatat riwayat pengembangan inti **IC-ERP Versi Mendasar** (Auth, Dashboard, Pengguna 7 Role, Jadwal Acara, Design Polling, Keuangan Kas Bulanan, Profil/Avatar).

---

## Ringkasan Fase Pengembangan Inti

| Fase | Ringkasan Fitur | Role Aktif | Tabel Database |
| :--- | :--- | :--- | :--- |
| **Fase 1** | Fondasi Sistem *Jadwal Acara*, Autentikasi (`bcrypt` + CSRF), Manajemen Pengguna, & CRUD Jadwal | `superadmin`, `admin` | `users`, `event_schedules` |
| **Fase 2** | Dukungan Divisi Acara & kolom jam selesai `end_time` | + `acara` | `users`, `event_schedules` |
| **Fase 3** | Modul *Design Polling* Perbandingan Desain (`<!--POLL_DATA-->` & `options` JSONB) | + `publidok` | + `design_polls`, `design_poll_votes` |
| **Fase 4** | Ekspansi 7 role, seeding 30 pengurus, Modul *Keuangan/Kas* 12 bulan, & Profil/Upload Avatar | + `perkap`, `humas`, `bendahara` | + `kas_payments`, `users.avatar_url` |
| **Fase 5** | Redesign halaman login & penutupan 13 temuan audit teknis (`P0`–`P3`) | Semua 7 role | Semua tabel + RLS |
| **Pemisahan HAKI 1** | Penyesuaian repositori **IC-ERP Versi Mendasar** (tanpa modul fitur lanjutan divisi) | Semua 7 role | 5 tabel inti + RLS |
