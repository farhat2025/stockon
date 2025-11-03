-- ============================================
-- IMPROVEMENT #17: PREDICTIVE MARKET INTELLIGENCE SCANNER
-- ============================================
-- AI-powered market trend analysis and opportunity prediction system
-- Created: 2025-10-30

-- 1. MARKET SIGNALS TABLE
-- Tracks raw data from various sources (news, social media, search trends)
CREATE TABLE IF NOT EXISTS market_signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    signal_type TEXT NOT NULL CHECK (signal_type IN ('news', 'social', 'search', 'economic', 'competitor')),
    source TEXT NOT NULL, -- e.g., 'twitter', 'google-trends', 'news-api'
    content TEXT NOT NULL,
    keywords TEXT[], -- Array of keywords extracted
    sentiment_score DECIMAL(3,2) CHECK (sentiment_score BETWEEN -1 AND 1), -- -1 (negative) to 1 (positive)
    relevance_score DECIMAL(3,2) CHECK (relevance_score BETWEEN 0 AND 1), -- 0 to 1
    url TEXT,
    metadata JSONB DEFAULT '{}'::jsonb, -- Additional data (author, shares, engagement, etc.)
    collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. MARKET TRENDS TABLE
-- Aggregated trends identified from market signals
CREATE TABLE IF NOT EXISTS market_trends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trend_name TEXT NOT NULL,
    category TEXT NOT NULL, -- e.g., 'ai', 'automation', 'data-analysis', 'healthcare'
    description TEXT NOT NULL,
    trend_strength DECIMAL(3,2) NOT NULL CHECK (trend_strength BETWEEN 0 AND 1), -- 0 (weak) to 1 (strong)
    growth_rate DECIMAL(5,2), -- Percentage growth rate
    market_size_estimate BIGINT, -- Estimated market size in USD
    time_horizon TEXT CHECK (time_horizon IN ('short', 'medium', 'long')), -- Short: 1-3mo, Medium: 3-12mo, Long: 1yr+
    status TEXT DEFAULT 'active' CHECK (status IN ('emerging', 'active', 'declining', 'archived')),
    supporting_signals UUID[] DEFAULT '{}', -- Array of signal IDs
    confidence_score DECIMAL(3,2) CHECK (confidence_score BETWEEN 0 AND 1),
    keywords TEXT[],
    identified_at TIMESTAMPTZ DEFAULT NOW(),
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. OPPORTUNITY PREDICTIONS TABLE
-- AI-generated predictions for new agent opportunities
CREATE TABLE IF NOT EXISTS opportunity_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    related_trends UUID[], -- Array of trend IDs
    target_market TEXT NOT NULL,
    estimated_demand DECIMAL(3,2) CHECK (estimated_demand BETWEEN 0 AND 1), -- 0 to 1
    competition_level TEXT CHECK (competition_level IN ('low', 'medium', 'high')),
    revenue_potential BIGINT, -- Estimated monthly revenue in USD
    confidence_score DECIMAL(3,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 1),
    timing_score DECIMAL(3,2) CHECK (timing_score BETWEEN 0 AND 1), -- Optimal launch timing
    risk_factors TEXT[], -- Array of identified risks
    success_factors TEXT[], -- Array of success criteria
    recommended_features JSONB DEFAULT '[]'::jsonb,
    market_entry_strategy TEXT,
    predicted_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'validated', 'in_development', 'launched', 'rejected')),
    validation_score DECIMAL(3,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. COMPETITIVE LANDSCAPE TABLE
-- Competitor monitoring and analysis
CREATE TABLE IF NOT EXISTS competitive_landscape (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competitor_name TEXT NOT NULL,
    category TEXT NOT NULL,
    product_description TEXT,
    pricing_model TEXT,
    estimated_revenue BIGINT,
    market_share DECIMAL(5,2), -- Percentage
    strengths TEXT[],
    weaknesses TEXT[],
    key_features JSONB DEFAULT '[]'::jsonb,
    sentiment_score DECIMAL(3,2) CHECK (sentiment_score BETWEEN -1 AND 1),
    threat_level TEXT CHECK (threat_level IN ('low', 'medium', 'high', 'critical')),
    opportunity_gaps TEXT[], -- Gaps we can exploit
    data_sources TEXT[], -- Where we got the data
    last_analyzed TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- 5. INTELLIGENCE REPORTS TABLE
-- Generated market intelligence reports
CREATE TABLE IF NOT EXISTS intelligence_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_type TEXT NOT NULL CHECK (report_type IN ('daily', 'weekly', 'opportunity', 'competitive', 'trend_analysis')),
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    key_insights TEXT[],
    trends_analyzed UUID[], -- Array of trend IDs
    opportunities_identified UUID[], -- Array of opportunity IDs
    recommendations TEXT[],
    confidence_level TEXT CHECK (confidence_level IN ('low', 'medium', 'high')),
    action_items JSONB DEFAULT '[]'::jsonb,
    report_data JSONB NOT NULL, -- Full report data (charts, tables, etc.)
    generated_by TEXT DEFAULT 'ai_system',
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    period_start TIMESTAMPTZ,
    period_end TIMESTAMPTZ,
    viewed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Market Signals indexes
CREATE INDEX IF NOT EXISTS idx_market_signals_type ON market_signals(signal_type);
CREATE INDEX IF NOT EXISTS idx_market_signals_collected ON market_signals(collected_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_signals_keywords ON market_signals USING GIN(keywords);
CREATE INDEX IF NOT EXISTS idx_market_signals_sentiment ON market_signals(sentiment_score);

-- Market Trends indexes
CREATE INDEX IF NOT EXISTS idx_market_trends_category ON market_trends(category);
CREATE INDEX IF NOT EXISTS idx_market_trends_status ON market_trends(status);
CREATE INDEX IF NOT EXISTS idx_market_trends_strength ON market_trends(trend_strength DESC);
CREATE INDEX IF NOT EXISTS idx_market_trends_updated ON market_trends(last_updated DESC);
CREATE INDEX IF NOT EXISTS idx_market_trends_keywords ON market_trends USING GIN(keywords);

-- Opportunity Predictions indexes
CREATE INDEX IF NOT EXISTS idx_opportunity_category ON opportunity_predictions(category);
CREATE INDEX IF NOT EXISTS idx_opportunity_confidence ON opportunity_predictions(confidence_score DESC);
CREATE INDEX IF NOT EXISTS idx_opportunity_status ON opportunity_predictions(status);
CREATE INDEX IF NOT EXISTS idx_opportunity_predicted ON opportunity_predictions(predicted_at DESC);

-- Competitive Landscape indexes
CREATE INDEX IF NOT EXISTS idx_competitive_category ON competitive_landscape(category);
CREATE INDEX IF NOT EXISTS idx_competitive_threat ON competitive_landscape(threat_level);
CREATE INDEX IF NOT EXISTS idx_competitive_analyzed ON competitive_landscape(last_analyzed DESC);

-- Intelligence Reports indexes
CREATE INDEX IF NOT EXISTS idx_reports_type ON intelligence_reports(report_type);
CREATE INDEX IF NOT EXISTS idx_reports_generated ON intelligence_reports(generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_viewed ON intelligence_reports(viewed);

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Insert sample market signals
INSERT INTO market_signals (signal_type, source, content, keywords, sentiment_score, relevance_score, url, metadata) VALUES
('news', 'TechCrunch', 'AI agents revolutionize customer service with 80% cost reduction', ARRAY['ai', 'agents', 'customer-service', 'automation'], 0.85, 0.92, 'https://techcrunch.com/ai-agents', '{"author": "Sarah Tech", "shares": 1200}'::jsonb),
('social', 'Twitter', 'Everyone talking about AI copilots for code review. Game changer! 🚀', ARRAY['ai', 'copilot', 'code-review', 'development'], 0.90, 0.88, 'https://twitter.com/dev/status', '{"engagement": 5400, "retweets": 890}'::jsonb),
('search', 'Google Trends', 'Search volume for "AI data analysis tools" increased 340% this month', ARRAY['ai', 'data-analysis', 'tools', 'analytics'], 0.75, 0.95, 'https://trends.google.com', '{"search_volume": 125000, "growth_rate": 340}'::jsonb),
('competitor', 'ProductHunt', 'New AI email assistant launched, 10K users in first week', ARRAY['ai', 'email', 'assistant', 'productivity'], 0.70, 0.80, 'https://producthunt.com/posts', '{"upvotes": 2300, "comments": 450}'::jsonb),
('economic', 'McKinsey Report', 'AI automation market expected to reach $500B by 2027', ARRAY['ai', 'automation', 'market', 'growth'], 0.80, 0.90, 'https://mckinsey.com/reports', '{"report_type": "market_analysis", "year": 2025}'::jsonb);

-- Insert sample market trends
INSERT INTO market_trends (trend_name, category, description, trend_strength, growth_rate, market_size_estimate, time_horizon, status, confidence_score, keywords) VALUES
('AI-Powered Customer Support', 'customer-service', 'Businesses adopting AI agents for 24/7 customer support with human-level quality', 0.92, 145.50, 15000000000, 'medium', 'active', 0.88, ARRAY['ai', 'customer-service', 'chatbot', 'support']),
('Code Review Automation', 'development', 'AI copilots analyzing code quality, security, and best practices automatically', 0.85, 210.30, 8000000000, 'short', 'emerging', 0.82, ARRAY['ai', 'code-review', 'development', 'automation']),
('Predictive Data Analytics', 'analytics', 'AI tools forecasting business metrics and identifying opportunities in real-time', 0.78, 167.80, 25000000000, 'medium', 'active', 0.75, ARRAY['ai', 'analytics', 'prediction', 'data']),
('AI Email Management', 'productivity', 'Intelligent email sorting, response generation, and scheduling automation', 0.70, 89.20, 5000000000, 'short', 'emerging', 0.68, ARRAY['ai', 'email', 'productivity', 'automation']),
('Healthcare Diagnostic AI', 'healthcare', 'AI systems assisting medical diagnosis with 95%+ accuracy rates', 0.88, 198.50, 50000000000, 'long', 'active', 0.85, ARRAY['ai', 'healthcare', 'diagnosis', 'medical']);

-- Insert sample opportunity predictions
INSERT INTO opportunity_predictions (opportunity_name, description, category, target_market, estimated_demand, competition_level, revenue_potential, confidence_score, timing_score, risk_factors, success_factors, recommended_features, market_entry_strategy) VALUES
('AI Support Agent Builder', 'Platform for businesses to create custom AI support agents without coding', 'customer-service', 'SMBs and enterprises needing customer support automation', 0.89, 'medium', 150000, 0.84, 0.91, ARRAY['Competing with established players', 'Technical complexity'], ARRAY['Easy setup', 'Multi-language support', 'Integration ecosystem'], '["no-code interface", "pre-built templates", "analytics dashboard", "multi-channel support"]'::jsonb, 'Launch MVP with 3 enterprise pilot customers, focus on niche industries first'),
('Intelligent Code Reviewer', 'AI agent that reviews pull requests and suggests improvements automatically', 'development', 'Development teams and tech companies', 0.82, 'high', 95000, 0.78, 0.86, ARRAY['Requires deep technical accuracy', 'Developer trust'], ARRAY['GitHub/GitLab integration', 'Learning from feedback', 'Fast response time'], '["multi-language support", "security scanning", "performance optimization tips", "custom rule engine"]'::jsonb, 'Partner with popular open-source projects, offer free tier for public repos'),
('Predictive Sales Analyzer', 'AI tool predicting sales trends and recommending actions based on historical data', 'analytics', 'Sales teams in B2B companies', 0.75, 'medium', 120000, 0.72, 0.79, ARRAY['Data quality dependency', 'Integration complexity'], ARRAY['CRM integration', 'Accurate predictions', 'Clear actionable insights'], '["real-time dashboards", "automated alerts", "what-if scenarios", "deal scoring"]'::jsonb, 'Focus on specific verticals (SaaS, eCommerce) with proven ROI case studies'),
('Smart Email Triage Agent', 'AI assistant that prioritizes emails and drafts responses based on importance and context', 'productivity', 'Executives and knowledge workers handling high email volume', 0.68, 'low', 75000, 0.65, 0.73, ARRAY['Privacy concerns', 'Email provider restrictions'], ARRAY['Privacy-first approach', 'Accurate prioritization', 'Time savings'], '["priority scoring", "auto-categorization", "smart replies", "meeting scheduler"]'::jsonb, 'Start with Gmail plugin, emphasize privacy and security, target busy professionals');

-- Insert sample competitive landscape
INSERT INTO competitive_landscape (competitor_name, category, product_description, pricing_model, estimated_revenue, market_share, strengths, weaknesses, key_features, sentiment_score, threat_level, opportunity_gaps) VALUES
('Intercom', 'customer-service', 'Customer messaging platform with AI chatbot capabilities', 'Subscription ($74-$395/mo)', 200000000, 15.50, ARRAY['Established brand', 'Strong integrations', 'Large customer base'], ARRAY['Expensive for SMBs', 'Complex setup', 'Limited customization'], '["live chat", "chatbots", "help desk", "product tours"]'::jsonb, 0.72, 'high', ARRAY['Simpler pricing', 'Better customization', 'SMB-focused features']),
('GitHub Copilot', 'development', 'AI pair programmer for code suggestions and completion', 'Subscription ($10-19/mo)', 500000000, 35.20, ARRAY['Microsoft backing', 'IDE integration', 'Large training data'], ARRAY['Privacy concerns', 'Limited to code completion', 'No review features'], '["code completion", "multi-language", "context-aware"]'::jsonb, 0.65, 'critical', ARRAY['Code review focus', 'Team collaboration', 'Security scanning']),
('Tableau', 'analytics', 'Business intelligence and analytics platform with AI insights', 'Subscription ($70-700/mo)', 1500000000, 25.80, ARRAY['Powerful visualizations', 'Enterprise features', 'Salesforce integration'], ARRAY['Steep learning curve', 'Expensive', 'Slow implementation'], '["data visualization", "dashboards", "ai insights"]'::jsonb, 0.68, 'medium', ARRAY['Easier setup', 'Predictive focus', 'Better UX']);

-- Insert sample intelligence report
INSERT INTO intelligence_reports (report_type, title, summary, key_insights, recommendations, confidence_level, action_items, report_data, period_start, period_end) VALUES
('weekly', 'Weekly Market Intelligence Report - Week 44, 2025', 'Strong momentum in AI customer service and development tools markets. New opportunities emerging in code review automation.', 
ARRAY[
    'Customer support AI market growing 145% YoY - highest growth rate observed',
    'Code review automation space heating up with 210% search volume increase',
    'Low competition in email triage segment presents early-mover advantage',
    'Healthcare AI showing strong signals but requires longer development timeline'
],
ARRAY[
    'Prioritize AI Support Agent Builder - highest confidence score (0.84) and strong market timing (0.91)',
    'Consider fast-following Code Review space despite competition - high demand justifies entry',
    'Monitor healthcare AI for future opportunity - strong trend but longer horizon',
    'Launch pilot program for Predictive Sales Analyzer with 3 beta customers'
],
'high',
'[{"priority": "high", "action": "Validate AI Support Agent Builder with 5 potential customers", "deadline": "2025-11-15"}, {"priority": "medium", "action": "Build MVP for Code Reviewer targeting GitHub users", "deadline": "2025-12-01"}, {"priority": "low", "action": "Research healthcare AI regulatory requirements", "deadline": "2025-12-30"}]'::jsonb,
'{"trends_count": 5, "opportunities_count": 4, "signals_analyzed": 127, "confidence_distribution": {"high": 2, "medium": 5, "low": 3}}'::jsonb,
'2025-10-23 00:00:00+00',
'2025-10-30 00:00:00+00');

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to calculate trend strength based on signals
CREATE OR REPLACE FUNCTION calculate_trend_strength(trend_id UUID)
RETURNS DECIMAL AS $$
DECLARE
    avg_sentiment DECIMAL;
    avg_relevance DECIMAL;
    signal_count INTEGER;
    strength DECIMAL;
BEGIN
    SELECT 
        AVG(sentiment_score),
        AVG(relevance_score),
        COUNT(*)
    INTO avg_sentiment, avg_relevance, signal_count
    FROM market_signals
    WHERE keywords && (SELECT keywords FROM market_trends WHERE id = trend_id);
    
    -- Calculate strength: weighted average of sentiment, relevance, and signal volume
    strength := (avg_sentiment * 0.3 + avg_relevance * 0.5 + LEAST(signal_count / 100.0, 1.0) * 0.2);
    
    RETURN GREATEST(0, LEAST(1, strength));
END;
$$ LANGUAGE plpgsql;

-- Function to update trend status automatically
CREATE OR REPLACE FUNCTION update_trend_statuses()
RETURNS void AS $$
BEGIN
    UPDATE market_trends
    SET status = CASE
        WHEN trend_strength >= 0.7 AND last_updated >= NOW() - INTERVAL '7 days' THEN 'active'
        WHEN trend_strength >= 0.5 AND last_updated >= NOW() - INTERVAL '14 days' THEN 'emerging'
        WHEN trend_strength < 0.5 OR last_updated < NOW() - INTERVAL '30 days' THEN 'declining'
        ELSE status
    END,
    last_updated = NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE market_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunity_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitive_landscape ENABLE ROW LEVEL SECURITY;
ALTER TABLE intelligence_reports ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users (read access)
CREATE POLICY "Allow authenticated read on market_signals" ON market_signals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on market_trends" ON market_trends FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on opportunity_predictions" ON opportunity_predictions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on competitive_landscape" ON competitive_landscape FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read on intelligence_reports" ON intelligence_reports FOR SELECT TO authenticated USING (true);

-- Service role has full access (for edge functions)
CREATE POLICY "Service role full access on market_signals" ON market_signals FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access on market_trends" ON market_trends FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access on opportunity_predictions" ON opportunity_predictions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access on competitive_landscape" ON competitive_landscape FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access on intelligence_reports" ON intelligence_reports FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Anon users have read access to published reports only
CREATE POLICY "Allow anon read on published reports" ON intelligence_reports FOR SELECT TO anon USING (report_type IN ('daily', 'weekly'));

-- ============================================
-- SCHEMA COMPLETE
-- ============================================
-- Tables: 5 (market_signals, market_trends, opportunity_predictions, competitive_landscape, intelligence_reports)
-- Indexes: 18 (for performance optimization)
-- Sample Data: Seeded with realistic market intelligence data
-- Helper Functions: 2 (calculate_trend_strength, update_trend_statuses)
-- RLS Policies: Configured for secure access control
-- ============================================
