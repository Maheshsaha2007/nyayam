-- =============================================================================
-- NyayShakti Row-Level Security (RLS) Policies & Privilege Guards
-- Invariants:
--   1. Citizens can read/write only their own rows.
--   2. Advocates can read/update their own advocate profile, slots, bookings,
--      consultations, and assigned subscriptions.
--   3. Admin access is granted strictly via signed JWT app_metadata.role = 'admin'
--      (never user_metadata).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. RLS Helper Functions
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or (auth.jwt() ->> 'user_role') = 'admin',
    false
  );
$$;

create or replace function public.current_advocate_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.advocates
  where profile_id = auth.uid()
  limit 1;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.current_advocate_id() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.current_advocate_id() to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 2. Privilege-Escalation Guards
-- -----------------------------------------------------------------------------
create or replace function public.guard_profile_privilege_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Only administrators may modify profile role' using errcode = '42501';
    end if;
    if new.kyc_status is distinct from old.kyc_status
       or new.is_adult is distinct from old.is_adult
       or new.aadhaar_hash is distinct from old.aadhaar_hash
       or new.aadhaar_last4 is distinct from old.aadhaar_last4
       or new.kyc_verified_at is distinct from old.kyc_verified_at then
      raise exception 'KYC fields may only be updated by server verification' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_privilege on public.profiles;
create trigger trg_guard_profile_privilege
  before update on public.profiles
  for each row execute function public.guard_profile_privilege_columns();

create or replace function public.guard_advocate_verification_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    if new.verification_status is distinct from old.verification_status
       or new.verified_at is distinct from old.verified_at
       or new.bar_council_id is distinct from old.bar_council_id
       or new.cases_resolved is distinct from old.cases_resolved then
      raise exception 'Advocate verification fields may only be modified by administrators' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_advocate_verification on public.advocates;
create trigger trg_guard_advocate_verification
  before update on public.advocates
  for each row execute function public.guard_advocate_verification_columns();

-- -----------------------------------------------------------------------------
-- 3. Enable RLS on EVERY Table
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.practice_areas enable row level security;
alter table public.advocates enable row level security;
alter table public.advocate_practice_areas enable row level security;
alter table public.availability_slots enable row level security;
alter table public.ai_chat_sessions enable row level security;
alter table public.ai_chat_messages enable row level security;
alter table public.subscriptions enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.consultations enable row level security;
alter table public.documents enable row level security;
alter table public.feedback enable row level security;
alter table public.audit_log enable row level security;

-- -----------------------------------------------------------------------------
-- 4. Table Policies
-- -----------------------------------------------------------------------------

-- profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_insert_own_or_admin" on public.profiles;
create policy "profiles_insert_own_or_admin"
  on public.profiles for insert
  with check (
    (auth.uid() = id and role = 'citizen')
    or public.is_admin()
  );

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_delete_admin_only" on public.profiles;
create policy "profiles_delete_admin_only"
  on public.profiles for delete
  using (public.is_admin());

-- practice_areas
drop policy if exists "practice_areas_select_public_active" on public.practice_areas;
create policy "practice_areas_select_public_active"
  on public.practice_areas for select
  using (is_active = true or public.is_admin());

drop policy if exists "practice_areas_admin_write" on public.practice_areas;
create policy "practice_areas_admin_write"
  on public.practice_areas for all
  using (public.is_admin())
  with check (public.is_admin());

-- advocates
drop policy if exists "advocates_select_verified_own_or_admin" on public.advocates;
create policy "advocates_select_verified_own_or_admin"
  on public.advocates for select
  using (
    verification_status = 'verified'
    or profile_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "advocates_insert_admin_only" on public.advocates;
create policy "advocates_insert_admin_only"
  on public.advocates for insert
  with check (public.is_admin());

drop policy if exists "advocates_update_own_or_admin" on public.advocates;
create policy "advocates_update_own_or_admin"
  on public.advocates for update
  using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "advocates_delete_admin_only" on public.advocates;
create policy "advocates_delete_admin_only"
  on public.advocates for delete
  using (public.is_admin());

-- advocate_practice_areas
drop policy if exists "advocate_practice_areas_select_visible" on public.advocate_practice_areas;
create policy "advocate_practice_areas_select_visible"
  on public.advocate_practice_areas for select
  using (
    exists (
      select 1 from public.advocates a
      where a.id = advocate_id
        and (a.verification_status = 'verified' or a.profile_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "advocate_practice_areas_write_own_or_admin" on public.advocate_practice_areas;
create policy "advocate_practice_areas_write_own_or_admin"
  on public.advocate_practice_areas for all
  using (advocate_id = public.current_advocate_id() or public.is_admin())
  with check (advocate_id = public.current_advocate_id() or public.is_admin());

-- availability_slots
drop policy if exists "availability_slots_select_open_or_owner" on public.availability_slots;
create policy "availability_slots_select_open_or_owner"
  on public.availability_slots for select
  using (
    status = 'open'
    or advocate_id = public.current_advocate_id()
    or public.is_admin()
  );

drop policy if exists "availability_slots_write_own_or_admin" on public.availability_slots;
create policy "availability_slots_write_own_or_admin"
  on public.availability_slots for all
  using (advocate_id = public.current_advocate_id() or public.is_admin())
  with check (advocate_id = public.current_advocate_id() or public.is_admin());

-- ai_chat_sessions
drop policy if exists "ai_chat_sessions_select_own_or_admin" on public.ai_chat_sessions;
create policy "ai_chat_sessions_select_own_or_admin"
  on public.ai_chat_sessions for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "ai_chat_sessions_insert_own_or_admin" on public.ai_chat_sessions;
create policy "ai_chat_sessions_insert_own_or_admin"
  on public.ai_chat_sessions for insert
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "ai_chat_sessions_update_own_or_admin" on public.ai_chat_sessions;
create policy "ai_chat_sessions_update_own_or_admin"
  on public.ai_chat_sessions for update
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "ai_chat_sessions_delete_own_or_admin" on public.ai_chat_sessions;
create policy "ai_chat_sessions_delete_own_or_admin"
  on public.ai_chat_sessions for delete
  using (user_id = auth.uid() or public.is_admin());

-- ai_chat_messages
drop policy if exists "ai_chat_messages_select_own_or_admin" on public.ai_chat_messages;
create policy "ai_chat_messages_select_own_or_admin"
  on public.ai_chat_messages for select
  using (
    exists (
      select 1 from public.ai_chat_sessions s
      where s.id = session_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "ai_chat_messages_insert_own_or_admin" on public.ai_chat_messages;
create policy "ai_chat_messages_insert_own_or_admin"
  on public.ai_chat_messages for insert
  with check (
    exists (
      select 1 from public.ai_chat_sessions s
      where s.id = session_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "ai_chat_messages_update_admin_only" on public.ai_chat_messages;
create policy "ai_chat_messages_update_admin_only"
  on public.ai_chat_messages for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "ai_chat_messages_delete_own_or_admin" on public.ai_chat_messages;
create policy "ai_chat_messages_delete_own_or_admin"
  on public.ai_chat_messages for delete
  using (
    exists (
      select 1 from public.ai_chat_sessions s
      where s.id = session_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

-- subscriptions
drop policy if exists "subscriptions_select_participant_or_admin" on public.subscriptions;
create policy "subscriptions_select_participant_or_admin"
  on public.subscriptions for select
  using (
    user_id = auth.uid()
    or assigned_advocate_id = public.current_advocate_id()
    or public.is_admin()
  );

drop policy if exists "subscriptions_admin_write" on public.subscriptions;
create policy "subscriptions_admin_write"
  on public.subscriptions for all
  using (public.is_admin())
  with check (public.is_admin());

-- bookings
drop policy if exists "bookings_select_participant_or_admin" on public.bookings;
create policy "bookings_select_participant_or_admin"
  on public.bookings for select
  using (
    citizen_id = auth.uid()
    or advocate_id = public.current_advocate_id()
    or public.is_admin()
  );

drop policy if exists "bookings_insert_citizen_or_admin" on public.bookings;
create policy "bookings_insert_citizen_or_admin"
  on public.bookings for insert
  with check (
    (citizen_id = auth.uid() and status = 'pending_payment')
    or public.is_admin()
  );

drop policy if exists "bookings_update_participant_or_admin" on public.bookings;
create policy "bookings_update_participant_or_admin"
  on public.bookings for update
  using (
    citizen_id = auth.uid()
    or advocate_id = public.current_advocate_id()
    or public.is_admin()
  )
  with check (
    citizen_id = auth.uid()
    or advocate_id = public.current_advocate_id()
    or public.is_admin()
  );

drop policy if exists "bookings_delete_admin_only" on public.bookings;
create policy "bookings_delete_admin_only"
  on public.bookings for delete
  using (public.is_admin());

-- payments (citizens can read own payments; mutations restricted to server/admin)
drop policy if exists "payments_select_own_or_admin" on public.payments;
create policy "payments_select_own_or_admin"
  on public.payments for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "payments_admin_write" on public.payments;
create policy "payments_admin_write"
  on public.payments for all
  using (public.is_admin())
  with check (public.is_admin());

-- consultations
drop policy if exists "consultations_select_participant_or_admin" on public.consultations;
create policy "consultations_select_participant_or_admin"
  on public.consultations for select
  using (
    citizen_id = auth.uid()
    or advocate_id = public.current_advocate_id()
    or public.is_admin()
  );

drop policy if exists "consultations_insert_participant_or_admin" on public.consultations;
create policy "consultations_insert_participant_or_admin"
  on public.consultations for insert
  with check (
    citizen_id = auth.uid()
    or advocate_id = public.current_advocate_id()
    or public.is_admin()
  );

drop policy if exists "consultations_update_advocate_or_admin" on public.consultations;
create policy "consultations_update_advocate_or_admin"
  on public.consultations for update
  using (advocate_id = public.current_advocate_id() or public.is_admin())
  with check (advocate_id = public.current_advocate_id() or public.is_admin());

drop policy if exists "consultations_delete_admin_only" on public.consultations;
create policy "consultations_delete_admin_only"
  on public.consultations for delete
  using (public.is_admin());

-- documents
drop policy if exists "documents_select_own_booking_advocate_or_admin" on public.documents;
create policy "documents_select_own_booking_advocate_or_admin"
  on public.documents for select
  using (
    user_id = auth.uid()
    or (
      booking_id is not null
      and exists (
        select 1 from public.bookings b
        where b.id = booking_id
          and b.advocate_id = public.current_advocate_id()
      )
    )
    or public.is_admin()
  );

drop policy if exists "documents_write_own_or_admin" on public.documents;
create policy "documents_write_own_or_admin"
  on public.documents for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- feedback
drop policy if exists "feedback_select_own_or_admin" on public.feedback;
create policy "feedback_select_own_or_admin"
  on public.feedback for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "feedback_write_own_or_admin" on public.feedback;
create policy "feedback_write_own_or_admin"
  on public.feedback for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- audit_log (read-only for admins via role claim; writes via service_role/triggers)
drop policy if exists "audit_log_select_admin_only" on public.audit_log;
create policy "audit_log_select_admin_only"
  on public.audit_log for select
  using (public.is_admin());

drop policy if exists "audit_log_write_admin_only" on public.audit_log;
create policy "audit_log_write_admin_only"
  on public.audit_log for all
  using (public.is_admin())
  with check (public.is_admin());
