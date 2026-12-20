-- =============================================================================
-- NyayShakti Initial Production Schema
-- Target: PostgreSQL 15+ / Supabase
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Domain Enums
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('citizen', 'advocate', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.kyc_status as enum ('unverified', 'pending', 'verified', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.advocate_verification_status as enum ('pending', 'verified', 'suspended', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.advocate_availability as enum ('available', 'in-call', 'offline');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.slot_status as enum ('open', 'reserved', 'booked', 'blocked');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_status as enum (
    'pending_payment',
    'scheduled',
    'in_call',
    'completed',
    'cancelled',
    'refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('created', 'authorized', 'captured', 'failed', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('upi', 'card', 'netbanking', 'wallet', 'retainer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_purpose as enum ('consultation', 'subscription');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.subscription_plan as enum ('monthly-retainer', 'yearly-retainer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.subscription_status as enum ('pending', 'active', 'past_due', 'cancelled', 'expired');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.chat_status as enum ('active', 'escalated', 'resolved');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.chat_sender as enum ('user', 'assistant', 'system');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.feedback_target as enum ('ai_message', 'consultation', 'platform');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.feedback_rating as enum ('helpful', 'not-satisfied');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- 2. Shared updated_at Trigger Function
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Profiles (1:1 with auth.users)
-- Security invariant: Full 12-digit Aadhaar numbers are NEVER stored.
-- aadhaar_hash is optional and populated only when licensed Aadhaar KUA/ASA
-- adapter is explicitly enabled.
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  legacy_id text unique,
  role public.user_role not null default 'citizen',
  full_name text not null check (char_length(trim(full_name)) >= 1 and char_length(full_name) <= 160),
  email text,
  phone text check (phone is null or phone ~ '^\+?[0-9\s-]{8,20}$'),
  dob date check (dob is null or (dob >= date '1900-01-01' and dob <= current_date)),
  is_adult boolean not null default false,
  kyc_status public.kyc_status not null default 'unverified',
  kyc_verified_at timestamptz,
  aadhaar_last4 text check (aadhaar_last4 is null or aadhaar_last4 ~ '^\d{4}$'),
  aadhaar_hash text unique check (aadhaar_hash is null or aadhaar_hash ~ '^[0-9a-f]{64}$'),
  city text not null default '',
  state text not null default '',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_profiles_email_unique
  on public.profiles (lower(email))
  where email is not null;
create index if not exists idx_profiles_phone on public.profiles(phone) where phone is not null;
create index if not exists idx_profiles_role on public.profiles(role);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-provision profile row whenever a new auth.users entry is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed_role text;
  resolved_role public.user_role := 'citizen';
  resolved_name text;
begin
  claimed_role := coalesce(new.raw_app_meta_data ->> 'role', 'citizen');
  if claimed_role in ('citizen', 'advocate', 'admin') then
    resolved_role := claimed_role::public.user_role;
  end if;

  resolved_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    'Citizen'
  );

  insert into public.profiles (id, role, full_name, email, phone)
  values (
    new.id,
    resolved_role,
    resolved_name,
    new.email,
    new.phone
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. Practice Areas Catalog
-- -----------------------------------------------------------------------------
create table if not exists public.practice_areas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title_en text not null,
  title_hi text not null,
  description_en text not null,
  description_hi text not null,
  key_statutes text[] not null default '{}',
  starting_fee integer not null check (starting_fee >= 0),
  sort_order integer not null default 0 check (sort_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_practice_areas_active_sort
  on public.practice_areas(is_active, sort_order);

create trigger trg_practice_areas_updated_at
  before update on public.practice_areas
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Advocates Directory & Practice Area Mapping
-- -----------------------------------------------------------------------------
create table if not exists public.advocates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  profile_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  bar_council_id text not null unique check (char_length(trim(bar_council_id)) >= 4),
  bar_council_state text not null,
  verification_status public.advocate_verification_status not null default 'pending',
  verified_at timestamptz,
  experience_years integer not null check (experience_years >= 0 and experience_years <= 80),
  languages text[] not null default '{}',
  city text not null,
  court_affiliation text not null,
  fee integer not null check (fee >= 0 and fee <= 100000),
  phone text not null,
  email text not null,
  availability public.advocate_availability not null default 'offline',
  bio text not null,
  signature_storage_path text,
  signature_data_url text check (signature_data_url is null or char_length(signature_data_url) <= 500000),
  cases_resolved integer not null default 0 check (cases_resolved >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_advocates_verification_status
  on public.advocates(verification_status);
create index if not exists idx_advocates_availability
  on public.advocates(availability)
  where verification_status = 'verified';
create index if not exists idx_advocates_city
  on public.advocates(lower(city));
create index if not exists idx_advocates_fee
  on public.advocates(fee);
create index if not exists idx_advocates_languages_gin
  on public.advocates using gin (languages);

create trigger trg_advocates_updated_at
  before update on public.advocates
  for each row execute function public.set_updated_at();

create table if not exists public.advocate_practice_areas (
  advocate_id uuid not null references public.advocates(id) on delete cascade,
  practice_area_id uuid not null references public.practice_areas(id) on delete cascade,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (advocate_id, practice_area_id)
);

create index if not exists idx_advocate_practice_areas_area_id
  on public.advocate_practice_areas(practice_area_id);

-- -----------------------------------------------------------------------------
-- 6. Advocate Availability Slots
-- -----------------------------------------------------------------------------
create table if not exists public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  advocate_id uuid not null references public.advocates(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.slot_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_slot_time_order check (ends_at > starts_at),
  constraint uq_advocate_slot_start unique (advocate_id, starts_at)
);

create index if not exists idx_availability_slots_lookup
  on public.availability_slots(advocate_id, status, starts_at);

create trigger trg_availability_slots_updated_at
  before update on public.availability_slots
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. NYAY AI Chat Sessions & Messages
-- -----------------------------------------------------------------------------
create table if not exists public.ai_chat_sessions (
  id uuid primary key default gen_random_uuid(),
  session_code text unique,
  user_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(trim(title)) >= 1),
  detected_practice_area_id uuid references public.practice_areas(id) on delete set null,
  detected_category text not null default 'others',
  status public.chat_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_chat_sessions_user_updated
  on public.ai_chat_sessions(user_id, updated_at desc);

create trigger trg_ai_chat_sessions_updated_at
  before update on public.ai_chat_sessions
  for each row execute function public.set_updated_at();

create table if not exists public.ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  message_code text unique,
  session_id uuid not null references public.ai_chat_sessions(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  sender public.chat_sender not null,
  content text not null check (char_length(trim(content)) >= 1),
  clarifying_questions jsonb,
  guidance jsonb,
  disclaimer_injected boolean not null default false,
  model_provider text,
  tokens_used integer check (tokens_used is null or tokens_used >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_chat_messages_session_created
  on public.ai_chat_messages(session_id, created_at asc);

create trigger trg_ai_chat_messages_updated_at
  before update on public.ai_chat_messages
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. Subscriptions ("Lawyer for You" Retainer)
-- -----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id public.subscription_plan not null,
  plan_name text not null,
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  status public.subscription_status not null default 'pending',
  assigned_advocate_id uuid not null references public.advocates(id) on delete restrict,
  free_consultations_remaining integer not null default 0 check (free_consultations_remaining >= 0),
  amount_inr integer not null check (amount_inr >= 0),
  started_at timestamptz,
  renews_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_user_status
  on public.subscriptions(user_id, status);
create index if not exists idx_subscriptions_advocate
  on public.subscriptions(assigned_advocate_id);

create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. Consultation Bookings
-- -----------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  citizen_id uuid not null references public.profiles(id) on delete cascade,
  advocate_id uuid not null references public.advocates(id) on delete restrict,
  practice_area_id uuid references public.practice_areas(id) on delete set null,
  slot_id uuid unique references public.availability_slots(id) on delete set null,
  chat_session_id uuid references public.ai_chat_sessions(id) on delete set null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  category_slug text not null,
  problem_summary text not null check (char_length(trim(problem_summary)) >= 5),
  amount_inr integer not null check (amount_inr >= 0),
  fair_use_minutes integer not null default 60 check (fair_use_minutes > 0 and fair_use_minutes <= 180),
  status public.booking_status not null default 'pending_payment',
  citizen_recording_consent boolean not null default false,
  advocate_recording_consent boolean not null default false,
  room_name text,
  confirmed_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_citizen_created
  on public.bookings(citizen_id, created_at desc);
create index if not exists idx_bookings_advocate_created
  on public.bookings(advocate_id, created_at desc);
create index if not exists idx_bookings_status
  on public.bookings(status);

create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. Payment Orders & Verified Webhook Transactions
-- -----------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  payment_code text unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  provider text not null default 'razorpay',
  provider_order_id text not null unique,
  provider_payment_id text unique,
  idempotency_key text unique,
  method public.payment_method not null default 'upi',
  purpose public.payment_purpose not null,
  amount_paise integer not null check (amount_paise >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  description text not null,
  status public.payment_status not null default 'created',
  webhook_verified boolean not null default false,
  webhook_event_id text unique,
  raw_payload jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_user_created
  on public.payments(user_id, created_at desc);
create index if not exists idx_payments_booking_id
  on public.payments(booking_id) where booking_id is not null;
create index if not exists idx_payments_subscription_id
  on public.payments(subscription_id) where subscription_id is not null;
create index if not exists idx_payments_status
  on public.payments(status);

create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. Post-Call Consultations & Evidence
-- -----------------------------------------------------------------------------
create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  record_code text not null unique,
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  citizen_id uuid not null references public.profiles(id) on delete cascade,
  advocate_id uuid not null references public.advocates(id) on delete restrict,
  practice_area_id uuid references public.practice_areas(id) on delete set null,
  category_slug text not null,
  consultation_date date not null,
  consultation_time text not null,
  duration_minutes integer not null check (duration_minutes >= 1 and duration_minutes <= 240),
  problem_summary text not null,
  advice_given text not null,
  recording_id text,
  recording_storage_path text,
  both_consented_to_recording boolean not null default false,
  pdf_storage_path text,
  advocate_signature_snapshot text check (advocate_signature_snapshot is null or char_length(advocate_signature_snapshot) <= 500000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_consultations_citizen_created
  on public.consultations(citizen_id, created_at desc);
create index if not exists idx_consultations_advocate_created
  on public.consultations(advocate_id, created_at desc);

create trigger trg_consultations_updated_at
  before update on public.consultations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 12. Legal Documents Vault
-- -----------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  document_code text unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  consultation_id uuid references public.consultations(id) on delete set null,
  title text not null check (char_length(trim(title)) >= 1 and char_length(title) <= 240),
  category text not null default 'others',
  file_type text not null default 'PDF',
  size_bytes integer check (size_bytes is null or size_bytes >= 0),
  size_label text not null default '256 KB',
  storage_bucket text default 'user-documents',
  storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_documents_user_created
  on public.documents(user_id, created_at desc);
create index if not exists idx_documents_booking_id
  on public.documents(booking_id) where booking_id is not null;

create trigger trg_documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 13. Feedback (AI Chat Messages, Consultations, Platform)
-- -----------------------------------------------------------------------------
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  target_type public.feedback_target not null,
  ai_message_id uuid references public.ai_chat_messages(id) on delete cascade,
  consultation_id uuid references public.consultations(id) on delete cascade,
  rating public.feedback_rating,
  score integer check (score is null or (score >= 1 and score <= 5)),
  comment text check (comment is null or char_length(comment) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_feedback_has_signal check (rating is not null or score is not null),
  constraint chk_feedback_target_ref check (
    (target_type = 'ai_message' and ai_message_id is not null)
    or (target_type = 'consultation' and consultation_id is not null)
    or (target_type = 'platform')
  )
);

create unique index if not exists idx_feedback_user_ai_message
  on public.feedback(user_id, ai_message_id)
  where user_id is not null and ai_message_id is not null;
create index if not exists idx_feedback_consultation_id
  on public.feedback(consultation_id) where consultation_id is not null;

create trigger trg_feedback_updated_at
  before update on public.feedback
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 14. Immutable Security & Compliance Audit Log
-- -----------------------------------------------------------------------------
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role public.user_role,
  action text not null check (char_length(trim(action)) >= 1),
  entity_type text not null check (char_length(trim(entity_type)) >= 1),
  entity_id text not null,
  request_id text,
  ip_address inet,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_log_actor_created
  on public.audit_log(actor_id, created_at desc);
create index if not exists idx_audit_log_entity
  on public.audit_log(entity_type, entity_id, created_at desc);
create index if not exists idx_audit_log_created_at
  on public.audit_log(created_at desc);
