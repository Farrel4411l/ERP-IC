-- Migration: Tambah kolom jabatan pada tabel users
-- Jalankan di Supabase Dashboard → SQL Editor

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS jabatan TEXT DEFAULT NULL CHECK (char_length(jabatan) <= 100);

-- Contoh update jabatan (opsional):
-- UPDATE users SET jabatan = 'Ketua Umum' WHERE username = 'superadmin';
