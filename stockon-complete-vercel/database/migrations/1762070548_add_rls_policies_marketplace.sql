-- Migration: add_rls_policies_marketplace
-- Created at: 1762070548

-- Enable RLS on all marketplace tables
ALTER TABLE marketplace_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_analytics ENABLE ROW LEVEL SECURITY;

-- Policies for marketplace_agents
CREATE POLICY "Allow anon read marketplace_agents" ON marketplace_agents FOR SELECT TO anon USING (true);
CREATE POLICY "Allow service_role full marketplace_agents" ON marketplace_agents FOR ALL TO service_role USING (true);

-- Policies for marketplace_user_preferences
CREATE POLICY "Allow anon read marketplace_user_preferences" ON marketplace_user_preferences FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert marketplace_user_preferences" ON marketplace_user_preferences FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anon update marketplace_user_preferences" ON marketplace_user_preferences FOR UPDATE TO anon USING (true);
CREATE POLICY "Allow service_role full marketplace_user_preferences" ON marketplace_user_preferences FOR ALL TO service_role USING (true);

-- Policies for agent_recommendations
CREATE POLICY "Allow anon read agent_recommendations" ON agent_recommendations FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert agent_recommendations" ON agent_recommendations FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anon update agent_recommendations" ON agent_recommendations FOR UPDATE TO anon USING (true);
CREATE POLICY "Allow service_role full agent_recommendations" ON agent_recommendations FOR ALL TO service_role USING (true);

-- Policies for agent_reviews
CREATE POLICY "Allow anon read agent_reviews" ON agent_reviews FOR SELECT TO anon USING (true);
CREATE POLICY "Allow anon insert agent_reviews" ON agent_reviews FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow service_role full agent_reviews" ON agent_reviews FOR ALL TO service_role USING (true);

-- Policies for marketplace_analytics
CREATE POLICY "Allow anon read marketplace_analytics" ON marketplace_analytics FOR SELECT TO anon USING (true);
CREATE POLICY "Allow service_role full marketplace_analytics" ON marketplace_analytics FOR ALL TO service_role USING (true);;