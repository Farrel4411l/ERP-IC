# Struktur Proyek & Inventaris File IC-ERP (Versi Mendasar)

Dokumen ini memetakan struktur folder, file, dependensi NPM, dan variabel environment pada repositori **IC-ERP Versi Mendasar**.

---

## 1. Pohon Direktori

```text
IC-ERP/
├── .env.example                  # Template variabel environment
├── .gitignore                    # Aturan pengecualian Git
├── package.json                  # Metadata proyek, npm scripts, dan dependensi
├── README.md                     # Panduan cepat instalasi
├── LOGS.md                       # Riwayat pengembangan versi mendasar
├── docs/                         # Dokumentasi teknis (INDEX, STRUCTURE, ARCHITECTURE, LOGIC, DATABASE, API_ROUTES, AUDIT_NOTES)
├── data/                         # Seed & cache JSON lokal Keuangan/Kas
│   ├── initial_kas_data.json
│   └── kas_payments.json
├── supabase/                     # Skema & migrasi SQL PostgreSQL Supabase
│   ├── schema.sql
│   ├── migration_add_*.sql
│   └── migration_all.sql
├── scripts/                      # Skrip CLI seeding & diagnostik
├── public/                       # Aset statis (CSS modular, app.js, logo, foto profil)
└── src/
    ├── server.js                 # Entry point Express
    ├── config/                   # env.js & supabase.js
    ├── middleware/               # auth.js (RBAC 7 role) & session.js (flash + CSRF)
    ├── routes/                   # auth, dashboard, users, schedules, polls, finances, profile
    ├── services/                 # users, schedules, polls, finances
    ├── utils/                    # asyncHandler, format, upload (Multer 2 MB), validators
    └── views/                    # Template SSR EJS (partials, users, schedules, polls, finances, profile)
```

---

## 2. Dependensi NPM & Variabel `.env`

**Dependensi (`package.json`):** `express`, `ejs`, `@supabase/supabase-js`, `bcryptjs`, `cookie-session`, `dotenv`, `multer`.

| Variabel `.env` | Wajib? | Default | Keterangan |
| :--- | :---: | :--- | :--- |
| `SUPABASE_URL` | Ya | — | URL project Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya | — | Key server Supabase |
| `SESSION_SECRET` | Ya | — | Kunci penandatanganan `cookie-session` |
| `PORT` | Tidak | `3000` | Port HTTP server Express |
| `NODE_ENV` | Tidak | `development` | Mode server (`production` mengaktifkan cookie `secure`) |
| `APP_TIMEZONE` | Tidak | `Asia/Jakarta` | Zona waktu tampilan & kalkulasi status |
