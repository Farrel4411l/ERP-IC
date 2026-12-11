-- ============================================================================
-- Migration: Polling Perbandingan Desain (WhatsApp-style Comparison Poll)
-- Jalankan di Supabase Dashboard → SQL Editor
-- ============================================================================

-- 1. Tambah kolom options (JSONB) pada tabel design_polls
ALTER TABLE public.design_polls
  ADD COLUMN IF NOT EXISTS options JSONB DEFAULT '[]'::jsonb;

-- 2. Tambah kolom option_id (TEXT) pada tabel design_poll_votes
ALTER TABLE public.design_poll_votes
  ADD COLUMN IF NOT EXISTS option_id TEXT DEFAULT '1';

-- 3. Pastikan constraint UNIQUE(poll_id, user_id) aktif
-- Setiap user hanya bisa memilih salah satu desain
ALTER TABLE public.design_poll_votes
  DROP CONSTRAINT IF EXISTS design_poll_votes_poll_id_user_id_key;

ALTER TABLE public.design_poll_votes
  ADD CONSTRAINT design_poll_votes_poll_id_user_id_key
  UNIQUE (poll_id, user_id);
