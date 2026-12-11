# Arsitektur & Cara Kerja Sistem IC-ERP (Versi Mendasar)

Dokumen ini menjelaskan arsitektur **IC-ERP Versi Mendasar** — aplikasi monolitik **Server-Side Rendered (SSR)** berbasis Node.js + Express + EJS dengan database Supabase (PostgreSQL).

---

## 1. Gambaran Arsitektur Umum

```mermaid
flowchart TB
    Browser["Browser Pengguna (EJS HTML + Vanilla JS + Modular CSS)"]
    subgraph Express["Express Application Server (src/server.js)"]
        Static["express.static(public/)"]
        Parsers["urlencoded(extended:true) + json + cookie-session"]
        SessionMW["flash + csrf Middleware"]
        AuthMW["requireAuth + requireRole (RBAC)"]
        Routes["Route Handlers (/login, /dashboard, /users, /schedules, /polls, /keuangan, /profile)"]
        Services["Business Services (users, schedules, polls, finances)"]
        Views["EJS View Engine (src/views/*)"]
    end
    Supabase[("Supabase PostgreSQL\n5 Tabel + RLS")]
    LocalJSON[("Local JSON Cache\ndata/kas_payments.json")]
    LocalDisk[("Local File Storage\npublic/uploads/avatars/")]

    Browser <--> Static --> Parsers --> SessionMW --> AuthMW --> Routes
    Routes --> Services
    Routes --> Views --> Browser
    Services <--> Supabase
    Services <--> LocalJSON
    Routes <--> LocalDisk
```

---

## 2. Keamanan, Sesi, CSRF & RBAC

- **Sesi & CSRF (`cookie-session`, `src/middleware/session.js`):**
  - Cookie `jadwal.sid` (`httpOnly: true`, `sameSite: 'lax'`, `secure: NODE_ENV === 'production'`).
  - Token CSRF diverifikasi via `crypto.timingSafeEqual`; upload avatar (`multipart/form-data`) diverifikasi via `verifyCsrfManual` setelah Multer, dan file terlanjur tulis otomatis dihapus jika CSRF gagal.
- **Autentikasi (`src/middleware/auth.js`):**
  - `requireAuth` memuat ulang data user dari tabel `users` di setiap request agar perubahan role/penghapusan akun berlaku seketika.
  - Password di-hash memakai `bcryptjs` (cost 10) + proteksi timing attack (`DUMMY_HASH`).

### Matriks Hak Akses (RBAC — Versi Mendasar)

| Modul / Fitur | `superadmin` | `admin` | `acara` | `publidok` | `perkap` | `humas` | `bendahara` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dashboard & Profil** (`/dashboard`, `/profile`) | Penuh | Penuh | Penuh | Penuh | Penuh | Penuh | Penuh |
| **Jadwal Acara** (`/schedules`) | CRUD | CRUD | CRUD | Lihat | Lihat | Lihat | Lihat |
| **Design Polling** (`/polls`) | CRUD + Vote | Lihat + Vote | Lihat + Vote | CRUD + Vote | Lihat + Vote | Lihat + Vote | Lihat + Vote |
| **Keuangan / Kas Bulanan** (`/keuangan`) | Validasi | Lihat | — | — | — | — | Validasi |
| **Pengguna** (`/users`) | CRUD* | Lihat | — | — | — | — | — |

*\*Superadmin tidak dapat mengubah role atau menghapus akun miliknya sendiri.*

---

## 3. Penyimpanan Data Hybrid

- **Keuangan / Kas (`src/services/finances.service.js`):** Sinkronisasi tabel `kas_payments` dengan file lokal `data/kas_payments.json` (beserta auto-seeding dari `data/initial_kas_data.json` bila tabel Supabase masih kosong).
- **Design Polling (`src/services/polls.service.js`):** Metadata opsi & suara dikodekan dengan marker `<!--POLL_DATA-->` di `design_polls.description` serta disinkronkan ke `options` (JSONB) dan `design_poll_votes`.
