-- =====================================================================
-- Ilmchain Backend Module B1: Core Multi-Tenant PostgreSQL Schema
-- Target: Supabase Free Tier (100% Standard PostgreSQL — Zero Lock-In)
-- Default Academic Session: 2026–27
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. ENUM TYPES
-- ---------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum (
    'superadmin', 'group', 'admin', 'accountant', 'teacher', 'parent'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.plan_tier as enum ('Starter', 'Growth', 'Enterprise');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.billing_state as enum ('Trial', 'Active', 'Grace', 'Locked');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lockout_mode as enum ('blur', 'force_signout');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.fee_discount_type as enum (
    'None', 'Sibling', 'Merit', 'Teacher Child', 'Reference', 'Custom'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.challan_status as enum ('Paid', 'Partial', 'Unpaid', 'Overdue');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.attendance_status as enum ('Present', 'Late', 'Absent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.issue_type as enum ('Complaint', 'Suggestion', 'Feedback');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.issue_status as enum ('Open', 'In Review', 'Resolved');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- 2. PLATFORM & TENANT GOVERNANCE (B1.1)
-- ---------------------------------------------------------------------
create table if not exists public.plan_configs (
  tier public.plan_tier primary key,
  monthly_fee_pkr integer not null check (monthly_fee_pkr >= 0),
  student_limit integer, -- null = unlimited
  campus_limit integer,  -- null = unlimited
  tagline text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  city text not null default 'Karachi',
  country text not null default 'Pakistan',
  principal_email text not null,
  plan public.plan_tier not null default 'Growth',
  monthly_fee_pkr integer not null check (monthly_fee_pkr >= 0),
  student_limit integer,
  status public.billing_state not null default 'Trial',
  lockout_mode public.lockout_mode not null default 'blur',
  accent_color text not null default '#162B4D',
  logo_url text,
  assistant_name text not null default 'SkolBuddy',
  enabled_roles jsonb not null default '{"admin":true,"teacher":true,"group":false,"accountant":true,"parent":true}'::jsonb,
  features jsonb not null default '{"campuses":false,"students":true,"siblings":true,"attendance":true,"online":true,"diary":true,"testsched":true,"testreports":true,"exams":true,"fees":true,"expenses":true,"ptm":true,"complaints":true,"guides":true}'::jsonb,
  whatsapp_config jsonb not null default '{"enabled":false,"phone_number_id":null}'::jsonb,
  next_invoice_date date not null default (current_date + interval '30 days')::date,
  trial_ends_at date,
  deleted_at timestamptz,
  delete_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campuses (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  slug text not null,
  name text not null,
  city text not null default 'Karachi',
  head_name text not null default '',
  features jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (school_id, slug)
);

create table if not exists public.academic_sessions (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null, -- e.g. '2026–27'
  term text not null default 'Term 2',
  start_date date not null,
  end_date date not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  unique (school_id, name)
);

-- ---------------------------------------------------------------------
-- 3. IDENTITIES, CLASSES & STUDENTS (B1.2)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key, -- matches auth.users.id in Supabase Auth
  school_id uuid references public.schools(id) on delete cascade,
  campus_id uuid references public.campuses(id) on delete set null,
  role public.user_role not null,
  full_name text not null,
  email text not null unique,
  phone text not null default '',
  avatar_url text,
  title text not null default '',
  assignment text not null default '',
  is_active boolean not null default true,
  must_change_password boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.classes_sections (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  grade text not null,
  section text not null default 'A',
  teacher_id uuid references public.profiles(id) on delete set null,
  room text not null default '',
  capacity integer not null default 28 check (capacity > 0),
  created_at timestamptz not null default now(),
  unique (campus_id, session_id, grade, section)
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  admission_no text not null,
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  class_id uuid references public.classes_sections(id) on delete set null,
  class_name text not null,
  roll_no integer not null default 1,
  full_name text not null,
  photo_url text,
  guardian_name text not null,
  guardian_email text,
  guardian_phone text not null default '',
  family_id text,
  concession_type public.fee_discount_type not null default 'None',
  concession_value numeric(10,2) not null default 0,
  concession_unit text not null default 'pct' check (concession_unit in ('pct', 'pkr')),
  concession_note text,
  admitted_on date not null default current_date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (school_id, admission_no)
);

create table if not exists public.parent_students (
  parent_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  primary key (parent_id, student_id)
);

-- ---------------------------------------------------------------------
-- 4. FINANCE: DISCOUNT RULES, ACTIVITIES, CHALLANS & PAYMENTS (B1.3)
-- ---------------------------------------------------------------------
create table if not exists public.discount_rules (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  sibling_second_child_pct numeric(5,2) not null default 10,
  sibling_third_plus_pct numeric(5,2) not null default 15,
  teacher_child_pct numeric(5,2) not null default 50,
  merit_default_pct numeric(5,2) not null default 15,
  reference_default_pct numeric(5,2) not null default 10,
  reference_max_pct numeric(5,2) not null default 25,
  custom_max_pct numeric(5,2) not null default 30,
  late_fine_pkr integer not null default 500 check (late_fine_pkr >= 0),
  require_reason_for_custom_and_ref boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (school_id, campus_id)
);

create table if not exists public.fee_structures (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  grade text not null,
  tuition_pkr integer not null default 0 check (tuition_pkr >= 0),
  activity_pkr integer not null default 0 check (activity_pkr >= 0),
  computer_pkr integer not null default 0 check (computer_pkr >= 0),
  updated_at timestamptz not null default now(),
  unique (campus_id, session_id, grade)
);

create table if not exists public.monthly_activities (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  billing_month text not null, -- 'YYYY-MM'
  target_class text not null default 'All', -- 'All' or class_name
  label text not null, -- e.g. 'Sports Week'
  amount_pkr integer not null check (amount_pkr > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.fee_challans (
  id uuid primary key default gen_random_uuid(),
  challan_no text not null,
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  billing_month text not null, -- 'YYYY-MM'
  due_date date not null,
  tuition_pkr integer not null default 0,
  activity_pkr integer not null default 0,
  computer_pkr integer not null default 0,
  extra_charges jsonb not null default '[]'::jsonb,
  discount_type public.fee_discount_type not null default 'None',
  discount_reason text,
  discount_amount_pkr integer not null default 0 check (discount_amount_pkr >= 0),
  fine_pkr integer not null default 0 check (fine_pkr >= 0),
  installments jsonb not null default '[]'::jsonb,
  paid_pkr integer not null default 0 check (paid_pkr >= 0),
  status public.challan_status not null default 'Unpaid',
  created_at timestamptz not null default now(),
  unique (school_id, challan_no),
  unique (student_id, billing_month)
);

create table if not exists public.fee_payments (
  id uuid primary key default gen_random_uuid(),
  receipt_no text not null,
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  challan_id uuid not null references public.fee_challans(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  paid_date date not null default current_date,
  amount_pkr integer not null check (amount_pkr > 0),
  method text not null check (method in ('Bank Transfer', 'Cash', 'Online (1Link)', 'Card', 'Cheque')),
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (school_id, receipt_no)
);

-- ---------------------------------------------------------------------
-- 5. ACADEMICS, OPERATIONS, COMPLAINTS & NOTIFICATIONS
-- ---------------------------------------------------------------------
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  att_date date not null,
  status public.attendance_status not null default 'Present',
  note text,
  marked_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (student_id, att_date)
);

create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  class_name text not null,
  subject text not null,
  entry_date date not null default current_date,
  title text not null,
  instructions text not null,
  posted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.online_classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  class_name text not null,
  subject text not null,
  teacher_id uuid references public.profiles(id) on delete set null,
  class_date date not null,
  class_time text not null,
  platform text not null check (platform in ('Zoom', 'Google Meet')),
  meeting_url text not null,
  attendees_count integer not null default 0,
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  class_name text not null,
  subject text not null,
  test_date date not null,
  title text not null,
  total_marks integer not null check (total_marks > 0),
  avg_score numeric(6,2),
  pass_pct numeric(5,2),
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.exam_marks (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  term text not null default 'Term 2',
  subject text not null,
  obtained_marks numeric(6,2) not null check (obtained_marks >= 0),
  total_marks numeric(6,2) not null default 100 check (total_marks > 0),
  grade text not null default 'A',
  remark text,
  updated_at timestamptz not null default now(),
  unique (student_id, session_id, term, subject)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  session_id uuid not null references public.academic_sessions(id) on delete cascade,
  expense_month text not null, -- 'YYYY-MM'
  expense_date date not null default current_date,
  category text not null,
  title text not null,
  amount_pkr integer not null check (amount_pkr > 0),
  status text not null default 'Paid' check (status in ('Paid', 'Pending')),
  created_at timestamptz not null default now()
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  name text not null,
  category text not null,
  qty integer not null default 1 check (qty > 0),
  value_pkr integer not null check (value_pkr >= 0),
  condition text not null default 'Good' check (condition in ('Good', 'Needs Repair')),
  created_at timestamptz not null default now()
);

create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid references public.campuses(id) on delete cascade, -- null = All Campuses
  kind text not null default 'Notice' check (kind in ('Notice', 'PTM')),
  title text not null,
  event_date date not null,
  audience text not null default 'Parents & Staff',
  summary text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.issues (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  type public.issue_type not null,
  subject text not null,
  detail text not null,
  reporter_id uuid references public.profiles(id) on delete set null,
  reporter_name text not null,
  reporter_role public.user_role not null,
  status public.issue_status not null default 'Open',
  official_response text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.video_guides (
  id uuid primary key default gen_random_uuid(),
  target_role public.user_role not null,
  title text not null,
  summary text not null,
  category text not null default 'Walkthrough',
  duration text not null default '03:00',
  video_url text, -- Supabase Storage or YouTube/Vimeo unlisted embed URL
  created_at timestamptz not null default now()
);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references public.schools(id) on delete cascade,
  campus_id uuid references public.campuses(id) on delete set null,
  channel text not null check (channel in ('email', 'whatsapp')),
  event_type text not null, -- 'credentials', 'fee_voucher', 'payment_receipt', 'overdue_reminder', 'meeting_link', 'event_notice', 'absence_alert'
  recipient text not null,
  template_key text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. PERFORMANCE INDEXES (MULTI-TENANT COMPOSITE INDEXES)
-- ---------------------------------------------------------------------
create index if not exists idx_campuses_school on public.campuses (school_id);
create index if not exists idx_profiles_scope on public.profiles (school_id, campus_id, role);
create index if not exists idx_students_scope on public.students (school_id, campus_id, session_id);
create index if not exists idx_challans_scope_month on public.fee_challans (school_id, campus_id, billing_month, status);
create index if not exists idx_payments_scope_date on public.fee_payments (school_id, campus_id, paid_date desc);
create index if not exists idx_attendance_scope_date on public.attendance (school_id, campus_id, att_date);
create index if not exists idx_diary_scope_date on public.diary_entries (school_id, campus_id, entry_date desc);
create index if not exists idx_issues_scope_status on public.issues (school_id, campus_id, status);
create index if not exists idx_notif_logs_school on public.notification_logs (school_id, created_at desc);
