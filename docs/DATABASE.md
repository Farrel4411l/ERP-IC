# Skema Database, Migrasi SQL & Skrip Seeding IC-ERP

Dokumen ini merinci seluruh struktur tabel PostgreSQL di **Supabase**, relasi antar tabel, kebijakan keamanan (RLS), urutan migrasi SQL yang benar, serta daftar lengkap skrip utilitas di direktori `scripts/`.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users {
        uuid id PK "default gen_random_uuid()"
        text name "NOT NULL"
        text username UK "NOT NULL, UNIQUE"
        text password_hash "NOT NULL (bcrypt cost 10)"
        text role "NOT NULL, CHECK 7 roles"
        text jabatan "NULL, CHECK <= 100 chars"
        text avatar_url "NULL"
        timestamptz created_at "NOT NULL, default now()"
        timestamptz updated_at "NOT NULL, default now()"
    }

    event_schedules {
        uuid id PK "default gen_random_uuid()"
        text title "NOT NULL"
        date event_date "NOT NULL (indexed)"
        time event_time "NULL"
        time end_time "NULL"
        text location "NULL"
        text description "NULL"
        uuid created_by FK "NULL -> users.id ON DELETE SET NULL"
        timestamptz created_at "NOT NULL, default now()"
        timestamptz updated_at "NOT NULL, default now()"
    }

    design_polls {
        uuid id PK "default gen_random_uuid()"
        varchar title "NOT NULL (150)"
        text canva_link "NOT NULL"
        text description "NULL (berisi teks + <!--POLL_DATA--> JSON)"
        jsonb options "default '[]'::jsonb"
        uuid created_by FK "NULL -> users.id ON DELETE SET NULL"
        timestamptz created_at "NOT NULL (indexed DESC)"
        timestamptz updated_at "NOT NULL"
    }

    design_poll_votes {
        uuid id PK "default gen_random_uuid()"
        uuid poll_id FK "NOT NULL -> design_polls.id ON DELETE CASCADE"
        uuid user_id FK "NOT NULL -> users.id ON DELETE CASCADE"
        text option_id "default '1'"
        timestamptz created_at "NOT NULL"
    }

    kas_payments {
        uuid id PK "default gen_random_uuid()"
        uuid user_id FK "NOT NULL -> users.id ON DELETE CASCADE"
        varchar period "NOT NULL, default '2026/2027'"
        varchar month_name "NOT NULL (20)"
        int month_index "NOT NULL (1..12)"
        numeric amount "NOT NULL, default 20000"
        boolean is_paid "NOT NULL, default false"
        uuid validated_by FK "NULL -> users.id ON DELETE SET NULL"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }

    users ||--o{ event_schedules : "creates (created_by)"
    users ||--o{ design_polls : "creates (created_by)"
    users ||--o{ design_poll_votes : "casts (user_id)"
    design_polls ||--o{ design_poll_votes : "receives (poll_id)"
    users ||--o{ kas_payments : "owns (user_id)"
    users ||--o{ kas_payments : "validates (validated_by)"
```

---

## 2. Spesifikasi Detail Tabel (`public.*`)

### 1. `public.users`
Menyimpan seluruh akun pengguna organisasi (tidak ada tabel auth terpisah; tidak menggunakan Supabase Auth).
- **Constraint Role (`users_role_check`):**
  `role IN ('superadmin', 'admin', 'acara', 'publidok', 'perkap', 'humas', 'bendahara')`
- **Constraint Jabatan:** `char_length(jabatan) <= 100`
- **Constraint Unik:** `username UNIQUE` (PostgreSQL error `23505` ditangani khusus di `users.routes.js`).
- **RLS:** **Aktif** (tanpa policy → diblokir untuk key `anon`, hanya bisa diakses server via `service_role`).

### 2. `public.event_schedules`
Menyimpan daftar jadwal kegiatan dan acara organisasi.
- **Relasi:** `created_by` merujuk ke `users(id) ON DELETE SET NULL`.
- **Index:** `event_schedules_date_idx` pada `(event_date)`.
- **Kolom Tambahan:** `end_time` (`time`) ditambahkan melalui `migration_add_end_time.sql`.
- **RLS:** **Aktif** (tanpa policy).

### 3. `public.design_polls`
Menyimpan daftar polling perbandingan desain dari Divisi Publidok.
- **Relasi:** `created_by` merujuk ke `users(id) ON DELETE SET NULL`.
- **Index:** `idx_design_polls_created_at` pada `(created_at DESC)`.
- **Catatan Kolom Khusus:**
  - `options` (`JSONB`, default `'[]'::jsonb`) menyimpan array `{ id, text, link }`.
  - `description` (`TEXT`) oleh `polls.service.js` juga dipakai menyimpan teks deskripsi + delimiter `\n<!--POLL_DATA-->{"options":[...],"votes":{...}}`.
- **RLS:** **Aktif** (tanpa policy setelah perbaikan pada migrasi).

### 4. `public.design_poll_votes`
Menyimpan catatan suara anggota secara relasional (1 anggota = 1 suara per polling).
- **Relasi:**
  - `poll_id` → `design_polls(id) ON DELETE CASCADE`
  - `user_id` → `users(id) ON DELETE CASCADE`
- **Constraint Unik:** `UNIQUE (poll_id, user_id)` (`design_poll_votes_poll_id_user_id_key`).
- **Index:** `idx_design_poll_votes_poll_id` dan `idx_design_poll_votes_user_id`.
- **Catatan Runtime:** Saat ini `polls.service.js` menulis (*best-effort sync*) ke tabel ini saat `toggleVote()`, namun membaca hasil suara dari `votesMap` di `design_polls.description`.
- **RLS:** **Aktif** (tanpa policy setelah perbaikan pada migrasi).

### 5. `public.kas_payments`
Menyimpan status pembayaran iuran kas bulanan anggota per periode kepengurusan.
- **Relasi:**
  - `user_id` → `users(id) ON DELETE CASCADE`
  - `validated_by` → `users(id) ON DELETE SET NULL` (mencatat ID Bendahara/Superadmin yang memvalidasi)
- **Constraint Unik:** `UNIQUE (user_id, period, month_name)` (dipakai sebagai `onConflict` saat `upsert`).
- **Index:** `idx_kas_payments_user_id`, `idx_kas_payments_period`, `idx_kas_payments_month`.
- **RLS:** **Aktif** (tanpa policy).

---

## 3. Inventaris File Migrasi SQL (`supabase/`)

| Urutan | Nama File | Perubahan yang Diterapkan | Tercakup di `migration_all.sql`? |
| :---: | :--- | :--- | :---: |
| 1 | `schema.sql` | Ekstensi `pgcrypto`, tabel `users` (2 role) & `event_schedules`, index tanggal, RLS | *(Base schema — harus dijalankan dulu)* |
| 2 | `migration_add_end_time.sql` | Tambah kolom `event_schedules.end_time` (`time`) | Ya *(ditambahkan di Fase 9)* |
| 3 | `migration_add_jabatan.sql` | Tambah kolom `users.jabatan` (`text`, maks 100) | Ya |
| 4 | `migration_add_role_acara.sql` | Perluas `users_role_check` + `'acara'` | Ya *(diganti versi 7 role)* |
| 5 | `migration_add_publidok_and_polls.sql` | Perluas role + `'publidok'`, buat `design_polls` & `design_poll_votes` (+ RLS) | Ya |
| 6 | `migration_comparison_polls.sql` | Tambah `design_polls.options` (`jsonb`) & `design_poll_votes.option_id` (`text`) | Ya |
| 7 | `migration_add_perkap_humas_bendahara.sql` | Perluas `users_role_check` ke semua 7 role | Ya |
| 8 | `migration_add_keuangan_kas.sql` | Buat tabel `kas_payments`, 3 index, dan aktifkan RLS | Ya |
| 9 | `migration_add_avatar.sql` | Tambah kolom `users.avatar_url` (`text`) | Ya *(ditambahkan di Fase 9)* |
| — | `migration_all.sql` | Skrip gabungan migrasi lengkap #2 s.d. #9 (termasuk RLS) | — |

### Urutan Eksekusi yang Benar untuk Setup Database Baru
Jika melakukan instalasi dari project Supabase kosong, jalankan file berikut di **Supabase SQL Editor** secara berurutan:
1. `supabase/schema.sql`
2. `supabase/migration_all.sql`

---

## 4. Penyimpanan Data Lokal (`data/`)

| File | Fungsi |
| :--- | :--- |
| `data/initial_kas_data.json` | Data snapshot awal pembayaran kas periode `2026/2027` untuk 30 anggota pengurus (nominal `20000`, 12 bulan `November`–`Oktober`). Dijadikan sumber salinan otomatis jika `kas_payments.json` belum ada. |
| `data/kas_payments.json` | File cache baca/tulis lokal yang dibaca dan ditulis ulang oleh `src/services/finances.service.js` pada setiap operasi validasi kas, sekaligus menjadi sumber auto-seeding tabel `kas_payments` di Supabase jika tabel masih kosong. |

---

## 5. Katalog Skrip CLI (`scripts/`)

| File | Perintah | Fungsi & Catatan |
| :--- | :--- | :--- |
| `scripts/seed.js` | `npm run seed` | Upsert 2 akun dasar (`superadmin` dan `admin`) berdasarkan `SEED_*` di `.env` (default: `Superadmin123!` / `Admin123!`). |
| `scripts/seed-divisi-acara.js` | `node scripts/seed-divisi-acara.js` | Insert/update 7 anggota Divisi Acara (`role: 'acara'`, password default `'password123'`). *Catatan: jika user sudah ada, password lama tidak ditimpa.* |
| `scripts/seed-users.js` | `node scripts/seed-users.js` | Insert/update 14 akun (Pengurus Inti, Keilmuan, dan Divisi Acara — versi sebelum 30 anggota lengkap). |
| `scripts/seed-all-users.js` | `node scripts/seed-all-users.js` | **Skrip seeding resmi terkini:** Menghapus akun uji `test_check_role` (jika ada), lalu insert/update seluruh **30 pengurus Informatics Community** sesuai daftar kas resmi (5 Pengurus Inti, 7 Acara, 6 Publidok, 3 Humas, 4 Keilmuan, 5 Perkap; password awal `'password123'`). |
| `scripts/check-avatar-col.js` | `node scripts/check-avatar-col.js` | Melakukan query `SELECT id, avatar_url FROM users LIMIT 1` untuk memverifikasi apakah `migration_add_avatar.sql` sudah dijalankan; mencetak instruksi SQL bila kode error `42703` muncul. |
| `scripts/check-deps.js` | `node scripts/check-deps.js` | Memeriksa apakah package `multer` dan `sharp` terpasang di `node_modules` (`sharp` opsional dan tidak dipakai di kode produksi). |
| `scripts/verify-dashboard-logo.js` | `node scripts/verify-dashboard-logo.js` | Smoke test HTTP ke `http://localhost:3000`: mengecek status `/web_logo.png`, lalu melakukan login otomatis (lengkap dengan ekstraksi token CSRF & cookie jar) untuk akun `melvin`, `chelsea`, dan `hansen` (memakai password `'password123'`) guna memverifikasi render logo dan label status kas di `/dashboard`. |
