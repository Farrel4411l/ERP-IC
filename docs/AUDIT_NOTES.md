# Catatan Audit Teknis IC-ERP (Versi Mendasar)

Dokumen ini mencatat penyelesaian 13 temuan audit teknis pada versi mendasar **IC-ERP**:

| ID | Prioritas | Ringkasan Temuan | Status |
| :---: | :---: | :--- | :---: |
| 1 | `P0` | Parsing array opsi polling `option_texts[]` / `option_links[]` (`extended: true`) | **FIXED** |
| 2 | `P1` | Kelengkapan kolom `end_time` dan `avatar_url` di `migration_all.sql` | **FIXED** |
| 3 | `P1` | Aktivasi RLS pada `design_polls` dan `design_poll_votes` | **FIXED** |
| 4 | `P1` | Pembersihan file upload avatar jika validasi CSRF gagal (`403`) | **FIXED** |
| 5 | `P2` | Pembersihan vote opsi yang dihapus saat update polling | **FIXED** |
| 6 | `P2` | Penentuan bulan kas acuan dinamis mengikuti `APP_TIMEZONE` | **FIXED** |
| 7 | `P2` | Penghapusan `requireAuth` ganda pada router profil | **FIXED** |
| 8 | `P2` | Validasi kalender nyata, `end_time > event_time`, `parseDateOnly` UTC-safe | **FIXED** |
| 9 | `P2` | Sanitasi filter `.or(...)` pencarian user (`users.service.js`) | **FIXED** |
| 10 | `P3` | Perbaikan token CSS & guard visibilitas tombol RBAC pada dashboard/jadwal/users | **FIXED** |

> *Catatan Pemisahan Repositori:* Modul fitur pengembangan mendalam (Automasi Humas, Keuangan 5-tab/RAB/Buku Kas/Laporan, Perkap & Logistik, Absensi Modular, Arsip Dokumen, Publidok Kalender Konten, dan Vercel Storage) dikelola pada repositori terpisah `ERP-IC-FEATURE-UPDATE`.
