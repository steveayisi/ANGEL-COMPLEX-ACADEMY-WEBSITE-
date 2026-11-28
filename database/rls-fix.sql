-- Quick Fix for RLS Policy Issue
-- Run this in your Supabase SQL Editor to fix the submission error

-- Drop any existing policies that might be causing conflicts
DROP POLICY IF EXISTS "Anyone can insert admissions" ON admissions;
DROP POLICY IF EXISTS "Admins can view all admissions" ON admissions;
DROP POLICY IF EXISTS "Public can insert admissions" ON admissions;
DROP POLICY IF EXISTS "Public can view admissions" ON admissions;

-- Create new policies that allow public access
CREATE POLICY "Public can insert admissions" ON admissions
    FOR INSERT 
    TO public
    WITH CHECK (true);

CREATE POLICY "Authenticated users can view admissions" ON admissions
    FOR SELECT
    TO authenticated
    USING (true);