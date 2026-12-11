-- ============================================================================
-- Migration: Tambah Tabel Kas Pembayaran Keuangan (kas_payments)
-- Jalankan skrip ini di Supabase Dashboard → SQL Editor
-- ============================================================================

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
