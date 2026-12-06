-- Run after the jobs and job_applications tables exist.
-- Public visitors may submit applications, but cannot read applicant records.
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public to submit job applications"
  ON public.job_applications;
DROP POLICY IF EXISTS "Public can submit job applications"
  ON public.job_applications;

CREATE POLICY "Public can submit job applications"
ON public.job_applications
FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'pending'
  AND resume_url ~* '^resumes/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](pdf|doc|docx)$'
  AND EXISTS (
    SELECT 1
    FROM public.jobs AS job
    WHERE job.id = job_applications.job_id
      AND job.is_active IS TRUE
  )
);
