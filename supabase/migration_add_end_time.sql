-- Migration: tambah kolom end_time pada tabel event_schedules
-- Jalankan di Supabase Dashboard > SQL Editor

alter table public.event_schedules
  add column if not exists end_time time;
