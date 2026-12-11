-- Jalankan di Supabase Dashboard > SQL Editor

create extension if not exists pgcrypto;

-- ===== Tabel users (login custom, hanya 2 role) =====
create table if not exists public.users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  username      text not null unique,
  password_hash text not null,
  role          text not null check (role in ('superadmin', 'admin')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ===== Tabel jadwal acara =====
create table if not exists public.event_schedules (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  event_date  date not null,
  event_time  time,
  location    text,
  description text,
  created_by  uuid references public.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists event_schedules_date_idx on public.event_schedules (event_date);

-- ===== Keamanan =====
-- RLS aktif tanpa policy: key anon/publik TIDAK bisa membaca/menulis tabel ini.
-- Server Express memakai service_role key yang otomatis melewati RLS.
alter table public.users           enable row level security;
alter table public.event_schedules enable row level security;