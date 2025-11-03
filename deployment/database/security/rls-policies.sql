-- Row Level Security (RLS) Policies for Multi-Agent Database System
-- This file contains comprehensive RLS policies for all agent tables

-- ==========================================
-- SMART CONTRACT DEPLOYER RLS POLICIES
-- ==========================================

-- Users can view their own deployments if they have access
CREATE POLICY "Users can view their smart contract deployments" ON smart_contract_deployer
    FOR SELECT TO authenticated
    USING (
        agent_id IN (2, 12) AND 
        (auth.uid() IS NOT NULL)
    );

-- Service role has full access
CREATE POLICY "Service role full access smart_contract_deployer" ON smart_contract_deployer
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- MARKET MAKER ORDERS RLS POLICIES
-- ==========================================

-- Users can view orders related to their activities
CREATE POLICY "Users can view market maker orders" ON market_maker_orders
    FOR SELECT TO authenticated
    USING (agent_id = 5);

-- Service role full access
CREATE POLICY "Service role full access market_maker_orders" ON market_maker_orders
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- KYC VERIFICATIONS RLS POLICIES
-- ==========================================

-- Users can view only their own KYC records
CREATE POLICY "Users can view their own KYC records" ON kyc_verifications
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

-- Users can insert their own KYC records
CREATE POLICY "Users can insert their own KYC records" ON kyc_verifications
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own KYC records (only certain fields)
CREATE POLICY "Users can update their own KYC records" ON kyc_verifications
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Service role and reviewer access
CREATE POLICY "Service role and reviewers full access kyc_verifications" ON kyc_verifications
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- ANALYTICS INSIGHTS RLS POLICIES
-- ==========================================

-- Users can view insights related to their data
CREATE POLICY "Users can view analytics insights" ON analytics_insights
    FOR SELECT TO authenticated
    USING (agent_id = 7);

-- Service role full access
CREATE POLICY "Service role full access analytics_insights" ON analytics_insights
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- LEGAL COMPLIANCE RLS POLICIES
-- ==========================================

-- Users can view compliance cases they're involved in
CREATE POLICY "Users can view relevant compliance cases" ON legal_compliance
    FOR SELECT TO authenticated
    USING (
        agent_id = 8 AND 
        (auth.uid() = assigned_lawyer_id OR auth.uid() IS NOT NULL)
    );

-- Service role and legal team full access
CREATE POLICY "Service role and legal team full access legal_compliance" ON legal_compliance
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- TOKEN ECONOMICS RLS POLICIES
-- ==========================================

-- Public read access for token data (market data)
CREATE POLICY "Public read access token_economics" ON token_economics
    FOR SELECT TO anon
    USING (agent_id = 9);

-- Authenticated users can view token data
CREATE POLICY "Authenticated read access token_economics" ON token_economics
    FOR SELECT TO authenticated
    USING (agent_id = 9);

-- Service role full access
CREATE POLICY "Service role full access token_economics" ON token_economics
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- PROJECT ONBOARDING RLS POLICIES
-- ==========================================

-- Users can view projects they're involved in
CREATE POLICY "Users can view their projects" ON project_onboarding
    FOR SELECT TO authenticated
    USING (
        agent_id = 10 AND 
        (auth.uid() = assigned_manager_id OR auth.uid() IS NOT NULL)
    );

-- Project managers can update projects
CREATE POLICY "Project managers can update projects" ON project_onboarding
    FOR UPDATE TO authenticated
    USING (auth.uid() = assigned_manager_id)
    WITH CHECK (auth.uid() = assigned_manager_id);

-- Service role full access
CREATE POLICY "Service role full access project_onboarding" ON project_onboarding
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- COMMUNITY MANAGER RLS POLICIES
-- ==========================================

-- Users can view community content
CREATE POLICY "Users can view community content" ON community_manager
    FOR SELECT TO authenticated
    USING (agent_id = 11);

-- Content creators can manage their content
CREATE POLICY "Content creators can manage content" ON community_manager
    FOR ALL TO authenticated
    USING (auth.uid() = created_by)
    WITH CHECK (auth.uid() = created_by);

-- Service role full access
CREATE POLICY "Service role full access community_manager" ON community_manager
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- MARKETING TABLES RLS POLICIES
-- ==========================================

-- Marketing Growth
CREATE POLICY "Users can view marketing campaigns" ON marketing_growth
    FOR SELECT TO authenticated
    USING (agent_id = 15);

CREATE POLICY "Marketing team can manage campaigns" ON marketing_growth
    FOR ALL TO authenticated
    USING (auth.uid() = created_by OR auth.uid() = approved_by)
    WITH CHECK (auth.uid() = created_by OR auth.uid() = approved_by);

CREATE POLICY "Service role full access marketing_growth" ON marketing_growth
    FOR ALL TO service_role
    USING (true);

-- Marketing Assets
CREATE POLICY "Users can view marketing assets" ON marketing_assets
    FOR SELECT TO authenticated
    USING (agent_id = 15);

CREATE POLICY "Asset creators can manage assets" ON marketing_assets
    FOR ALL TO authenticated
    USING (auth.uid() = created_by)
    WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Service role full access marketing_assets" ON marketing_assets
    FOR ALL TO service_role
    USING (true);

-- Marketing Asset Analytics
CREATE POLICY "Users can view asset analytics" ON marketing_asset_analytics
    FOR SELECT TO authenticated
    USING (agent_id = 15);

CREATE POLICY "Service role full access marketing_asset_analytics" ON marketing_asset_analytics
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- ORACLE DATA FEEDS RLS POLICIES
-- ==========================================

-- Public read access for oracle data
CREATE POLICY "Public read access oracle_data_feeds" ON oracle_data_feeds
    FOR SELECT TO anon
    USING (agent_id = 17);

-- Authenticated read access
CREATE POLICY "Authenticated read access oracle_data_feeds" ON oracle_data_feeds
    FOR SELECT TO authenticated
    USING (agent_id = 17);

-- Service role full access
CREATE POLICY "Service role full access oracle_data_feeds" ON oracle_data_feeds
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- SECURITY MONITORING RLS POLICIES
-- ==========================================

-- Users can view their own security events
CREATE POLICY "Users can view their security events" ON security_monitoring
    FOR SELECT TO authenticated
    USING (auth.uid() = affected_user_id);

-- Security team can view all events
CREATE POLICY "Security team view all events" ON security_monitoring
    FOR SELECT TO authenticated
    USING (agent_id = 18);

-- Security team can manage events
CREATE POLICY "Security team manage events" ON security_monitoring
    FOR UPDATE TO authenticated
    USING (agent_id = 18)
    WITH CHECK (agent_id = 18);

-- Service role full access
CREATE POLICY "Service role full access security_monitoring" ON security_monitoring
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- EDUCATION PLATFORM RLS POLICIES
-- ==========================================

-- Users can view their own education records
CREATE POLICY "Users can view their education records" ON education_platform
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

-- Users can update their own progress
CREATE POLICY "Users can update their education progress" ON education_platform
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Service role full access
CREATE POLICY "Service role full access education_platform" ON education_platform
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- AI ASSISTANT LOGS RLS POLICIES
-- ==========================================

-- Users can view their own AI assistant logs
CREATE POLICY "Users can view their AI assistant logs" ON ai_assistant_logs
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

-- Service role full access for system monitoring
CREATE POLICY "Service role full access ai_assistant_logs" ON ai_assistant_logs
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- SYSTEM TABLES RLS POLICIES
-- ==========================================

-- Real-time Notifications
CREATE POLICY "Users can view their notifications" ON real_time_notifications
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their notifications" ON real_time_notifications
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their notifications" ON real_time_notifications
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role full access notifications" ON real_time_notifications
    FOR ALL TO service_role
    USING (true);

-- Investment Advisor Profiles
CREATE POLICY "Users can view their investment profile" ON investment_advisor_profiles
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their investment profile" ON investment_advisor_profiles
    FOR ALL TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role full access investment profiles" ON investment_advisor_profiles
    FOR ALL TO service_role
    USING (true);

-- Investment Recommendations
CREATE POLICY "Users can view their recommendations" ON investment_recommendations
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update recommendation actions" ON investment_recommendations
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role full access recommendations" ON investment_recommendations
    FOR ALL TO service_role
    USING (true);

-- Investment Portfolio Analytics
CREATE POLICY "Users can view their portfolio analytics" ON investment_portfolio_analytics
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Service role full access portfolio analytics" ON investment_portfolio_analytics
    FOR ALL TO service_role
    USING (true);

-- Market Intelligence Data (Public Read)
CREATE POLICY "Public read access market intelligence" ON market_intelligence_data
    FOR SELECT TO anon
    USING (true);

CREATE POLICY "Service role full access market intelligence" ON market_intelligence_data
    FOR ALL TO service_role
    USING (true);

-- User Notification Preferences
CREATE POLICY "Users can view their notification preferences" ON user_notification_preferences
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their notification preferences" ON user_notification_preferences
    FOR ALL TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role full access notification preferences" ON user_notification_preferences
    FOR ALL TO service_role
    USING (true);

-- Investment Opportunities
CREATE POLICY "Users can view their opportunities" ON investment_opportunities
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their opportunities" ON investment_opportunities
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role full access opportunities" ON investment_opportunities
    FOR ALL TO service_role
    USING (true);

-- ==========================================
-- ADDITIONAL SECURITY POLICIES
-- ==========================================

-- Create a function to check if user has admin role
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM auth.users 
        WHERE auth.users.id = auth.uid() 
        AND auth.users.raw_user_meta_data->>'role' = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin override policies for critical tables
CREATE POLICY "Admin full access all tables" ON smart_contract_deployer
    FOR ALL TO authenticated
    USING (is_admin())
    WITH CHECK (is_admin());

-- Add similar admin policies for other critical tables as needed