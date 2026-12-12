-- NYAYAM PostgreSQL / Supabase Schema
-- Run this in Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)

create extension if not exists "pgcrypto";

-- 1. Citizens & Advocates (Users)
-- Security invariant: Full 12-digit Aadhaar numbers are NEVER stored.
create table if not exists public.users (
  id text primary key,
  role text not null check (role in ('citizen', 'lawyer')),
  name text not null,
  email text not null,
  phone text not null,
  dob date not null,
  aadhaar_hash text unique,
  aadhaar_last4 text,
  verified boolean not null default false,
  verified_at timestamptz,
  city text not null default '',
  state text not null default '',
  lawyer_id text,
  created_at timestamptz not null default now()
);

-- 2. Verified Advocates
create table if not exists public.lawyers (
  id text primary key,
  name text not null,
  bar_council_id text not null unique,
  bar_council_state text not null,
  experience_years integer not null check (experience_years >= 0),
  practice_areas text[] not null default '{}',
  languages text[] not null default '{}',
  city text not null,
  court_affiliation text not null,
  fixed_fee integer not null check (fixed_fee >= 0),
  phone text not null,
  email text not null,
  availability text not null default 'available' check (availability in ('available', 'in-call', 'offline')),
  bio text not null,
  signature_data_url text,
  verified boolean not null default true,
  cases_resolved integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. User Documents
create table if not exists public.user_documents (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  title text not null,
  category text not null default 'others',
  file_type text not null default 'PDF',
  size_label text not null default '256 KB',
  url text,
  uploaded_at timestamptz not null default now()
);

-- 4. Subscriptions ("Lawyer for You" Retainer)
create table if not exists public.user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  plan_id text not null check (plan_id in ('monthly-retainer', 'yearly-retainer')),
  plan_name text not null,
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  status text not null default 'active' check (status in ('active', 'cancelled')),
  assigned_lawyer_id text not null references public.lawyers(id),
  assigned_lawyer_name text not null,
  free_consultations_remaining integer not null default 1,
  amount_paid integer not null,
  started_at timestamptz not null default now(),
  renews_at timestamptz not null
);

-- 5. NYAY AI Chat Sessions & Messages
create table if not exists public.chat_sessions (
  id text primary key,
  user_id text references public.users(id) on delete set null,
  title text not null,
  detected_category text not null default 'others',
  status text not null default 'active' check (status in ('active', 'escalated', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id text primary key,
  session_id text not null references public.chat_sessions(id) on delete cascade,
  sender text not null check (sender in ('user', 'assistant')),
  content text not null,
  clarifying_questions jsonb,
  guidance jsonb,
  feedback text check (feedback in ('helpful', 'not-satisfied')),
  created_at timestamptz not null default now()
);

-- 6. Consultation Bookings
create table if not exists public.bookings (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  user_name text not null,
  user_aadhaar_last4 text not null,
  lawyer_id text not null references public.lawyers(id),
  lawyer_name text not null,
  category text not null,
  problem_summary text not null,
  chat_session_id text references public.chat_sessions(id) on delete set null,
  amount integer not null,
  fair_use_minutes integer not null default 60,
  payment_id text not null,
  payment_status text not null default 'paid' check (payment_status in ('paid', 'pending')),
  status text not null default 'scheduled' check (status in ('scheduled', 'in-call', 'completed')),
  user_recording_consent boolean not null default false,
  lawyer_recording_consent boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Payment Records
create table if not exists public.payments (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  order_id text not null,
  gateway_ref text not null,
  method text not null check (method in ('upi', 'card')),
  amount integer not null,
  purpose text not null check (purpose in ('consultation', 'subscription')),
  description text not null,
  status text not null check (status in ('success', 'failed')),
  created_at timestamptz not null default now()
);

-- 8. Post-Call Consultation Records & Evidence
create table if not exists public.consultations (
  id text primary key,
  booking_id text not null unique references public.bookings(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  user_name text not null,
  user_aadhaar_last4 text not null,
  lawyer_id text not null references public.lawyers(id),
  lawyer_name text not null,
  lawyer_bar_council_id text not null,
  lawyer_phone text not null,
  lawyer_email text not null,
  lawyer_signature_data_url text not null default '',
  category text not null,
  consultation_date date not null,
  consultation_time text not null,
  duration_minutes integer not null,
  problem_summary text not null,
  advice_given text not null,
  recording_id text not null,
  recording_url text not null,
  both_consented_to_recording boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_lawyers_practice_areas on public.lawyers using gin (practice_areas);
create index if not exists idx_bookings_user_id on public.bookings(user_id);
create index if not exists idx_bookings_lawyer_id on public.bookings(lawyer_id);
create index if not exists idx_consultations_user_id on public.consultations(user_id);
create index if not exists idx_chat_sessions_user_id on public.chat_sessions(user_id);

-- Enable Row Level Security (server uses SUPABASE_SECRET_KEY which bypasses RLS)
alter table public.users enable row level security;
alter table public.lawyers enable row level security;
alter table public.user_documents enable row level security;
alter table public.user_subscriptions enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.consultations enable row level security;

-- Public read access for verified lawyers directory
drop policy if exists "Public can read verified lawyers" on public.lawyers;
create policy "Public can read verified lawyers"
  on public.lawyers for select
  using (verified = true);
