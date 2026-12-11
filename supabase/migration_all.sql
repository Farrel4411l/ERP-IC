-- ============================================================================
-- Migration Gabungan Semua Fitur (Terbaru):
-- 1. Role: 'superadmin', 'admin', 'acara', 'publidok', 'perkap', 'humas', 'bendahara'
-- 2. Kolom 'jabatan' & 'avatar_url' pada tabel users
-- 3. Kolom 'end_time' pada tabel event_schedules
-- 4. Tabel 'design_polls' (dengan kolom options JSONB untuk perbandingan + RLS)
-- 5. Tabel 'design_poll_votes' (dengan kolom option_id TEXT, 1 user = 1 pilihan + RLS)
-- 6. Tabel 'kas_payments' (pembayaran kas per bulan untuk panel Keuangan + RLS)
-- Jalankan di Supabase Dashboard → SQL Editor
-- ============================================================================

-- 1. Update constraint role pada tabel users
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('superadmin', 'admin', 'acara', 'publidok', 'perkap', 'humas', 'bendahara'));

-- 2. Tambah kolom jabatan & avatar_url pada users jika belum ada
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS jabatan TEXT DEFAULT NULL
  CHECK (char_length(jabatan) <= 100);

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS avatar_url TEXT DEFAULT NULL;

-- 2b. Tambah kolom end_time pada event_schedules jika belum ada
ALTER TABLE public.event_schedules
  ADD COLUMN IF NOT EXISTS end_time time;

-- 3. Tabel design_polls (link Canva dan polling desain perbandingan)
CREATE TABLE IF NOT EXISTS public.design_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(150) NOT NULL,
  canva_link TEXT NOT NULL,
  description TEXT,
  options JSONB DEFAULT '[]'::jsonb,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.design_polls
  ADD COLUMN IF NOT EXISTS options JSONB DEFAULT '[]'::jsonb;

-- 4. Tabel design_poll_votes (suara polling perbandingan dari anggota)
CREATE TABLE IF NOT EXISTS public.design_poll_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES public.design_polls(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  option_id TEXT DEFAULT '1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (poll_id, user_id)
);

ALTER TABLE public.design_poll_votes
  ADD COLUMN IF NOT EXISTS option_id TEXT DEFAULT '1';

CREATE INDEX IF NOT EXISTS idx_design_polls_created_at ON public.design_polls(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_design_poll_votes_poll_id ON public.design_poll_votes(poll_id);
CREATE INDEX IF NOT EXISTS idx_design_poll_votes_user_id ON public.design_poll_votes(user_id);

ALTER TABLE public.design_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.design_poll_votes ENABLE ROW LEVEL SECURITY;

-- 5. Tabel kas_payments (data pembayaran kas bulanan)
CREATE TABLE IF NOT EXISTS public.kas_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  period VARCHAR(20) NOT NULL DEFAULT '2026/2027',
  month_name VARCHAR(20) NOT NULL,
  month_index INT NOT NULL,
  amount NUMERIC(12,2) NOT NULL DEFAULT 20000,
  is_paid BOOLEAN NOT NULL DEFAULT false,
  validated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, period, month_name)
);

CREATE INDEX IF NOT EXISTS idx_kas_payments_user_id ON public.kas_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_kas_payments_period ON public.kas_payments(period);
CREATE INDEX IF NOT EXISTS idx_kas_payments_month ON public.kas_payments(month_name);

ALTER TABLE public.kas_payments ENABLE ROW LEVEL SECURITY;
