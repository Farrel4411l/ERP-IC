# Dokumentasi Teknis IC-ERP (Versi Mendasar)

Pusat dokumentasi teknis **IC-ERP Versi Mendasar** — portal operasional internal **Informatics Community** berbasis **Node.js, Express, EJS, dan Supabase (PostgreSQL)**.

---

## Daftar Dokumen

| Dokumen | Lokasi | Fokus Pembahasan |
| :--- | :--- | :--- |
| **Riwayat Pengembangan** | [LOGS.md](../LOGS.md) | Kronologi perkembangan versi mendasar |
| **Struktur Proyek** | [STRUCTURE.md](./STRUCTURE.md) | Pohon direktori, daftar file, dependensi NPM, dan variabel `.env` |
| **Arsitektur & Cara Kerja** | [ARCHITECTURE.md](./ARCHITECTURE.md) | Arsitektur SSR berlapis, middleware, keamanan CSRF/session, matriks RBAC dasar, dan CSS modular |
| **Logika Bisnis** | [LOGIC.md](./LOGIC.md) | Logika Auth, Dashboard, Users, Jadwal Acara, Design Polling, Keuangan Kas Bulanan, dan Profil |
| **Database & Migrasi** | [DATABASE.md](./DATABASE.md) | ERD 5 tabel inti PostgreSQL Supabase, RLS, dan skrip CLI `scripts/` |
| **Referensi Route & Endpoint** | [API_ROUTES.md](./API_ROUTES.md) | Daftar endpoint HTTP GET/POST, guard role, dan CSRF |
| **Catatan Audit** | [AUDIT_NOTES.md](./AUDIT_NOTES.md) | Ringkasan perbaikan temuan audit keamanan & stabilitas |
