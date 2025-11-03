-- ============================================================================
-- Smart MVP Builder Schema
-- Improvement #13: Template-based agent creation and deployment system
-- ============================================================================

-- Agent Templates Library
-- Stores pre-built agent templates by category
CREATE TABLE IF NOT EXISTS agent_templates (
    template_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL, -- e.g., 'E-commerce', 'SaaS', 'Content', 'Analytics'
    description TEXT,
    configuration_schema JSONB NOT NULL, -- JSON Schema defining customizable fields
    default_config JSONB NOT NULL, -- Default configuration values
    popularity_score INTEGER DEFAULT 0,
    total_deployments INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    creator_id UUID, -- User who created this template
    is_verified BOOLEAN DEFAULT FALSE, -- Official templates
    preview_image_url TEXT,
    tags TEXT[], -- Searchable tags
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MVP Projects
-- Tracks deployed agents created from templates
CREATE TABLE IF NOT EXISTS mvp_projects (
    project_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL,
    template_id UUID REFERENCES agent_templates(template_id) ON DELETE SET NULL,
    project_name VARCHAR(255) NOT NULL,
    configuration JSONB NOT NULL, -- User's custom configuration
    deployment_status VARCHAR(50) DEFAULT 'draft', -- draft, deploying, deployed, failed
    deployment_url TEXT,
    deployment_error TEXT,
    revenue_share_config JSONB, -- Revenue split configuration
    total_revenue DECIMAL(12,2) DEFAULT 0.00,
    monthly_revenue DECIMAL(12,2) DEFAULT 0.00,
    active_users INTEGER DEFAULT 0,
    deployment_date TIMESTAMPTZ,
    last_revenue_update TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Revenue Shares
-- Tracks revenue sharing agreements
CREATE TABLE IF NOT EXISTS revenue_shares (
    share_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES mvp_projects(project_id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL, -- Who receives this share
    recipient_type VARCHAR(50) NOT NULL, -- 'creator', 'template_author', 'platform', 'referrer'
    share_percentage DECIMAL(5,2) NOT NULL, -- 0.00 to 100.00
    total_earned DECIMAL(12,2) DEFAULT 0.00,
    last_payout_date TIMESTAMPTZ,
    last_payout_amount DECIMAL(12,2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'active', -- active, paused, completed
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_percentage CHECK (share_percentage >= 0 AND share_percentage <= 100)
);

-- Template Ratings and Reviews
-- User feedback on templates
CREATE TABLE IF NOT EXISTS template_ratings (
    rating_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID REFERENCES agent_templates(template_id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    rating INTEGER NOT NULL, -- 1-5 stars
    review TEXT,
    helpful_count INTEGER DEFAULT 0,
    deployment_verified BOOLEAN DEFAULT FALSE, -- Did they actually deploy?
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_rating CHECK (rating >= 1 AND rating <= 5),
    UNIQUE(template_id, user_id) -- One review per user per template
);

-- Template Configuration History
-- Track changes to MVP configurations during development
CREATE TABLE IF NOT EXISTS mvp_configuration_history (
    history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES mvp_projects(project_id) ON DELETE CASCADE,
    configuration JSONB NOT NULL,
    changed_by UUID NOT NULL,
    change_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Deployment Logs
-- Track deployment attempts and issues
CREATE TABLE IF NOT EXISTS mvp_deployment_logs (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES mvp_projects(project_id) ON DELETE CASCADE,
    deployment_step VARCHAR(100), -- 'validation', 'generation', 'deployment', 'testing'
    status VARCHAR(50), -- 'started', 'completed', 'failed'
    message TEXT,
    error_details JSONB,
    duration_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_agent_templates_category ON agent_templates(category);
CREATE INDEX IF NOT EXISTS idx_agent_templates_popularity ON agent_templates(popularity_score DESC);
CREATE INDEX IF NOT EXISTS idx_agent_templates_rating ON agent_templates(average_rating DESC);
CREATE INDEX IF NOT EXISTS idx_agent_templates_tags ON agent_templates USING GIN(tags);

CREATE INDEX IF NOT EXISTS idx_mvp_projects_creator ON mvp_projects(creator_id);
CREATE INDEX IF NOT EXISTS idx_mvp_projects_template ON mvp_projects(template_id);
CREATE INDEX IF NOT EXISTS idx_mvp_projects_status ON mvp_projects(deployment_status);
CREATE INDEX IF NOT EXISTS idx_mvp_projects_revenue ON mvp_projects(total_revenue DESC);

CREATE INDEX IF NOT EXISTS idx_revenue_shares_project ON revenue_shares(project_id);
CREATE INDEX IF NOT EXISTS idx_revenue_shares_recipient ON revenue_shares(recipient_id);

CREATE INDEX IF NOT EXISTS idx_template_ratings_template ON template_ratings(template_id);
CREATE INDEX IF NOT EXISTS idx_template_ratings_rating ON template_ratings(rating DESC);

CREATE INDEX IF NOT EXISTS idx_mvp_config_history_project ON mvp_configuration_history(project_id);
CREATE INDEX IF NOT EXISTS idx_mvp_deployment_logs_project ON mvp_deployment_logs(project_id);

-- ============================================================================
-- Seed Data: Sample Templates
-- ============================================================================

INSERT INTO agent_templates (name, category, description, configuration_schema, default_config, is_verified, tags) VALUES
(
    'E-commerce Product Advisor',
    'E-commerce',
    'AI shopping assistant that helps customers find the perfect products',
    '{
        "type": "object",
        "properties": {
            "store_name": {"type": "string", "title": "Store Name"},
            "product_categories": {"type": "array", "items": {"type": "string"}, "title": "Product Categories"},
            "tone": {"type": "string", "enum": ["professional", "friendly", "expert"], "title": "Communication Tone"},
            "recommendation_style": {"type": "string", "enum": ["conservative", "moderate", "aggressive"], "title": "Recommendation Style"}
        }
    }',
    '{
        "store_name": "My Shop",
        "product_categories": ["Electronics", "Fashion"],
        "tone": "friendly",
        "recommendation_style": "moderate"
    }',
    TRUE,
    ARRAY['e-commerce', 'shopping', 'recommendations', 'retail']
),
(
    'Content Writing Assistant',
    'Content',
    'AI writer that creates blog posts, articles, and marketing copy',
    '{
        "type": "object",
        "properties": {
            "writing_style": {"type": "string", "enum": ["formal", "casual", "technical", "creative"], "title": "Writing Style"},
            "target_audience": {"type": "string", "title": "Target Audience"},
            "content_types": {"type": "array", "items": {"type": "string"}, "title": "Content Types"},
            "seo_focus": {"type": "boolean", "title": "SEO Optimization"}
        }
    }',
    '{
        "writing_style": "casual",
        "target_audience": "General readers",
        "content_types": ["Blog Posts", "Social Media"],
        "seo_focus": true
    }',
    TRUE,
    ARRAY['content', 'writing', 'marketing', 'seo', 'blog']
),
(
    'SaaS Customer Support Bot',
    'SaaS',
    'Intelligent support agent that handles customer inquiries 24/7',
    '{
        "type": "object",
        "properties": {
            "company_name": {"type": "string", "title": "Company Name"},
            "product_description": {"type": "string", "title": "Product Description"},
            "support_hours": {"type": "string", "title": "Support Hours"},
            "escalation_rules": {"type": "object", "title": "Escalation Rules"},
            "knowledge_base_url": {"type": "string", "title": "Knowledge Base URL"}
        }
    }',
    '{
        "company_name": "My SaaS",
        "product_description": "Cloud-based software",
        "support_hours": "24/7",
        "escalation_rules": {"complex_issues": true, "billing_issues": true},
        "knowledge_base_url": ""
    }',
    TRUE,
    ARRAY['saas', 'support', 'customer-service', 'chatbot']
),
(
    'Data Analytics Dashboard',
    'Analytics',
    'AI-powered analytics agent that generates insights from your data',
    '{
        "type": "object",
        "properties": {
            "data_sources": {"type": "array", "items": {"type": "string"}, "title": "Data Sources"},
            "metrics": {"type": "array", "items": {"type": "string"}, "title": "Key Metrics"},
            "report_frequency": {"type": "string", "enum": ["daily", "weekly", "monthly"], "title": "Report Frequency"},
            "alert_thresholds": {"type": "object", "title": "Alert Thresholds"}
        }
    }',
    '{
        "data_sources": ["Google Analytics", "CRM"],
        "metrics": ["Revenue", "Users", "Conversion Rate"],
        "report_frequency": "weekly",
        "alert_thresholds": {"revenue_drop": 10, "user_drop": 15}
    }',
    TRUE,
    ARRAY['analytics', 'data', 'insights', 'reporting', 'dashboard']
),
(
    'Lead Generation Bot',
    'Marketing',
    'AI agent that qualifies leads and schedules meetings automatically',
    '{
        "type": "object",
        "properties": {
            "business_type": {"type": "string", "title": "Business Type"},
            "qualification_criteria": {"type": "object", "title": "Lead Qualification Criteria"},
            "calendar_integration": {"type": "string", "enum": ["google", "outlook", "calendly"], "title": "Calendar Integration"},
            "follow_up_strategy": {"type": "string", "enum": ["aggressive", "moderate", "gentle"], "title": "Follow-up Strategy"}
        }
    }',
    '{
        "business_type": "B2B SaaS",
        "qualification_criteria": {"budget": ">$1000", "decision_maker": true},
        "calendar_integration": "google",
        "follow_up_strategy": "moderate"
    }',
    TRUE,
    ARRAY['marketing', 'lead-generation', 'sales', 'automation']
);

-- Update popularity scores for seed templates
UPDATE agent_templates SET 
    popularity_score = floor(random() * 100 + 50)::int,
    total_deployments = floor(random() * 50 + 10)::int,
    average_rating = (random() * 1.5 + 3.5)::decimal(3,2)
WHERE is_verified = TRUE;

-- ============================================================================
-- Functions and Triggers
-- ============================================================================

-- Update template average rating when new ratings are added
CREATE OR REPLACE FUNCTION update_template_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE agent_templates
    SET average_rating = (
        SELECT AVG(rating)::decimal(3,2)
        FROM template_ratings
        WHERE template_id = NEW.template_id
    ),
    updated_at = NOW()
    WHERE template_id = NEW.template_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_template_rating
AFTER INSERT OR UPDATE ON template_ratings
FOR EACH ROW
EXECUTE FUNCTION update_template_rating();

-- Update template popularity when new project is deployed
CREATE OR REPLACE FUNCTION update_template_popularity()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.deployment_status = 'deployed' AND (OLD.deployment_status IS NULL OR OLD.deployment_status != 'deployed') THEN
        UPDATE agent_templates
        SET 
            total_deployments = total_deployments + 1,
            popularity_score = popularity_score + 10,
            updated_at = NOW()
        WHERE template_id = NEW.template_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_template_popularity
AFTER INSERT OR UPDATE ON mvp_projects
FOR EACH ROW
WHEN (NEW.template_id IS NOT NULL)
EXECUTE FUNCTION update_template_popularity();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_agent_templates_updated_at
BEFORE UPDATE ON agent_templates
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_mvp_projects_updated_at
BEFORE UPDATE ON mvp_projects
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_revenue_shares_updated_at
BEFORE UPDATE ON revenue_shares
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

ALTER TABLE agent_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE mvp_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE mvp_configuration_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE mvp_deployment_logs ENABLE ROW LEVEL SECURITY;

-- Templates are readable by everyone
CREATE POLICY "Templates are viewable by everyone" ON agent_templates
    FOR SELECT USING (true);

-- Only verified users can create templates
CREATE POLICY "Authenticated users can create templates" ON agent_templates
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Users can update their own templates
CREATE POLICY "Users can update own templates" ON agent_templates
    FOR UPDATE USING (auth.uid() = creator_id);

-- Users can view their own projects
CREATE POLICY "Users can view own projects" ON mvp_projects
    FOR SELECT USING (auth.uid() = creator_id);

-- Users can create projects
CREATE POLICY "Authenticated users can create projects" ON mvp_projects
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Users can update their own projects
CREATE POLICY "Users can update own projects" ON mvp_projects
    FOR UPDATE USING (auth.uid() = creator_id);

-- Users can view revenue shares for their projects
CREATE POLICY "Users can view project revenue shares" ON revenue_shares
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM mvp_projects
            WHERE mvp_projects.project_id = revenue_shares.project_id
            AND mvp_projects.creator_id = auth.uid()
        )
        OR recipient_id = auth.uid()
    );

-- Users can rate templates they've used
CREATE POLICY "Users can rate templates" ON template_ratings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own ratings
CREATE POLICY "Users can update own ratings" ON template_ratings
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can view all ratings
CREATE POLICY "Ratings are viewable by everyone" ON template_ratings
    FOR SELECT USING (true);

-- Users can view config history for their projects
CREATE POLICY "Users can view own project history" ON mvp_configuration_history
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM mvp_projects
            WHERE mvp_projects.project_id = mvp_configuration_history.project_id
            AND mvp_projects.creator_id = auth.uid()
        )
    );

-- Users can view deployment logs for their projects
CREATE POLICY "Users can view own deployment logs" ON mvp_deployment_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM mvp_projects
            WHERE mvp_projects.project_id = mvp_deployment_logs.project_id
            AND mvp_projects.creator_id = auth.uid()
        )
    );

-- ============================================================================
-- Views for Common Queries
-- ============================================================================

-- Popular templates view
CREATE OR REPLACE VIEW popular_templates AS
SELECT 
    t.*,
    COUNT(DISTINCT p.project_id) as active_projects,
    COUNT(DISTINCT r.rating_id) as review_count
FROM agent_templates t
LEFT JOIN mvp_projects p ON t.template_id = p.template_id AND p.deployment_status = 'deployed'
LEFT JOIN template_ratings r ON t.template_id = r.template_id
GROUP BY t.template_id
ORDER BY t.popularity_score DESC, t.average_rating DESC;

-- Project revenue summary view
CREATE OR REPLACE VIEW project_revenue_summary AS
SELECT 
    p.project_id,
    p.project_name,
    p.creator_id,
    p.total_revenue,
    p.monthly_revenue,
    COALESCE(SUM(rs.total_earned), 0) as total_distributed,
    p.total_revenue - COALESCE(SUM(rs.total_earned), 0) as pending_distribution
FROM mvp_projects p
LEFT JOIN revenue_shares rs ON p.project_id = rs.project_id
GROUP BY p.project_id, p.project_name, p.creator_id, p.total_revenue, p.monthly_revenue;

-- ============================================================================
-- Comments
-- ============================================================================

COMMENT ON TABLE agent_templates IS 'Pre-built agent templates with configuration schemas';
COMMENT ON TABLE mvp_projects IS 'User-created projects based on templates';
COMMENT ON TABLE revenue_shares IS 'Revenue sharing agreements for deployed projects';
COMMENT ON TABLE template_ratings IS 'User ratings and reviews for templates';
COMMENT ON TABLE mvp_configuration_history IS 'Audit trail of configuration changes';
COMMENT ON TABLE mvp_deployment_logs IS 'Deployment process logs and errors';
