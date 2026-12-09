-- =====================================================================
-- SkolGrid B6 — Supabase Storage Buckets & Multi-Tenant RLS Policies
-- Enforces strict compressed file size caps & allowed MIME types
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('logos', 'logos', true, 307200, array['image/webp', 'image/png', 'image/jpeg']),
  ('avatars', 'avatars', true, 204800, array['image/webp', 'image/jpeg', 'image/png']),
  ('student-photos', 'student-photos', false, 204800, array['image/webp', 'image/jpeg', 'image/png']),
  ('receipts', 'receipts', false, 512000, array['image/webp', 'image/jpeg', 'image/png', 'application/pdf']),
  ('video-guides', 'video-guides', false, 52428800, array['video/mp4', 'video/webm'])
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Logos: public read; Super Admin, Executive Principal, or School Admin write under <school_id>/...
drop policy if exists "logos_public_read" on storage.objects;
create policy "logos_public_read" on storage.objects
  for select using (bucket_id = 'logos');

drop policy if exists "logos_tenant_write" on storage.objects;
create policy "logos_tenant_write" on storage.objects
  for all using (
    bucket_id = 'logos'
    and (
      public.sg_is_superadmin()
      or (
        public.sg_role() in ('group', 'admin')
        and (storage.foldername(name))[1] = public.sg_school_id()::text
        and public.sg_is_school_writable(public.sg_school_id())
      )
    )
  ) with check (
    bucket_id = 'logos'
    and (
      public.sg_is_superadmin()
      or (
        public.sg_role() in ('group', 'admin')
        and (storage.foldername(name))[1] = public.sg_school_id()::text
        and public.sg_is_school_writable(public.sg_school_id())
      )
    )
  );

-- Avatars: public read; authenticated user writes strictly under <auth.uid()>/...
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "avatars_self_write" on storage.objects;
create policy "avatars_self_write" on storage.objects
  for all using (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
    and (public.sg_school_id() is null or public.sg_is_school_writable(public.sg_school_id()))
  ) with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
    and (public.sg_school_id() is null or public.sg_is_school_writable(public.sg_school_id()))
  );

-- Student Photos: private; campus staff only read under <school_id>/<campus_id>/... (never expose other children to parent role); School Admin writes
drop policy if exists "student_photos_tenant_read" on storage.objects;
create policy "student_photos_tenant_read" on storage.objects
  for select using (
    bucket_id = 'student-photos'
    and (
      public.sg_is_superadmin()
      or (
        public.sg_role() in ('group', 'admin', 'accountant', 'teacher')
        and (storage.foldername(name))[1] = public.sg_school_id()::text
        and (
          public.sg_role() = 'group'
          or (storage.foldername(name))[2] = public.sg_campus_id()::text
        )
      )
    )
  );

drop policy if exists "student_photos_admin_write" on storage.objects;
create policy "student_photos_admin_write" on storage.objects
  for all using (
    bucket_id = 'student-photos'
    and public.sg_role() = 'admin'
    and (storage.foldername(name))[1] = public.sg_school_id()::text
    and (storage.foldername(name))[2] = public.sg_campus_id()::text
    and public.sg_is_school_writable(public.sg_school_id())
  ) with check (
    bucket_id = 'student-photos'
    and public.sg_role() = 'admin'
    and (storage.foldername(name))[1] = public.sg_school_id()::text
    and (storage.foldername(name))[2] = public.sg_campus_id()::text
    and public.sg_is_school_writable(public.sg_school_id())
  );

-- Receipts: private; Accountant/Admin/Group read; Accountant/Admin write under <school_id>/<campus_id>/...
drop policy if exists "receipts_tenant_read" on storage.objects;
create policy "receipts_tenant_read" on storage.objects
  for select using (
    bucket_id = 'receipts'
    and (
      public.sg_is_superadmin()
      or (
        public.sg_role() in ('group', 'admin', 'accountant')
        and (storage.foldername(name))[1] = public.sg_school_id()::text
        and (
          public.sg_role() = 'group'
          or (storage.foldername(name))[2] = public.sg_campus_id()::text
        )
      )
    )
  );

drop policy if exists "receipts_accountant_write" on storage.objects;
create policy "receipts_accountant_write" on storage.objects
  for all using (
    bucket_id = 'receipts'
    and public.sg_role() in ('admin', 'accountant')
    and (storage.foldername(name))[1] = public.sg_school_id()::text
    and (storage.foldername(name))[2] = public.sg_campus_id()::text
    and public.sg_is_school_writable(public.sg_school_id())
  ) with check (
    bucket_id = 'receipts'
    and public.sg_role() in ('admin', 'accountant')
    and (storage.foldername(name))[1] = public.sg_school_id()::text
    and (storage.foldername(name))[2] = public.sg_campus_id()::text
    and public.sg_is_school_writable(public.sg_school_id())
  );

-- Video Guides: authenticated read; ONLY Super Admin writes (BUG-015 Storage Lock)
drop policy if exists "video_guides_auth_read" on storage.objects;
create policy "video_guides_auth_read" on storage.objects
  for select using (bucket_id = 'video-guides' and auth.uid() is not null);

drop policy if exists "video_guides_sa_write" on storage.objects;
create policy "video_guides_sa_write" on storage.objects
  for all using (bucket_id = 'video-guides' and public.sg_is_superadmin())
  with check (bucket_id = 'video-guides' and public.sg_is_superadmin());
