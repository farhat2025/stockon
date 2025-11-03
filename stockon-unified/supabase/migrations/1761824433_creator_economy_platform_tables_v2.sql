-- Migration: creator_economy_platform_tables_v2
-- Created at: 1761824433

-- Creator Economy Platform Tables (Improvement #18)

-- Studio Projects table
CREATE TABLE IF NOT EXISTS studio_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_name VARCHAR(255) NOT NULL,
    creator_id UUID NOT NULL,
    template_id UUID,
    node_configuration JSONB NOT NULL DEFAULT '{}'::JSONB,
    settings JSONB NOT NULL DEFAULT '{}'::JSONB,
    integrations JSONB,
    status VARCHAR(50) DEFAULT 'draft',
    completion_percentage INTEGER DEFAULT 0,
    version INTEGER DEFAULT 1,
    version_history JSONB DEFAULT '[]'::JSONB,
    deployed_url TEXT,
    deployment_id UUID,
    last_deployed_at TIMESTAMP,
    deployment_status VARCHAR(50),
    total_requests INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    average_response_time_ms INTEGER DEFAULT 0,
    uptime_percentage DECIMAL(5,2) DEFAULT 0,
    is_monetized BOOLEAN DEFAULT false,
    pricing_model VARCHAR(50),
    price_usd DECIMAL(10,2) DEFAULT 0,
    total_revenue_usd DECIMAL(10,2) DEFAULT 0,
    total_installations INTEGER DEFAULT 0,
    description TEXT,
    tags TEXT[],
    is_public BOOLEAN DEFAULT false,
    is_marketplace_listed BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_opened_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_studio_projects_creator ON studio_projects(creator_id);
CREATE INDEX IF NOT EXISTS idx_studio_projects_status ON studio_projects(status);

-- Collaboration Sessions table
CREATE TABLE IF NOT EXISTS collaboration_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
    session_name VARCHAR(255) NOT NULL,
    owner_id UUID NOT NULL,
    collaborators JSONB DEFAULT '[]'::JSONB,
    invited_users JSONB DEFAULT '[]'::JSONB,
    is_active BOOLEAN DEFAULT true,
    last_activity_at TIMESTAMP DEFAULT NOW(),
    current_editing_user_id UUID,
    locked_nodes JSONB DEFAULT '[]'::JSONB,
    change_log JSONB DEFAULT '[]'::JSONB,
    chat_history JSONB DEFAULT '[]'::JSONB,
    permission_level VARCHAR(50) DEFAULT 'view',
    allow_external_sharing BOOLEAN DEFAULT false,
    share_link TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_collaboration_sessions_project ON collaboration_sessions(project_id);
CREATE INDEX IF NOT EXISTS idx_collaboration_sessions_owner ON collaboration_sessions(owner_id);

-- Deployment Configs table
CREATE TABLE IF NOT EXISTS deployment_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
    config_name VARCHAR(255) NOT NULL,
    environment VARCHAR(50) DEFAULT 'production',
    deployment_type VARCHAR(50) NOT NULL,
    memory_mb INTEGER DEFAULT 256,
    timeout_seconds INTEGER DEFAULT 30,
    max_concurrent_requests INTEGER DEFAULT 100,
    auto_scaling BOOLEAN DEFAULT true,
    min_instances INTEGER DEFAULT 1,
    max_instances INTEGER DEFAULT 10,
    scale_up_threshold DECIMAL(5,2) DEFAULT 80.0,
    scale_down_threshold DECIMAL(5,2) DEFAULT 20.0,
    rate_limit_per_minute INTEGER DEFAULT 60,
    requires_authentication BOOLEAN DEFAULT true,
    allowed_origins TEXT[],
    custom_domain TEXT,
    enable_monitoring BOOLEAN DEFAULT true,
    alert_on_failure BOOLEAN DEFAULT true,
    alert_email TEXT,
    error_threshold_percentage DECIMAL(5,2) DEFAULT 5.0,
    environment_variables JSONB DEFAULT '{}'::JSONB,
    secrets JSONB DEFAULT '{}'::JSONB,
    deployment_history JSONB DEFAULT '[]'::JSONB,
    last_deployment_status VARCHAR(50),
    last_deployment_error TEXT,
    estimated_cost_per_month_usd DECIMAL(10,2) DEFAULT 0,
    actual_cost_current_month_usd DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_deployment_configs_project ON deployment_configs(project_id);

-- Creator Earnings table
CREATE TABLE IF NOT EXISTS creator_earnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL,
    project_id UUID REFERENCES studio_projects(id) ON DELETE SET NULL,
    transaction_type VARCHAR(50) NOT NULL,
    amount_usd DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    gross_amount_usd DECIMAL(10,2) NOT NULL,
    platform_fee_percentage DECIMAL(5,2) DEFAULT 30.0,
    platform_fee_usd DECIMAL(10,2) NOT NULL,
    creator_share_usd DECIMAL(10,2) NOT NULL,
    customer_id UUID,
    customer_email TEXT,
    payment_status VARCHAR(50) DEFAULT 'pending',
    payment_method VARCHAR(50),
    payment_id TEXT,
    payout_status VARCHAR(50) DEFAULT 'pending',
    payout_date TIMESTAMP,
    payout_id TEXT,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_creator_earnings_creator ON creator_earnings(creator_id);
CREATE INDEX IF NOT EXISTS idx_creator_earnings_project ON creator_earnings(project_id);

-- Creator Builder Templates (uses existing agent_templates but adds view)
CREATE OR REPLACE VIEW builder_template_library AS
SELECT 
    template_id as id,
    name as template_name,
    category,
    description,
    configuration_schema as node_configuration,
    default_config as default_settings,
    popularity_score as usage_count,
    average_rating,
    total_deployments,
    tags,
    preview_image_url,
    created_at,
    updated_at
FROM agent_templates
WHERE is_verified = true;

-- Dashboard view
CREATE OR REPLACE VIEW creator_dashboard_summary AS
SELECT 
    sp.creator_id,
    COUNT(DISTINCT sp.id) as total_projects,
    COUNT(DISTINCT CASE WHEN sp.status = 'deployed' THEN sp.id END) as deployed_projects,
    COALESCE(SUM(sp.total_installations), 0) as total_installations,
    COALESCE(SUM(sp.total_requests), 0) as total_requests,
    COALESCE(AVG(sp.uptime_percentage), 0) as avg_uptime,
    COALESCE(SUM(sp.total_revenue_usd), 0) as total_revenue,
    COUNT(DISTINCT ce.id) as total_transactions,
    COALESCE(SUM(ce.creator_share_usd), 0) as total_earnings,
    COALESCE(SUM(CASE WHEN ce.payout_status = 'paid' THEN ce.creator_share_usd ELSE 0 END), 0) as paid_earnings,
    COALESCE(SUM(CASE WHEN ce.payout_status = 'pending' THEN ce.creator_share_usd ELSE 0 END), 0) as pending_earnings
FROM studio_projects sp
LEFT JOIN creator_earnings ce ON sp.id = ce.project_id AND sp.creator_id = ce.creator_id
GROUP BY sp.creator_id;

-- Insert sample data
INSERT INTO studio_projects (project_name, creator_id, node_configuration, settings, status, completion_percentage, description, tags)
VALUES
    ('My Customer Support Bot', 'a1234567-89ab-cdef-0123-456789abcdef'::UUID, '{"nodes": [{"id": "1", "type": "trigger"}], "edges": []}', '{"tone": "friendly"}', 'draft', 35, 'AI chatbot for customer support', ARRAY['chatbot', 'support']),
    ('Data Analysis Agent', 'a1234567-89ab-cdef-0123-456789abcdef'::UUID, '{"nodes": [{"id": "1", "type": "input"}], "edges": []}', '{"format": "csv"}', 'testing', 65, 'Automated data analyzer', ARRAY['data', 'analysis']),
    ('Content Generator', 'a1234567-89ab-cdef-0123-456789abcdef'::UUID, '{"nodes": [{"id": "1", "type": "ai-generator"}], "edges": []}', '{"model": "gpt-4"}', 'deployed', 100, 'AI content creation tool', ARRAY['content', 'writing']);

UPDATE studio_projects SET deployment_status = 'active', deployed_url = 'https://agents.example.com/content-gen', total_installations = 15, total_revenue_usd = 450.00, total_requests = 1250, successful_requests = 1180 WHERE project_name = 'Content Generator';

INSERT INTO creator_earnings (creator_id, project_id, transaction_type, amount_usd, gross_amount_usd, platform_fee_percentage, platform_fee_usd, creator_share_usd, payment_status, payout_status, description)
VALUES
    ('a1234567-89ab-cdef-0123-456789abcdef'::UUID, (SELECT id FROM studio_projects WHERE project_name = 'Content Generator'), 'subscription', 20.99, 29.99, 30.0, 8.997, 20.993, 'completed', 'paid', 'Monthly subscription payment'),
    ('a1234567-89ab-cdef-0123-456789abcdef'::UUID, (SELECT id FROM studio_projects WHERE project_name = 'Content Generator'), 'usage', 10.85, 15.50, 30.0, 4.65, 10.85, 'completed', 'pending', 'API usage charges'),
    ('a1234567-89ab-cdef-0123-456789abcdef'::UUID, NULL, 'template-sale', 6.99, 9.99, 30.0, 2.997, 6.993, 'completed', 'pending', 'Template purchase');
;