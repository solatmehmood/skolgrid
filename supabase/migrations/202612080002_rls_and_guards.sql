-- =====================================================================
-- Ilmchain Backend Module B2: Multi-Tenant Row-Level Security (RLS)
-- & Database-Level Security Guard Triggers
-- Guarantees strict school_id, campus_id, role, and lockout isolation.
-- =====================================================================

-- ---------------------------------------------------------------------
-- B2.1 SECURITY DEFINER HELPER FUNCTIONS
-- ---------------------------------------------------------------------
create or replace function public.sg_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true limit 1;
$$;

create or replace function public.sg_school_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select school_id from public.profiles where id = auth.uid() and is_active = true limit 1;
$$;

create or replace function public.sg_campus_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select campus_id from public.profiles where id = auth.uid() and is_active = true limit 1;
$$;

create or replace function public.sg_is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.sg_role() = 'superadmin', false);
$$;

create or replace function public.sg_is_school_writable(target_school_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.schools s
    where s.id = target_school_id
      and s.deleted_at is null
      and s.status <> 'Locked'
      and not (s.status = 'Trial' and s.trial_ends_at is not null and s.trial_ends_at < current_date)
  );
$$;

create or replace function public.sg_parent_owns_student(target_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.parent_students ps
    where ps.parent_id = auth.uid()
      and ps.student_id = target_student_id
  );
$$;

-- Helper: checks whether user has campus-level access (Executive sees all campuses in school)
create or replace function public.sg_can_access_campus(target_school_id uuid, target_campus_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.sg_is_superadmin()
    or (
      public.sg_school_id() = target_school_id
      and (
        public.sg_role() = 'group'
        or public.sg_campus_id() = target_campus_id
      )
    );
$$;

-- ---------------------------------------------------------------------
-- B2.2 ENABLE RLS ON ALL 24 TABLES
-- ---------------------------------------------------------------------
alter table public.plan_configs enable row level security;
alter table public.schools enable row level security;
alter table public.campuses enable row level security;
alter table public.academic_sessions enable row level security;
alter table public.profiles enable row level security;
alter table public.classes_sections enable row level security;
alter table public.students enable row level security;
alter table public.parent_students enable row level security;
alter table public.discount_rules enable row level security;
alter table public.fee_structures enable row level security;
alter table public.monthly_activities enable row level security;
alter table public.fee_challans enable row level security;
alter table public.fee_payments enable row level security;
alter table public.attendance enable row level security;
alter table public.diary_entries enable row level security;
alter table public.online_classes enable row level security;
alter table public.tests enable row level security;
alter table public.exam_marks enable row level security;
alter table public.expenses enable row level security;
alter table public.assets enable row level security;
alter table public.notices enable row level security;
alter table public.issues enable row level security;
alter table public.video_guides enable row level security;
alter table public.notification_logs enable row level security;

-- ---------------------------------------------------------------------
-- PLATFORM & TENANT GOVERNANCE POLICIES
-- ---------------------------------------------------------------------
drop policy if exists "plan_configs_read_all" on public.plan_configs;
create policy "plan_configs_read_all" on public.plan_configs
  for select using (auth.uid() is not null);

drop policy if exists "plan_configs_sa_write" on public.plan_configs;
create policy "plan_configs_sa_write" on public.plan_configs
  for all using (public.sg_is_superadmin()) with check (public.sg_is_superadmin());

-- Schools: Super Admin full access; authenticated school members read own school; anon can read basic branding via view/RPC
drop policy if exists "schools_select_scoped" on public.schools;
create policy "schools_select_scoped" on public.schools
  for select using (
    public.sg_is_superadmin()
    or id = public.sg_school_id()
  );

drop policy if exists "schools_sa_all" on public.schools;
create policy "schools_sa_all" on public.schools
  for all using (public.sg_is_superadmin()) with check (public.sg_is_superadmin());

-- Column-level secret protection: revoke table-level SELECT and grant ONLY non-secret columns
-- so browser JWTs can never read schools.whatsapp_config (Meta access_token)
revoke select on public.schools from anon, authenticated;
grant select (
  id, slug, name, city, country, principal_email, plan, monthly_fee_pkr,
  student_limit, status, lockout_mode, accent_color, logo_url,
  assistant_name, enabled_roles, features, next_invoice_date,
  trial_ends_at, deleted_at, delete_reason, created_at, updated_at
) on public.schools to authenticated;

-- Campuses
drop policy if exists "campuses_select_scoped" on public.campuses;
create policy "campuses_select_scoped" on public.campuses
  for select using (public.sg_can_access_campus(school_id, id));

drop policy if exists "campuses_write_admin" on public.campuses;
create policy "campuses_write_admin" on public.campuses
  for all using (
    public.sg_is_superadmin()
    or (school_id = public.sg_school_id() and public.sg_role() = 'group' and public.sg_is_school_writable(school_id))
  ) with check (
    public.sg_is_superadmin()
    or (school_id = public.sg_school_id() and public.sg_role() = 'group' and public.sg_is_school_writable(school_id))
  );

-- Academic Sessions
drop policy if exists "sessions_select_scoped" on public.academic_sessions;
create policy "sessions_select_scoped" on public.academic_sessions
  for select using (public.sg_is_superadmin() or school_id = public.sg_school_id());

drop policy if exists "sessions_write_scoped" on public.academic_sessions;
create policy "sessions_write_scoped" on public.academic_sessions
  for all using (
    public.sg_is_superadmin()
    or (school_id = public.sg_school_id() and public.sg_role() in ('group', 'admin') and public.sg_is_school_writable(school_id))
  ) with check (
    public.sg_is_superadmin()
    or (school_id = public.sg_school_id() and public.sg_role() in ('group', 'admin') and public.sg_is_school_writable(school_id))
  );

-- Profiles
drop policy if exists "profiles_select_scoped" on public.profiles;
create policy "profiles_select_scoped" on public.profiles
  for select using (
    id = auth.uid()
    or public.sg_is_superadmin()
    or (school_id = public.sg_school_id() and public.sg_role() = 'group')
    or (school_id = public.sg_school_id() and campus_id = public.sg_campus_id() and public.sg_role() in ('admin', 'accountant', 'teacher'))
  );

drop policy if exists "profiles_update_self_or_admin" on public.profiles;
create policy "profiles_update_self_or_admin" on public.profiles
  for update using (
    public.sg_is_superadmin()
    or (id = auth.uid() and (school_id is null or public.sg_is_school_writable(school_id)))
    or (school_id = public.sg_school_id() and public.sg_role() = 'group' and public.sg_is_school_writable(school_id))
    or (school_id = public.sg_school_id() and campus_id = public.sg_campus_id() and public.sg_role() = 'admin' and public.sg_is_school_writable(school_id))
  ) with check (
    public.sg_is_superadmin()
    or (id = auth.uid() and (school_id is null or public.sg_is_school_writable(school_id)))
    or (school_id = public.sg_school_id() and public.sg_role() = 'group' and public.sg_is_school_writable(school_id))
    or (school_id = public.sg_school_id() and campus_id = public.sg_campus_id() and public.sg_role() = 'admin' and public.sg_is_school_writable(school_id))
  );

-- Classes & Sections
drop policy if exists "classes_select_scoped" on public.classes_sections;
create policy "classes_select_scoped" on public.classes_sections
  for select using (public.sg_can_access_campus(school_id, campus_id));

drop policy if exists "classes_write_admin" on public.classes_sections;
create policy "classes_write_admin" on public.classes_sections
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
    and public.sg_is_school_writable(school_id)
  );

-- Students & Parent-Student Links
drop policy if exists "students_select_scoped" on public.students;
create policy "students_select_scoped" on public.students
  for select using (
    (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('superadmin', 'group', 'admin', 'accountant', 'teacher'))
    or (public.sg_role() = 'parent' and public.sg_parent_owns_student(id))
  );

drop policy if exists "students_write_admin" on public.students;
create policy "students_write_admin" on public.students
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "parent_students_select_scoped" on public.parent_students;
create policy "parent_students_select_scoped" on public.parent_students
  for select using (
    parent_id = auth.uid()
    or (school_id = public.sg_school_id() and public.sg_role() in ('group', 'admin', 'accountant'))
  );

-- Finance: Discount Rules, Fee Structures, Monthly Activities, Challans, Payments
drop policy if exists "discount_rules_select_scoped" on public.discount_rules;
create policy "discount_rules_select_scoped" on public.discount_rules
  for select using (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin', 'accountant'));

drop policy if exists "discount_rules_write_scoped" on public.discount_rules;
create policy "discount_rules_write_scoped" on public.discount_rules
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "fee_structures_select_scoped" on public.fee_structures;
create policy "fee_structures_select_scoped" on public.fee_structures
  for select using (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin', 'accountant'));

drop policy if exists "fee_structures_write_scoped" on public.fee_structures;
create policy "fee_structures_write_scoped" on public.fee_structures
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "monthly_activities_select_scoped" on public.monthly_activities;
create policy "monthly_activities_select_scoped" on public.monthly_activities
  for select using (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin', 'accountant'));

drop policy if exists "monthly_activities_write_scoped" on public.monthly_activities;
create policy "monthly_activities_write_scoped" on public.monthly_activities
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "challans_select_scoped" on public.fee_challans;
create policy "challans_select_scoped" on public.fee_challans
  for select using (
    (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin', 'accountant'))
    or (public.sg_role() = 'parent' and public.sg_parent_owns_student(student_id))
  );

drop policy if exists "challans_write_scoped" on public.fee_challans;
create policy "challans_write_scoped" on public.fee_challans
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "payments_select_scoped" on public.fee_payments;
create policy "payments_select_scoped" on public.fee_payments
  for select using (
    (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin', 'accountant'))
    or (public.sg_role() = 'parent' and public.sg_parent_owns_student(student_id))
  );

drop policy if exists "payments_write_scoped" on public.fee_payments;
create policy "payments_write_scoped" on public.fee_payments
  for insert with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  );

-- Academics: Attendance, Diary, Online Classes, Tests, Exam Marks
drop policy if exists "attendance_select_scoped" on public.attendance;
create policy "attendance_select_scoped" on public.attendance
  for select using (
    (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin', 'teacher'))
    or (public.sg_role() = 'parent' and public.sg_parent_owns_student(student_id))
  );

drop policy if exists "attendance_write_scoped" on public.attendance;
create policy "attendance_write_scoped" on public.attendance
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "diary_select_scoped" on public.diary_entries;
create policy "diary_select_scoped" on public.diary_entries
  for select using (public.sg_can_access_campus(school_id, campus_id));

drop policy if exists "diary_write_scoped" on public.diary_entries;
create policy "diary_write_scoped" on public.diary_entries
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "online_select_scoped" on public.online_classes;
create policy "online_select_scoped" on public.online_classes
  for select using (public.sg_can_access_campus(school_id, campus_id));

drop policy if exists "online_write_teacher" on public.online_classes;
create policy "online_write_teacher" on public.online_classes
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('teacher', 'admin')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('teacher', 'admin')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "tests_select_scoped" on public.tests;
create policy "tests_select_scoped" on public.tests
  for select using (public.sg_can_access_campus(school_id, campus_id));

drop policy if exists "tests_write_scoped" on public.tests;
create policy "tests_write_scoped" on public.tests
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "exam_marks_select_scoped" on public.exam_marks;
create policy "exam_marks_select_scoped" on public.exam_marks
  for select using (
    (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin', 'teacher'))
    or (public.sg_role() = 'parent' and public.sg_parent_owns_student(student_id))
  );

drop policy if exists "exam_marks_write_scoped" on public.exam_marks;
create policy "exam_marks_write_scoped" on public.exam_marks
  for all using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'teacher')
    and public.sg_is_school_writable(school_id)
  );

-- Operations, Notices, Issues, Video Guides, Notification Logs
drop policy if exists "expenses_scoped" on public.expenses;
drop policy if exists "expenses_select_scoped" on public.expenses;
create policy "expenses_select_scoped" on public.expenses
  for select using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin', 'accountant')
  );

drop policy if exists "expenses_insert_scoped" on public.expenses;
create policy "expenses_insert_scoped" on public.expenses
  for insert with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "expenses_update_scoped" on public.expenses;
create policy "expenses_update_scoped" on public.expenses
  for update using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "expenses_delete_scoped" on public.expenses;
create policy "expenses_delete_scoped" on public.expenses
  for delete using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('admin', 'accountant')
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "assets_scoped" on public.assets;
drop policy if exists "assets_select_scoped" on public.assets;
create policy "assets_select_scoped" on public.assets
  for select using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
  );

drop policy if exists "assets_insert_scoped" on public.assets;
create policy "assets_insert_scoped" on public.assets
  for insert with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() = 'admin'
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "assets_update_scoped" on public.assets;
create policy "assets_update_scoped" on public.assets
  for update using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() = 'admin'
    and public.sg_is_school_writable(school_id)
  ) with check (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() = 'admin'
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "assets_delete_scoped" on public.assets;
create policy "assets_delete_scoped" on public.assets
  for delete using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() = 'admin'
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "notices_select_scoped" on public.notices;
create policy "notices_select_scoped" on public.notices
  for select using (
    school_id = public.sg_school_id()
    and (campus_id is null or campus_id = public.sg_campus_id() or public.sg_role() = 'group')
  );

drop policy if exists "notices_write_scoped" on public.notices;
create policy "notices_write_scoped" on public.notices
  for all using (
    school_id = public.sg_school_id()
    and public.sg_is_school_writable(school_id)
    and (
      public.sg_role() = 'group'
      or (public.sg_role() = 'admin' and campus_id = public.sg_campus_id())
    )
  ) with check (
    school_id = public.sg_school_id()
    and public.sg_is_school_writable(school_id)
    and (
      public.sg_role() = 'group'
      or (public.sg_role() = 'admin' and campus_id = public.sg_campus_id())
    )
  );

drop policy if exists "issues_select_scoped" on public.issues;
create policy "issues_select_scoped" on public.issues
  for select using (
    (public.sg_can_access_campus(school_id, campus_id) and public.sg_role() in ('group', 'admin'))
    or reporter_id = auth.uid()
  );

drop policy if exists "issues_insert_scoped" on public.issues;
create policy "issues_insert_scoped" on public.issues
  for insert with check (
    public.sg_can_access_campus(school_id, campus_id)
    and reporter_id = auth.uid()
    and public.sg_is_school_writable(school_id)
  );

drop policy if exists "issues_update_admin" on public.issues;
create policy "issues_update_admin" on public.issues
  for update using (
    public.sg_can_access_campus(school_id, campus_id)
    and public.sg_role() in ('group', 'admin')
    and public.sg_is_school_writable(school_id)
  );

-- Video Guides: All authenticated users read their own role; ONLY Super Admin writes (BUG-015 DB Lock)
drop policy if exists "guides_select_role" on public.video_guides;
create policy "guides_select_role" on public.video_guides
  for select using (public.sg_is_superadmin() or target_role = public.sg_role());

drop policy if exists "guides_write_sa_only" on public.video_guides;
create policy "guides_write_sa_only" on public.video_guides
  for all using (public.sg_is_superadmin()) with check (public.sg_is_superadmin());

-- Notification Logs (campus-scoped for admin/accountant; school-wide for group)
drop policy if exists "notif_logs_select_scoped" on public.notification_logs;
create policy "notif_logs_select_scoped" on public.notification_logs
  for select using (
    public.sg_is_superadmin()
    or (
      school_id = public.sg_school_id()
      and (
        public.sg_role() = 'group'
        or (
          public.sg_role() in ('admin', 'accountant')
          and campus_id = public.sg_campus_id()
        )
      )
    )
  );

-- ---------------------------------------------------------------------
-- B2.3 DATABASE-LEVEL GUARD TRIGGERS
-- ---------------------------------------------------------------------

-- Guard 1: Privilege Escalation Lock, Self-Role Immutability & Last-Active-Admin Lock
create or replace function public.enforce_profile_guards()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  active_admin_count integer;
  caller_role public.user_role;
begin
  -- Allow Super Admin or service_role bypass
  if auth.uid() is null or public.sg_is_superadmin() then
    return new;
  end if;

  caller_role := public.sg_role();

  -- Never allow non-superadmin to touch or escalate to superadmin
  if old.role = 'superadmin' or new.role = 'superadmin' then
    raise exception 'Privilege escalation blocked: only Super Admin can manage superadmin profiles.';
  end if;

  -- Campus admin cannot touch Executive Principal ('group'), promote to 'group', or change tenant/campus boundaries
  if caller_role = 'admin' then
    if old.role = 'group' or new.role = 'group' then
      raise exception 'Privilege escalation blocked: School Admin cannot modify or assign Executive Principal role.';
    end if;
    if new.school_id is distinct from old.school_id or new.campus_id is distinct from old.campus_id then
      raise exception 'Boundary lock: School Admin cannot move profiles across schools or campuses.';
    end if;
  end if;

  -- Executive Principal cannot move profiles across schools
  if caller_role = 'group' and new.school_id is distinct from old.school_id then
    raise exception 'Boundary lock: Executive Principal cannot move profiles to another school.';
  end if;

  -- Self-role, boundary, email & mandatory password-rotation immutability
  if old.id = auth.uid() then
    if new.role <> old.role or new.school_id is distinct from old.school_id or new.campus_id is distinct from old.campus_id then
      raise exception 'Self-role immutability: you cannot alter your own role, school, or campus.';
    end if;
    if new.must_change_password is distinct from old.must_change_password then
      raise exception 'Password rotation lock: must_change_password can only be cleared via /api/auth/password.';
    end if;
    if new.email is distinct from old.email then
      raise exception 'Email immutability: email cannot be altered directly on profiles.';
    end if;
    if old.is_active = true and new.is_active = false then
      raise exception 'You cannot deactivate your own active account.';
    end if;
  end if;

  -- Last-active-admin lock per campus
  if old.role = 'admin' and old.is_active = true and (new.role <> 'admin' or new.is_active = false) then
    select count(*) into active_admin_count
    from public.profiles
    where school_id = old.school_id
      and campus_id = old.campus_id
      and role = 'admin'
      and is_active = true
      and id <> old.id;

    if active_admin_count < 1 then
      raise exception 'Last-active-admin lock: each campus must keep at least one active School Admin.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_profile_guards on public.profiles;
create trigger trg_enforce_profile_guards
  before update on public.profiles
  for each row execute function public.enforce_profile_guards();

-- Guard 2: Plan Student-Cap Enforcement (INSERT + Reactivation/Transfer UPDATE)
create or replace function public.enforce_student_cap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  cap integer;
  current_count integer;
begin
  if new.is_active = false then
    return new;
  end if;

  if tg_op = 'UPDATE' and old.is_active = true and old.school_id is not distinct from new.school_id then
    return new;
  end if;

  select student_limit into cap from public.schools where id = new.school_id;
  if cap is not null then
    select count(*) into current_count
    from public.students
    where school_id = new.school_id
      and is_active = true
      and (tg_op = 'INSERT' or id <> new.id);

    if current_count >= cap then
      raise exception 'Plan student limit (%) reached for this school. Upgrade plan to admit more students.', cap;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_student_cap on public.students;
create trigger trg_enforce_student_cap
  before insert or update of is_active, school_id on public.students
  for each row execute function public.enforce_student_cap();
