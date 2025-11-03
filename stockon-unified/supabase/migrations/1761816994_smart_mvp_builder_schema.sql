-- Migration: smart_mvp_builder_schema
-- Created at: 1761816994

-- ============================================================================
-- Smart MVP Builder Schema
-- Improvement #13: Template-based agent creation and deployment system
-- ============================================================================

-- Agent Templates Library
-- Stores pre-built agent templates by category
CREATE TABLE IF NOT EXISTS agent_templates (
    template_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    configuration_schema JSONB NOT NULL,
    default_config JSONB NOT NULL,
    popularity_score INTEGER DEFAULT 0,
    total_deployments INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    creator_id UUID,
    is_verified BOOLEAN DEFAULT FALSE,
    preview_image_url TEXT,
    tags TEXT[],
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
    configuration JSONB NOT NULL,
    deployment_status VARCHAR(50) DEFAULT 'draft',
    deployment_url TEXT,
    deployment_error TEXT,
    revenue_share_config JSONB,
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
    recipient_id UUID NOT NULL,
    recipient_type VARCHAR(50) NOT NULL,
    share_percentage DECIMAL(5,2) NOT NULL,
    total_earned DECIMAL(12,2) DEFAULT 0.00,
    last_payout_date TIMESTAMPTZ,
    last_payout_amount DECIMAL(12,2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'active',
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
    rating INTEGER NOT NULL,
    review TEXT,
    helpful_count INTEGER DEFAULT 0,
    deployment_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_rating CHECK (rating >= 1 AND rating <= 5),
    UNIQUE(template_id, user_id)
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
    deployment_step VARCHAR(100),
    status VARCHAR(50),
    message TEXT,
    error_details JSONB,
    duration_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Performance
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
CREATE INDEX IF NOT EXISTS idx_mvp_deployment_logs_project ON mvp_deployment_logs(project_id);;