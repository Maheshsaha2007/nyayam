-- =============================================================================
-- DEV-ONLY SEED DATA FOR NYAYSHAKTI
-- WARNING: Do NOT execute against staging or production databases.
-- `supabase db push` does NOT run seed.sql; only local `supabase db reset` does.
-- =============================================================================

do $$
begin
  -- Safety guard: refuse to seed if explicit production marker is set
  if coalesce(current_setting('app.environment', true), 'development') = 'production' then
    raise exception 'Refusing to run dev-only seed.sql in production environment';
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 1. Dev Auth Users (Citizen, Advocate, Admin)
-- Password for email dev accounts: "NyayDev#2026" (local dev only)
-- Phone OTP test accounts: +919811122334 / +919999999999 (OTP 123456 in config.toml)
-- -----------------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, phone, encrypted_password,
  email_confirmed_at, phone_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values
(
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000101',
  'authenticated', 'authenticated',
  'rajesh.verma.dev@example.in', '+919811122334',
  crypt('NyayDev#2026', gen_salt('bf')),
  now(), now(),
  '{"provider":"phone","providers":["phone","email"],"role":"citizen"}'::jsonb,
  '{"full_name":"Rajesh Kumar Verma"}'::jsonb,
  now(), now(), '', '', '', ''
),
(
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000201',
  'authenticated', 'authenticated',
  'meera.iyer@nyayshakti.in', '+919811042190',
  crypt('NyayDev#2026', gen_salt('bf')),
  now(), now(),
  '{"provider":"email","providers":["email"],"role":"advocate"}'::jsonb,
  '{"full_name":"Adv. Meera Krishnan Iyer"}'::jsonb,
  now(), now(), '', '', '', ''
),
(
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000901',
  'authenticated', 'authenticated',
  'admin@nyayshakti.in', null,
  crypt('NyayDev#2026', gen_salt('bf')),
  now(), null,
  '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
  '{"full_name":"NyayShakti Platform Admin"}'::jsonb,
  now(), now(), '', '', '', ''
)
on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
) values
(
  '00000000-0000-4000-8000-000000000101',
  '00000000-0000-4000-8000-000000000101',
  '00000000-0000-4000-8000-000000000101',
  '{"sub":"00000000-0000-4000-8000-000000000101","phone":"+919811122334"}'::jsonb,
  'phone', now(), now(), now()
),
(
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000201',
  '{"sub":"00000000-0000-4000-8000-000000000201","email":"meera.iyer@nyayshakti.in"}'::jsonb,
  'email', now(), now(), now()
),
(
  '00000000-0000-4000-8000-000000000901',
  '00000000-0000-4000-8000-000000000901',
  '00000000-0000-4000-8000-000000000901',
  '{"sub":"00000000-0000-4000-8000-000000000901","email":"admin@nyayshakti.in"}'::jsonb,
  'email', now(), now(), now()
)
on conflict (provider_id, provider) do nothing;

-- Enrich dev profiles
insert into public.profiles (
  id, legacy_id, role, full_name, email, phone, dob, is_adult,
  kyc_status, kyc_verified_at, aadhaar_last4, city, state, preferred_language
) values
(
  '00000000-0000-4000-8000-000000000101',
  'user-demo-citizen', 'citizen', 'Rajesh Kumar Verma',
  'rajesh.verma.dev@example.in', '+919811122334', date '1989-03-14', true,
  'verified', now(), null, 'New Delhi', 'Delhi', 'en'
),
(
  '00000000-0000-4000-8000-000000000201',
  'user-adv-meera', 'advocate', 'Adv. Meera Krishnan Iyer',
  'meera.iyer@nyayshakti.in', '+919811042190', date '1987-05-22', true,
  'verified', now(), null, 'New Delhi', 'Delhi', 'en'
),
(
  '00000000-0000-4000-8000-000000000901',
  'user-dev-admin', 'admin', 'NyayShakti Platform Admin',
  'admin@nyayshakti.in', null, date '1985-01-01', true,
  'verified', now(), null, 'New Delhi', 'Delhi', 'en'
)
on conflict (id) do update set
  role = excluded.role,
  full_name = excluded.full_name,
  email = excluded.email,
  phone = excluded.phone,
  dob = excluded.dob,
  is_adult = excluded.is_adult,
  kyc_status = excluded.kyc_status,
  city = excluded.city,
  state = excluded.state;

-- -----------------------------------------------------------------------------
-- 2. Dev Seed: 13 Bar Council-Verified Advocates
-- -----------------------------------------------------------------------------
insert into public.advocates (
  id, slug, profile_id, full_name, bar_council_id, bar_council_state,
  verification_status, verified_at, experience_years, languages, city,
  court_affiliation, fee, phone, email, availability, bio, cases_resolved
) values
(
  '10000000-0000-4000-8000-000000000001', 'adv-meera-iyer',
  '00000000-0000-4000-8000-000000000201',
  'Adv. Meera Krishnan Iyer', 'D/1842/2013', 'Bar Council of Delhi',
  'verified', now(), 13, array['English', 'Hindi', 'Tamil'], 'New Delhi',
  'Delhi High Court & Saket Family Court', 599, '+91 98110 42190',
  'meera.iyer@nyayshakti.in', 'available',
  'Practicing family and matrimonial advocate with 13 years before Delhi Family Courts, specializing in mutual consent divorce, maintenance, and PWDVA protection orders.',
  412
),
(
  '10000000-0000-4000-8000-000000000002', 'adv-vikram-singhania',
  null,
  'Adv. Vikramaditya Singhania', 'D/3109/2010', 'Bar Council of Delhi',
  'verified', now(), 16, array['Hindi', 'English', 'Punjabi'], 'New Delhi',
  'Delhi High Court & Patiala House Courts', 799, '+91 98104 77211',
  'vikram.singhania@nyayshakti.in', 'available',
  'Criminal defense counsel handling anticipatory bail, regular bail, quashing under BNSS, and Section 138 Negotiable Instruments Act matters.',
  580
),
(
  '10000000-0000-4000-8000-000000000003', 'adv-anjali-deshpande',
  null,
  'Adv. Anjali Kulkarni Deshpande', 'MAH/4418/2014', 'Bar Council of Maharashtra & Goa',
  'verified', now(), 12, array['Marathi', 'Hindi', 'English'], 'Pune',
  'Bombay High Court & Pune District Court', 699, '+91 98220 51908',
  'anjali.deshpande@nyayshakti.in', 'available',
  'Real estate, MahaRERA, ancestral property partition, and Model Tenancy Act specialist advising homebuyers, landlords, and tenants across Maharashtra.',
  339
),
(
  '10000000-0000-4000-8000-000000000004', 'adv-rohan-chatterjee',
  null,
  'Adv. Rohan Chatterjee', 'WB/1294/2015', 'Bar Council of West Bengal',
  'verified', now(), 11, array['Bengali', 'English', 'Hindi'], 'Kolkata',
  'Calcutta High Court', 599, '+91 98301 66432',
  'rohan.chatterjee@nyayshakti.in', 'available',
  'Technology and cyber law practitioner assisting victims of UPI fraud, frozen bank accounts, IT Act disputes, and early-stage startup contracts.',
  294
),
(
  '10000000-0000-4000-8000-000000000005', 'adv-farida-begum',
  null,
  'Adv. Farida Begum Ansari', 'UP/5521/2012', 'Bar Council of Uttar Pradesh',
  'verified', now(), 14, array['Hindi', 'Urdu', 'English'], 'Lucknow',
  'Allahabad High Court (Lucknow Bench)', 499, '+91 94150 38912',
  'farida.ansari@nyayshakti.in', 'available',
  'Dedicated women''s rights and domestic violence counsel with extensive experience in magistrate protection orders, Stridhan recovery, and maintenance.',
  467
),
(
  '10000000-0000-4000-8000-000000000006', 'adv-karthik-nair',
  null,
  'Adv. Karthik Subramanian Nair', 'KAR/2104/2016', 'Karnataka State Bar Council',
  'verified', now(), 10, array['English', 'Malayalam', 'Kannada', 'Hindi'], 'Bengaluru',
  'High Court of Karnataka', 999, '+91 98450 23187',
  'karthik.nair@nyayshakti.in', 'available',
  'Corporate, employment, and SaaS counsel advising founders and salaried professionals on ESOPs, wrongful termination, POSH, and MSME recovery.',
  251
),
(
  '10000000-0000-4000-8000-000000000007', 'adv-sunita-patel',
  null,
  'Adv. Sunitaben Harish Patel', 'G/2891/2011', 'Bar Council of Gujarat',
  'verified', now(), 15, array['Gujarati', 'Hindi', 'English'], 'Ahmedabad',
  'Gujarat High Court', 599, '+91 98250 91234',
  'sunita.patel@nyayshakti.in', 'available',
  'Commercial recovery, Section 138 NI Act cheque dishonour, and State Consumer Commission practitioner with 15 years at the Ahmedabad bar.',
  518
),
(
  '10000000-0000-4000-8000-000000000008', 'adv-arjun-reddy',
  null,
  'Adv. Arjun Mallikarjun Reddy', 'TS/1472/2017', 'Bar Council of Telangana',
  'verified', now(), 9, array['Telugu', 'English', 'Hindi'], 'Hyderabad',
  'Telangana High Court & Nampally Courts', 499, '+91 98490 77812',
  'arjun.reddy@nyayshakti.in', 'available',
  'Consumer rights, insurance claim rejection, rental deposit disputes, and RTI appellate advocate serving citizens across Telangana and Andhra Pradesh.',
  214
),
(
  '10000000-0000-4000-8000-000000000009', 'adv-harpreet-gill',
  null,
  'Adv. Harpreet Kaur Gill', 'P/1983/2014', 'Bar Council of Punjab & Haryana',
  'verified', now(), 12, array['Punjabi', 'Hindi', 'English'], 'Chandigarh',
  'Punjab & Haryana High Court', 499, '+91 98140 55421',
  'harpreet.gill@nyayshakti.in', 'available',
  'Labour Tribunal and High Court advocate handling unpaid wages, PF/gratuity claims, service matters, and workplace POSH inquiries.',
  365
),
(
  '10000000-0000-4000-8000-000000000010', 'adv-manoj-tiwari',
  null,
  'Adv. Manoj Kumar Tiwari', 'MP/3012/2009', 'State Bar Council of Madhya Pradesh',
  'verified', now(), 17, array['Hindi', 'English'], 'Bhopal',
  'Madhya Pradesh High Court (Jabalpur/Bhopal)', 699, '+91 94250 11984',
  'manoj.tiwari@nyayshakti.in', 'in-call',
  'Senior trial advocate for criminal defence, revenue/land mutation appeals, and summary negotiable instrument suits.',
  642
),
(
  '10000000-0000-4000-8000-000000000011', 'adv-kavita-menon',
  null,
  'Adv. Kavita Ramachandran Menon', 'TN/3781/2015', 'Bar Council of Tamil Nadu & Puducherry',
  'verified', now(), 11, array['Tamil', 'Malayalam', 'English'], 'Chennai',
  'Madras High Court', 549, '+91 98401 33490',
  'kavita.menon@nyayshakti.in', 'available',
  'Family court mediator and Madras High Court counsel focusing on custody, alimony, tenancy, and consumer deficiency matters.',
  308
),
(
  '10000000-0000-4000-8000-000000000012', 'adv-siddharth-joshi',
  null,
  'Adv. Siddharth Prakash Joshi', 'R/2245/2018', 'Bar Council of Rajasthan',
  'verified', now(), 8, array['Hindi', 'English'], 'Jaipur',
  'Rajasthan High Court (Jaipur Bench)', 499, '+91 98290 64512',
  'siddharth.joshi@nyayshakti.in', 'available',
  'Cyber cell liaison, bank account unfreezing petitions under BNSS, FIR drafting, and Lok Adalat settlement specialist.',
  189
),
(
  '10000000-0000-4000-8000-000000000013', 'adv-neha-kapoor',
  null,
  'Adv. Neha Malhotra Kapoor', 'MAH/6190/2016', 'Bar Council of Maharashtra & Goa',
  'verified', now(), 10, array['English', 'Hindi', 'Marathi'], 'Mumbai',
  'Bombay High Court & NCLT Mumbai', 999, '+91 98201 88743',
  'neha.kapoor@nyayshakti.in', 'available',
  'Commercial contracts, MSME Samadhaan recovery, employment exit negotiations, and corporate compliance counsel in Mumbai.',
  276
)
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- 3. Map Advocates -> Practice Areas
-- -----------------------------------------------------------------------------
insert into public.advocate_practice_areas (advocate_id, practice_area_id, is_primary)
select a.id, p.id, v.is_primary
from (values
  ('adv-meera-iyer', 'divorce-family', true),
  ('adv-meera-iyer', 'womens-rights', false),
  ('adv-meera-iyer', 'domestic-violence', false),
  ('adv-vikram-singhania', 'criminal', true),
  ('adv-vikram-singhania', 'cheque-bounce', false),
  ('adv-anjali-deshpande', 'property', true),
  ('adv-anjali-deshpande', 'tenant-landlord', false),
  ('adv-anjali-deshpande', 'others', false),
  ('adv-rohan-chatterjee', 'cyber-crime', true),
  ('adv-rohan-chatterjee', 'corporate-startup', false),
  ('adv-rohan-chatterjee', 'consumer', false),
  ('adv-farida-begum', 'domestic-violence', true),
  ('adv-farida-begum', 'womens-rights', false),
  ('adv-farida-begum', 'divorce-family', false),
  ('adv-karthik-nair', 'corporate-startup', true),
  ('adv-karthik-nair', 'labour-employment', false),
  ('adv-karthik-nair', 'cyber-crime', false),
  ('adv-sunita-patel', 'cheque-bounce', true),
  ('adv-sunita-patel', 'consumer', false),
  ('adv-sunita-patel', 'property', false),
  ('adv-arjun-reddy', 'consumer', true),
  ('adv-arjun-reddy', 'tenant-landlord', false),
  ('adv-arjun-reddy', 'others', false),
  ('adv-harpreet-gill', 'labour-employment', true),
  ('adv-harpreet-gill', 'womens-rights', false),
  ('adv-harpreet-gill', 'others', false),
  ('adv-manoj-tiwari', 'criminal', true),
  ('adv-manoj-tiwari', 'property', false),
  ('adv-manoj-tiwari', 'cheque-bounce', false),
  ('adv-kavita-menon', 'divorce-family', true),
  ('adv-kavita-menon', 'tenant-landlord', false),
  ('adv-kavita-menon', 'consumer', false),
  ('adv-siddharth-joshi', 'cyber-crime', true),
  ('adv-siddharth-joshi', 'criminal', false),
  ('adv-siddharth-joshi', 'others', false),
  ('adv-neha-kapoor', 'corporate-startup', true),
  ('adv-neha-kapoor', 'labour-employment', false),
  ('adv-neha-kapoor', 'cheque-bounce', false)
) as v(adv_slug, area_slug, is_primary)
join public.advocates a on a.slug = v.adv_slug
join public.practice_areas p on p.slug = v.area_slug
on conflict (advocate_id, practice_area_id) do nothing;

-- -----------------------------------------------------------------------------
-- 4. Dev Seed: Sample Open Availability Slots (next 3 days, 10:00 & 15:00 UTC)
-- -----------------------------------------------------------------------------
insert into public.availability_slots (advocate_id, starts_at, ends_at, status)
select
  a.id,
  (date_trunc('day', now()) + (d || ' days')::interval + (h || ' hours')::interval),
  (date_trunc('day', now()) + (d || ' days')::interval + (h || ' hours')::interval + interval '60 minutes'),
  'open'::public.slot_status
from public.advocates a
cross join (values (1), (2), (3)) as days(d)
cross join (values (5), (10)) as hrs(h)
on conflict (advocate_id, starts_at) do nothing;
