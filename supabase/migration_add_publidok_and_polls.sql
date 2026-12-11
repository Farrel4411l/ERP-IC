-- ============================================================================
-- Migration: Tambah Role 'publidok' dan Tabel 'design_polls' & 'design_poll_votes'
-- Jalankan skrip ini di Supabase Dashboard → SQL Editor
-- ============================================================================

-- 1. Perbarui constraint role pada tabel users agar mendukung 'publidok'
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('superadmin', 'admin', 'acara', 'publidok'));

-- 2. Buat tabel design_polls untuk menyimpan link Canva dan informasi polling
CREATE TABLE IF NOT EXISTS public.design_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(150) NOT NULL,
  canva_link TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. Buat tabel design_poll_votes untuk menyimpan suara dari anggota
CREATE TABLE IF NOT EXISTS public.design_poll_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES public.design_polls(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (poll_id, user_id)
);

-- 4. Index untuk performa query polling dan voting
CREATE INDEX IF NOT EXISTS idx_design_polls_created_at ON public.design_polls(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_design_poll_votes_poll_id ON public.design_poll_votes(poll_id);
CREATE INDEX IF NOT EXISTS idx_design_poll_votes_user_id ON public.design_poll_votes(user_id);

-- 5. Aktifkan RLS tanpa policy publik (akses hanya lewat server service_role)
ALTER TABLE public.design_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.design_poll_votes ENABLE ROW LEVEL SECURITY;
