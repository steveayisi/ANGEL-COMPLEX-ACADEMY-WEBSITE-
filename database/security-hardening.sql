-- Run this migration once in the Supabase SQL editor.
-- 1. Establish an explicit administrator allowlist.
CREATE TABLE IF NOT EXISTS admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can check own admin status" ON admin_users;
CREATE POLICY "Users can check own admin status" ON admin_users
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- 2-5. Apply policies only to tables that already exist.
-- If a table is missing, first run that table's setup SQL file.
DO $$
DECLARE
  table_name TEXT;
  public_insert_policy TEXT;
  public_insert_policy_name TEXT;
  admin_policy_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'admissions',
    'job_applications',
    'contact_messages',
    'jobs',
    'news_updates',
    'announcements',
    'staff'
  ]
  LOOP
    IF EXISTS (
      SELECT 1
      FROM pg_tables
      WHERE schemaname = 'public' AND tablename = table_name
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);

      IF table_name = 'admissions' THEN
        EXECUTE 'DROP POLICY IF EXISTS "Public can view admissions" ON public.admissions';
        EXECUTE 'DROP POLICY IF EXISTS "Public can insert admissions" ON public.admissions';
        EXECUTE 'DROP POLICY IF EXISTS "Anyone can insert admissions" ON public.admissions';
        EXECUTE 'DROP POLICY IF EXISTS "Authenticated users can view admissions" ON public.admissions';
        EXECUTE 'DROP POLICY IF EXISTS "Authenticated can view admissions" ON public.admissions';
        EXECUTE 'DROP POLICY IF EXISTS "Allow public to submit admissions" ON public.admissions';
        EXECUTE 'DROP POLICY IF EXISTS "Allow full access to authenticated users for admissions" ON public.admissions';
      END IF;

      IF table_name = 'job_applications' THEN
        EXECUTE 'DROP POLICY IF EXISTS "Allow full access to authenticated users for job_applications" ON public.job_applications';
        EXECUTE 'DROP POLICY IF EXISTS "Allow public to submit job applications" ON public.job_applications';
      END IF;

      IF table_name = 'contact_messages' THEN
        EXECUTE 'DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages';
        EXECUTE 'DROP POLICY IF EXISTS "Authenticated users can view all messages" ON public.contact_messages';
        EXECUTE 'DROP POLICY IF EXISTS "Authenticated users can update message status" ON public.contact_messages';
      END IF;

      IF table_name = 'jobs' THEN
        EXECUTE 'DROP POLICY IF EXISTS "Allow full access to authenticated users" ON public.jobs';
        EXECUTE 'DROP POLICY IF EXISTS "Allow full access to authenticated users for jobs" ON public.jobs';
      END IF;

      IF table_name = 'news_updates' THEN
        EXECUTE 'DROP POLICY IF EXISTS "Authenticated users can manage all updates" ON public.news_updates';
      END IF;

      IF table_name = 'announcements' THEN
        EXECUTE 'DROP POLICY IF EXISTS "Authenticated users can manage announcements" ON public.announcements';
      END IF;

      IF table_name = 'staff' THEN
        EXECUTE 'DROP POLICY IF EXISTS "Admins manage staff" ON public.staff';
      END IF;

      IF table_name IN ('admissions', 'job_applications', 'contact_messages') THEN
        IF table_name = 'admissions' THEN
          public_insert_policy_name := 'Public can submit admissions';
        ELSE
          public_insert_policy_name := 'Public can submit ' || replace(table_name, '_', ' ');
        END IF;

        EXECUTE format(
          'DROP POLICY IF EXISTS %I ON public.%I',
          public_insert_policy_name,
          table_name
        );

        EXECUTE format(
          'CREATE POLICY %I ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (true)',
          public_insert_policy_name,
          table_name
        );
      END IF;

      admin_policy_name := 'Admins manage ' || replace(table_name, '_', ' ');
      EXECUTE format(
        'DROP POLICY IF EXISTS %I ON public.%I',
        admin_policy_name,
        table_name
      );
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin())',
        admin_policy_name,
        table_name
      );
    END IF;
  END LOOP;
END;
$$;

-- 6. Storage: keep the applications bucket private and allow anon uploads,
-- while allowing only administrators to read/delete uploaded files.
UPDATE storage.buckets SET public = false WHERE id = 'applications';

DROP POLICY IF EXISTS "Public applications bucket upload" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can read application files" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage application files" ON storage.objects;

CREATE POLICY "Public applications bucket upload" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'applications');

CREATE POLICY "Admins manage application files" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'applications' AND is_admin())
  WITH CHECK (bucket_id = 'applications' AND is_admin());

-- Add actual users after creating them in Supabase Authentication:
-- INSERT INTO admin_users (user_id) VALUES ('<authenticated-user-uuid>');
