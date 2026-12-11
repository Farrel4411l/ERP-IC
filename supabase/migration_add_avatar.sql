-- Migration: Tambah kolom avatar_url pada tabel users
-- Jalankan di Supabase Dashboard → SQL Editor

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS avatar_url TEXT DEFAULT NULL;
