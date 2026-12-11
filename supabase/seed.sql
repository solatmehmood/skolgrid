-- =====================================================================
-- Ilmchain Backend Module B1: Initial Seed Data (Session 2026–27)
-- Safe idempotent seed for Beaconwood Academy, Crescent, and Oakridge
-- =====================================================================

insert into public.plan_configs (tier, monthly_fee_pkr, student_limit, campus_limit, tagline, highlights)
values
  ('Starter', 14000, 300, 1, 'Single-campus schools getting started with core academics & fees.',
    '["Up to 300 active students","1 campus · Core Attendance, Diary & Fees","School Admin, Teacher & Parent portals"]'::jsonb),
  ('Growth', 28000, 800, 2, 'Growing schools needing Online Classes, Expenses & Test Reports.',
    '["Up to 800 active students","Up to 2 campuses · Sibling Discounts & Expenses","Dedicated Accountant & Online Classes"]'::jsonb),
  ('Enterprise', 48000, null, null, 'Multi-campus school networks with Executive Principal oversight.',
    '["Unlimited students & unlimited campuses","Executive Principal 3-level Campus Selector","Custom branded login URLs & SkolBuddy customization"]'::jsonb)
on conflict (tier) do nothing;

-- Seed Canonical Schools
insert into public.schools (id, slug, name, city, principal_email, plan, monthly_fee_pkr, student_limit, status, lockout_mode, accent_color, assistant_name, enabled_roles, next_invoice_date, trial_ends_at)
values
  ('11111111-1111-1111-1111-111111111101', 'beacons', 'Beaconwood Academy', 'Karachi', 'principal@beacons.edu', 'Enterprise', 48000, null, 'Active', 'blur', '#162B4D', 'SkolBuddy',
    '{"admin":true,"teacher":true,"group":true,"accountant":true,"parent":true}'::jsonb, '2027-01-01', null),
  ('11111111-1111-1111-1111-111111111102', 'crescent', 'Crescent Grammar School', 'Lahore', 'admin@crescent.edu', 'Growth', 28000, 800, 'Grace', 'blur', '#065F46', 'SkolBuddy',
    '{"admin":true,"teacher":true,"group":false,"accountant":true,"parent":true}'::jsonb, '2026-12-10', null),
  ('11111111-1111-1111-1111-111111111103', 'oakridge', 'Oakridge International', 'Islamabad', 'office@oakridge.edu', 'Starter', 14000, 300, 'Trial', 'force_signout', '#312E81', 'SkolBuddy',
    '{"admin":true,"teacher":true,"group":false,"accountant":false,"parent":true}'::jsonb, '2026-12-13', '2026-12-13')
on conflict (slug) do nothing;

-- Seed Campuses for Beaconwood Academy
insert into public.campuses (id, school_id, slug, name, city, head_name)
values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'campus-1', 'Campus 1 — DHA', 'Karachi', 'Dr. Nadia Karim'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101', 'campus-2', 'Campus 2 — Clifton', 'Karachi', 'Mr. Tariq Mahmood'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111101', 'campus-3', 'Campus 3 — PECHS', 'Karachi', 'Ms. Hina Qureshi'),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111102', 'main', 'Main Campus', 'Lahore', 'Mrs. Rabia Salman'),
  ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111103', 'f8', 'F-8 Campus', 'Islamabad', 'Mr. Kamran Javed')
on conflict (school_id, slug) do nothing;

-- Seed Default Academic Session (2026–27)
insert into public.academic_sessions (id, school_id, name, term, start_date, end_date, is_default)
values
  ('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111101', '2026–27', 'Term 2', '2026-08-03', '2027-05-28', true),
  ('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111102', '2026–27', 'Term 2', '2026-08-03', '2027-05-28', true),
  ('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111103', '2026–27', 'Term 2', '2026-08-03', '2027-05-28', true)
on conflict (school_id, name) do nothing;

-- Seed Default Discount & Concession Rules for Beaconwood Campus 1
insert into public.discount_rules (school_id, campus_id, sibling_second_child_pct, sibling_third_plus_pct, teacher_child_pct, merit_default_pct, reference_default_pct, reference_max_pct, custom_max_pct, late_fine_pkr)
values
  ('11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', 10, 15, 50, 15, 10, 25, 30, 500)
on conflict (school_id, campus_id) do nothing;

-- Seed Class Fee Structure for Beaconwood Campus 1 (2026–27)
insert into public.fee_structures (school_id, campus_id, session_id, grade, tuition_pkr, activity_pkr, computer_pkr)
values
  ('11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', 'Nursery', 11000, 1500, 0),
  ('11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', 'Prep', 12000, 1500, 0),
  ('11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', 'Class One', 14000, 1500, 1000),
  ('11111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', 'Class Two', 14500, 1500, 1000)
on conflict (campus_id, session_id, grade) do nothing;
