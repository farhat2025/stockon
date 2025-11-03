-- Migration: add_rls_policies_investment_projects
-- Created at: 1762069733

-- Enable RLS on investment_projects table
ALTER TABLE investment_projects ENABLE ROW LEVEL SECURITY;

-- Allow anon to read all projects
CREATE POLICY "Allow anon read access to investment_projects"
ON investment_projects FOR SELECT
TO anon
USING (true);

-- Allow anon to insert projects
CREATE POLICY "Allow anon insert access to investment_projects"
ON investment_projects FOR INSERT
TO anon
WITH CHECK (true);

-- Allow anon to update projects
CREATE POLICY "Allow anon update access to investment_projects"
ON investment_projects FOR UPDATE
TO anon
USING (true);

-- Allow service_role full access
CREATE POLICY "Allow service_role full access to investment_projects"
ON investment_projects FOR ALL
TO service_role
USING (true);;