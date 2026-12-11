-- Migration: Tambah role 'acara' pada tabel users
-- Jalankan di Supabase Dashboard > SQL Editor

alter table public.users
  drop constraint if exists users_role_check;

alter table public.users
  add constraint users_role_check check (role in ('superadmin', 'admin', 'acara'));
