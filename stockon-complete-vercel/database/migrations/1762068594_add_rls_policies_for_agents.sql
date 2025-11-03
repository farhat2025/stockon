-- Migration: add_rls_policies_for_agents
-- Created at: 1762068594

-- Enable RLS on projects table
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Allow both anon and service_role to insert projects (for edge functions)
CREATE POLICY "Allow edge function writes to projects" ON projects
  FOR INSERT
  WITH CHECK (auth.role() IN ('anon', 'service_role'));

-- Allow users to read their own projects
CREATE POLICY "Users can read own projects" ON projects
  FOR SELECT
  USING (auth.uid() = user_id OR auth.role() = 'service_role');

-- Allow users to update their own projects
CREATE POLICY "Users can update own projects" ON projects
  FOR UPDATE
  USING (auth.uid() = user_id OR auth.role() = 'service_role');

-- Enable RLS on risk_benchmarks (read-only for everyone)
ALTER TABLE risk_benchmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read risk benchmarks" ON risk_benchmarks
  FOR SELECT
  USING (true);

-- Enable RLS on industry_market_data (read-only for everyone)
ALTER TABLE industry_market_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read industry market data" ON industry_market_data
  FOR SELECT
  USING (true);;