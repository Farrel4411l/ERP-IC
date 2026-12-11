-- ============================================================================
-- Migration: Tambah Role 'perkap', 'humas', dan 'bendahara'
-- Jalankan skrip ini di Supabase Dashboard → SQL Editor
-- ============================================================================

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('superadmin', 'admin', 'acara', 'publidok', 'perkap', 'humas', 'bendahara'));
