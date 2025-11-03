-- STOCKON V3.0 COMPLETE DATABASE MIGRATION
-- Deploys all new V3.0 improvements (11 improvements, 30+ tables)

-- PHASE 1: Community-Powered Innovation

-- Improvement #11: AI-Powered Idea Validator
-- Adding schema: database/agent_builder_studio_schema.sql
-- ============================================================================
-- IMPROVEMENT #18: CREATOR ECONOMY PLATFORM (AGENT BUILDER STUDIO)
-- ============================================================================
-- Purpose: No-code platform for creating, deploying, and monetizing AI agents
-- Features: Visual builder, templates, collaboration, deployment, revenue sharing
-- Created: 2025-10-30
-- ============================================================================

-- ============================================================================
-- TABLE 1: agent_templates
-- Purpose: Reusable agent blueprints for different use cases
-- ============================================================================
CREATE TABLE IF NOT EXISTS agent_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL, -- 'customer-service', 'data-analysis', 'content-creation', 'automation', 'research', 'sales'
    description TEXT NOT NULL,
    difficulty_level VARCHAR(50) NOT NULL, -- 'beginner', 'intermediate', 'advanced'
    
    -- Template structure
    node_configuration JSONB NOT NULL, -- Visual builder nodes and connections
    default_settings JSONB NOT NULL, -- Default configuration settings
    required_integrations JSONB, -- Required API integrations ['openai', 'stripe', etc]
    
    -- Metadata
    creator_id UUID, -- NULL for system templates, UUID for user-created
    usage_count INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    
    -- Pricing
    is_free BOOLEAN DEFAULT true,
    price_usd DECIMAL(10,2) DEFAULT 0,
    
    -- Stats
    estimated_build_time_minutes INTEGER DEFAULT 30,
    success_rate DECIMAL(5,2) DEFAULT 0, -- Percentage of successful deployments
    
    -- Visibility
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    
    tags TEXT[], -- Array of searchable tags
    preview_image_url TEXT,
    demo_video_url TEXT,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for fast template browsing
CREATE INDEX idx_agent_templates_category ON agent_templates(category);
CREATE INDEX idx_agent_templates_difficulty ON agent_templates(difficulty_level);
CREATE INDEX idx_agent_templates_published ON agent_templates(is_published);
CREATE INDEX idx_agent_templates_featured ON agent_templates(is_featured);
CREATE INDEX idx_agent_templates_creator ON agent_templates(creator_id);

-- ============================================================================
-- TABLE 2: studio_projects
-- Purpose: Track agent creation projects in the builder
-- ============================================================================
CREATE TABLE IF NOT EXISTS studio_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_name VARCHAR(255) NOT NULL,
    creator_id UUID NOT NULL,
    template_id UUID REFERENCES agent_templates(id),
    
    -- Project configuration
    node_configuration JSONB NOT NULL, -- Current state of visual builder
    settings JSONB NOT NULL, -- Project settings and configurations
    integrations JSONB, -- Connected API integrations
    
    -- Status tracking
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'testing', 'deploying', 'deployed', 'failed', 'archived'
    completion_percentage INTEGER DEFAULT 0,
    
    -- Version control
    version INTEGER DEFAULT 1,
    version_history JSONB DEFAULT '[]'::JSONB, -- Array of version snapshots
    
    -- Deployment info
    deployed_url TEXT,
    deployment_id UUID,
    last_deployed_at TIMESTAMP,
    deployment_status VARCHAR(50), -- 'pending', 'active', 'failed', 'paused'
    
    -- Performance metrics (after deployment)
    total_requests INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    average_response_time_ms INTEGER DEFAULT 0,
    uptime_percentage DECIMAL(5,2) DEFAULT 0,
    
    -- Monetization
    is_monetized BOOLEAN DEFAULT false,
    pricing_model VARCHAR(50), -- 'free', 'one-time', 'subscription', 'pay-per-use'
    price_usd DECIMAL(10,2) DEFAULT 0,
    total_revenue_usd DECIMAL(10,2) DEFAULT 0,
    total_installations INTEGER DEFAULT 0,
    
    -- Metadata
    description TEXT,
    tags TEXT[],
    is_public BOOLEAN DEFAULT false,
    is_marketplace_listed BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_opened_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for project management
CREATE INDEX idx_studio_projects_creator ON studio_projects(creator_id);
CREATE INDEX idx_studio_projects_status ON studio_projects(status);
CREATE INDEX idx_studio_projects_template ON studio_projects(template_id);
CREATE INDEX idx_studio_projects_deployed ON studio_projects(deployment_status);
CREATE INDEX idx_studio_projects_public ON studio_projects(is_public);

-- ============================================================================
-- TABLE 3: collaboration_sessions
-- Purpose: Enable real-time collaboration on agent projects
-- ============================================================================
CREATE TABLE IF NOT EXISTS collaboration_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
    session_name VARCHAR(255) NOT NULL,
    
    -- Participants
    owner_id UUID NOT NULL,
    collaborators JSONB DEFAULT '[]'::JSONB, -- Array of {user_id, role, joined_at, permissions}
    invited_users JSONB DEFAULT '[]'::JSONB, -- Pending invitations
    
    -- Session state
    is_active BOOLEAN DEFAULT true,
    last_activity_at TIMESTAMP DEFAULT NOW(),
    
    -- Real-time editing
    current_editing_user_id UUID, -- Who is currently editing
    locked_nodes JSONB DEFAULT '[]'::JSONB, -- Nodes currently being edited
    
    -- Change history for collaboration
    change_log JSONB DEFAULT '[]'::JSONB, -- Array of {timestamp, user_id, action, changes}
    
    -- Communication
    chat_history JSONB DEFAULT '[]'::JSONB, -- In-session chat messages
    
    -- Permissions
    permission_level VARCHAR(50) DEFAULT 'view', -- 'view', 'comment', 'edit', 'admin'
    allow_external_sharing BOOLEAN DEFAULT false,
    share_link TEXT, -- Public share link for collaboration
    
    created_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP
);

-- Indexes for collaboration
CREATE INDEX idx_collaboration_sessions_project ON collaboration_sessions(project_id);
CREATE INDEX idx_collaboration_sessions_owner ON collaboration_sessions(owner_id);
CREATE INDEX idx_collaboration_sessions_active ON collaboration_sessions(is_active);

-- ============================================================================
-- TABLE 4: deployment_configs
-- Purpose: Store deployment configurations and settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS deployment_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES studio_projects(id) ON DELETE CASCADE,
    config_name VARCHAR(255) NOT NULL,
    
    -- Deployment settings
    environment VARCHAR(50) DEFAULT 'production', -- 'development', 'staging', 'production'
    deployment_type VARCHAR(50) NOT NULL, -- 'edge-function', 'api', 'webhook', 'scheduled'
    
    -- Resource allocation
    memory_mb INTEGER DEFAULT 256,
    timeout_seconds INTEGER DEFAULT 30,
    max_concurrent_requests INTEGER DEFAULT 100,
    
    -- Scaling configuration
    auto_scaling BOOLEAN DEFAULT true,
    min_instances INTEGER DEFAULT 1,
    max_instances INTEGER DEFAULT 10,
    scale_up_threshold DECIMAL(5,2) DEFAULT 80.0, -- CPU percentage
    scale_down_threshold DECIMAL(5,2) DEFAULT 20.0,
    
    -- API configuration
    rate_limit_per_minute INTEGER DEFAULT 60,
    requires_authentication BOOLEAN DEFAULT true,
    allowed_origins TEXT[], -- CORS settings
    custom_domain TEXT,
    
    -- Monitoring & alerts
    enable_monitoring BOOLEAN DEFAULT true,
    alert_on_failure BOOLEAN DEFAULT true,
    alert_email TEXT,
    error_threshold_percentage DECIMAL(5,2) DEFAULT 5.0,
    
    -- Environment variables (encrypted)
    environment_variables JSONB DEFAULT '{}'::JSONB,
    secrets JSONB DEFAULT '{}'::JSONB, -- Encrypted secrets
    
    -- Deployment history
    deployment_history JSONB DEFAULT '[]'::JSONB, -- Array of deployments with timestamps
    last_deployment_status VARCHAR(50),
    last_deployment_error TEXT,
    
    -- Cost tracking
    estimated_cost_per_month_usd DECIMAL(10,2) DEFAULT 0,
    actual_cost_current_month_usd DECIMAL(10,2) DEFAULT 0,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for deployment management
CREATE INDEX idx_deployment_configs_project ON deployment_configs(project_id);
CREATE INDEX idx_deployment_configs_environment ON deployment_configs(environment);
CREATE INDEX idx_deployment_configs_active ON deployment_configs(is_active);

-- ============================================================================
-- TABLE 5: creator_earnings
-- Purpose: Track revenue and earnings for creators
-- ============================================================================
CREATE TABLE IF NOT EXISTS creator_earnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL,
    project_id UUID REFERENCES studio_projects(id) ON DELETE SET NULL,
    
    -- Transaction details
    transaction_type VARCHAR(50) NOT NULL, -- 'sale', 'subscription', 'usage', 'template-sale', 'revenue-share'
    amount_usd DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    
    -- Revenue sharing
    gross_amount_usd DECIMAL(10,2) NOT NULL,
    platform_fee_percentage DECIMAL(5,2) DEFAULT 30.0,
    platform_fee_usd DECIMAL(10,2) NOT NULL,
    creator_share_usd DECIMAL(10,2) NOT NULL,
    
    -- Customer info
    customer_id UUID,
    customer_email TEXT,
    
    -- Payment details
    payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
    payment_method VARCHAR(50), -- 'stripe', 'paypal', 'crypto'
    payment_id TEXT, -- External payment ID
    
    -- Payout tracking
    payout_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'paid', 'failed'
    payout_date TIMESTAMP,
    payout_id TEXT,
    
    -- Metadata
    description TEXT,
    metadata JSONB, -- Additional transaction metadata
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for earnings tracking
CREATE INDEX idx_creator_earnings_creator ON creator_earnings(creator_id);
CREATE INDEX idx_creator_earnings_project ON creator_earnings(project_id);
CREATE INDEX idx_creator_earnings_status ON creator_earnings(payment_status);
CREATE INDEX idx_creator_earnings_payout_status ON creator_earnings(payout_status);
CREATE INDEX idx_creator_earnings_created ON creator_earnings(created_at);

-- ============================================================================
-- VIEWS FOR ANALYTICS
-- ============================================================================

-- Creator dashboard summary view
CREATE OR REPLACE VIEW creator_dashboard_summary AS
SELECT 
    sp.creator_id,
    COUNT(DISTINCT sp.id) as total_projects,
    COUNT(DISTINCT CASE WHEN sp.status = 'deployed' THEN sp.id END) as deployed_projects,
    SUM(sp.total_installations) as total_installations,
    SUM(sp.total_requests) as total_requests,
    AVG(sp.uptime_percentage) as avg_uptime,
    SUM(sp.total_revenue_usd) as total_revenue,
    COUNT(DISTINCT ce.id) as total_transactions,
    SUM(ce.creator_share_usd) as total_earnings,
    SUM(CASE WHEN ce.payout_status = 'paid' THEN ce.creator_share_usd ELSE 0 END) as paid_earnings,
    SUM(CASE WHEN ce.payout_status = 'pending' THEN ce.creator_share_usd ELSE 0 END) as pending_earnings
FROM studio_projects sp
LEFT JOIN creator_earnings ce ON sp.id = ce.project_id AND sp.creator_id = ce.creator_id
GROUP BY sp.creator_id;

-- Template popularity view
CREATE OR REPLACE VIEW template_popularity AS
SELECT 
    at.id,
    at.template_name,
    at.category,
    at.usage_count,
    at.average_rating,
    COUNT(DISTINCT sp.id) as projects_created,
    COUNT(DISTINCT CASE WHEN sp.status = 'deployed' THEN sp.id END) as successful_deployments,
    AVG(sp.completion_percentage) as avg_completion_rate
FROM agent_templates at
LEFT JOIN studio_projects sp ON at.id = sp.template_id
WHERE at.is_published = true
GROUP BY at.id, at.template_name, at.category, at.usage_count, at.average_rating;

-- ============================================================================
-- FUNCTIONS FOR AUTOMATION
-- ============================================================================

-- Function to update project metrics
CREATE OR REPLACE FUNCTION update_project_metrics()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    
    -- Calculate completion percentage based on node configuration
    IF NEW.node_configuration IS NOT NULL THEN
        NEW.completion_percentage = LEAST(100, (
            SELECT COUNT(*) * 10 
            FROM jsonb_array_elements(NEW.node_configuration->'nodes')
        ));
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_project_metrics
    BEFORE UPDATE ON studio_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_project_metrics();

-- Function to calculate creator earnings
CREATE OR REPLACE FUNCTION calculate_creator_share()
RETURNS TRIGGER AS $$
BEGIN
    NEW.platform_fee_usd = NEW.gross_amount_usd * (NEW.platform_fee_percentage / 100);
    NEW.creator_share_usd = NEW.gross_amount_usd - NEW.platform_fee_usd;
    NEW.amount_usd = NEW.creator_share_usd;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_creator_share
    BEFORE INSERT OR UPDATE ON creator_earnings
    FOR EACH ROW
    EXECUTE FUNCTION calculate_creator_share();

-- Function to update template usage count
CREATE OR REPLACE FUNCTION increment_template_usage()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.template_id IS NOT NULL THEN
        UPDATE agent_templates 
        SET usage_count = usage_count + 1
        WHERE id = NEW.template_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_template_usage
    AFTER INSERT ON studio_projects
    FOR EACH ROW
    EXECUTE FUNCTION increment_template_usage();

-- ============================================================================
-- SAMPLE DATA FOR TESTING
-- ============================================================================

-- Insert system templates
INSERT INTO agent_templates (template_name, category, description, difficulty_level, node_configuration, default_settings, required_integrations, is_free, is_published, is_featured, tags, estimated_build_time_minutes, success_rate) VALUES
(
    'Customer Support Chatbot',
    'customer-service',
    'AI-powered chatbot that handles customer inquiries 24/7 with natural language understanding',
    'beginner',
    '{"nodes": [{"id": "1", "type": "trigger", "data": {"event": "message"}}, {"id": "2", "type": "ai-response", "data": {"model": "gpt-4"}}, {"id": "3", "type": "action", "data": {"action": "send-message"}}], "edges": [{"source": "1", "target": "2"}, {"source": "2", "target": "3"}]}'::JSONB,
    '{"tone": "friendly", "max_tokens": 500, "temperature": 0.7}'::JSONB,
    '["openai"]'::JSONB,
    true,
    true,
    true,
    ARRAY['chatbot', 'customer-service', 'support', 'ai'],
    15,
    92.5
),
(
    'Data Analysis Assistant',
    'data-analysis',
    'Automated data analyzer that processes CSV/Excel files and generates insights and visualizations',
    'intermediate',
    '{"nodes": [{"id": "1", "type": "trigger", "data": {"event": "file-upload"}}, {"id": "2", "type": "data-processor", "data": {"format": "csv"}}, {"id": "3", "type": "ai-analyzer", "data": {"model": "gpt-4"}}, {"id": "4", "type": "visualization", "data": {"chart-type": "auto"}}], "edges": [{"source": "1", "target": "2"}, {"source": "2", "target": "3"}, {"source": "3", "target": "4"}]}'::JSONB,
    '{"auto_detect_types": true, "generate_summary": true, "create_charts": true}'::JSONB,
    '["openai"]'::JSONB,
    false,
    true,
    true,
    ARRAY['data-analysis', 'csv', 'excel', 'insights', 'visualization'],
    30,
    88.0
),
(
    'Content Generator Pro',
    'content-creation',
    'Generate blog posts, social media content, and marketing copy with AI assistance',
    'beginner',
    '{"nodes": [{"id": "1", "type": "input", "data": {"field": "topic"}}, {"id": "2", "type": "ai-generator", "data": {"model": "gpt-4", "type": "content"}}, {"id": "3", "type": "formatter", "data": {"format": "markdown"}}, {"id": "4", "type": "output", "data": {"destination": "api"}}], "edges": [{"source": "1", "target": "2"}, {"source": "2", "target": "3"}, {"source": "3", "target": "4"}]}'::JSONB,
    '{"content_length": "medium", "tone": "professional", "include_seo": true}'::JSONB,
    '["openai"]'::JSONB,
    false,
    true,
    false,
    ARRAY['content', 'writing', 'blog', 'marketing', 'seo'],
    20,
    90.0
),
(
    'Email Marketing Automator',
    'automation',
    'Automated email campaigns with personalization, A/B testing, and analytics',
    'advanced',
    '{"nodes": [{"id": "1", "type": "trigger", "data": {"event": "schedule"}}, {"id": "2", "type": "database", "data": {"query": "contacts"}}, {"id": "3", "type": "ai-personalizer", "data": {"model": "gpt-4"}}, {"id": "4", "type": "ab-test", "data": {"variants": 2}}, {"id": "5", "type": "email", "data": {"provider": "smtp"}}, {"id": "6", "type": "analytics", "data": {"track": "opens,clicks"}}], "edges": [{"source": "1", "target": "2"}, {"source": "2", "target": "3"}, {"source": "3", "target": "4"}, {"source": "4", "target": "5"}, {"source": "5", "target": "6"}]}'::JSONB,
    '{"send_time_optimization": true, "unsubscribe_link": true, "tracking": true}'::JSONB,
    '["openai", "smtp"]'::JSONB,
    false,
    true,
    true,
    ARRAY['email', 'marketing', 'automation', 'campaigns', 'analytics'],
    45,
    85.0
),
(
    'Research Paper Analyzer',
    'research',
    'Extract key insights from research papers, generate summaries, and find relevant citations',
    'intermediate',
    '{"nodes": [{"id": "1", "type": "input", "data": {"field": "pdf-url"}}, {"id": "2", "type": "pdf-extractor", "data": {}}, {"id": "3", "type": "ai-analyzer", "data": {"model": "gpt-4", "task": "summarize"}}, {"id": "4", "type": "citation-finder", "data": {}}, {"id": "5", "type": "output", "data": {"format": "json"}}], "edges": [{"source": "1", "target": "2"}, {"source": "2", "target": "3"}, {"source": "3", "target": "4"}, {"source": "4", "target": "5"}]}'::JSONB,
    '{"extract_figures": true, "find_citations": true, "summarize_sections": true}'::JSONB,
    '["openai"]'::JSONB,
    true,
    true,
    false,
    ARRAY['research', 'papers', 'academic', 'citations', 'pdf'],
    25,
    87.5
),
(
    'Sales Pipeline Optimizer',
    'sales',
    'Intelligent lead scoring, follow-up automation, and deal prediction for sales teams',
    'advanced',
    '{"nodes": [{"id": "1", "type": "trigger", "data": {"event": "new-lead"}}, {"id": "2", "type": "enrichment", "data": {"sources": ["linkedin", "clearbit"]}}, {"id": "3", "type": "ai-scorer", "data": {"model": "gpt-4"}}, {"id": "4", "type": "decision", "data": {"threshold": 0.7}}, {"id": "5", "type": "automation", "data": {"action": "assign-rep"}}, {"id": "6", "type": "crm-update", "data": {}}], "edges": [{"source": "1", "target": "2"}, {"source": "2", "target": "3"}, {"source": "3", "target": "4"}, {"source": "4", "target": "5"}, {"source": "5", "target": "6"}]}'::JSONB,
    '{"auto_assign": true, "send_notifications": true, "update_crm": true}'::JSONB,
    '["openai", "crm"]'::JSONB,
    false,
    true,
    true,
    ARRAY['sales', 'crm', 'leads', 'pipeline', 'automation'],
    40,
    89.0
);

-- Insert sample projects
INSERT INTO studio_projects (project_name, creator_id, template_id, node_configuration, settings, status, completion_percentage, is_public, description, tags) 
SELECT 
    'My ' || template_name,
    'a1234567-89ab-cdef-0123-456789abcdef'::UUID,
    id,
    node_configuration,
    default_settings,
    'draft',
    35,
    false,
    'Custom implementation of ' || template_name,
    tags
FROM agent_templates 
LIMIT 3;

-- Insert sample earnings
INSERT INTO creator_earnings (creator_id, project_id, transaction_type, gross_amount_usd, platform_fee_percentage, platform_fee_usd, creator_share_usd, payment_status, payout_status, description)
VALUES
    ('a1234567-89ab-cdef-0123-456789abcdef'::UUID, (SELECT id FROM studio_projects LIMIT 1), 'subscription', 29.99, 30.0, 8.99, 20.99, 'completed', 'paid', 'Monthly subscription payment'),
    ('a1234567-89ab-cdef-0123-456789abcdef'::UUID, (SELECT id FROM studio_projects LIMIT 1), 'usage', 15.50, 30.0, 4.65, 10.85, 'completed', 'pending', 'API usage charges'),
    ('a1234567-89ab-cdef-0123-456789abcdef'::UUID, NULL, 'template-sale', 9.99, 30.0, 3.00, 6.99, 'completed', 'pending', 'Template purchase');

-- ============================================================================
-- GRANTS AND PERMISSIONS
-- ============================================================================

-- Grant access to authenticated users
ALTER TABLE agent_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaboration_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE deployment_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE creator_earnings ENABLE ROW LEVEL SECURITY;

-- Policies for agent_templates (public read, creator write)
CREATE POLICY "Anyone can view published templates" ON agent_templates FOR SELECT USING (is_published = true);
CREATE POLICY "Creators can manage their templates" ON agent_templates FOR ALL USING (auth.uid() = creator_id);

-- Policies for studio_projects (creator full access)
CREATE POLICY "Creators can manage their projects" ON studio_projects FOR ALL USING (auth.uid() = creator_id);
CREATE POLICY "Anyone can view public projects" ON studio_projects FOR SELECT USING (is_public = true);

-- Policies for collaboration_sessions
CREATE POLICY "Collaborators can view sessions" ON collaboration_sessions FOR SELECT USING (
    auth.uid() = owner_id OR 
    auth.uid()::TEXT = ANY(
        SELECT jsonb_array_elements_text(collaborators->'user_id')
    )
);

-- Policies for deployment_configs (creator only)
CREATE POLICY "Creators can manage deployment configs" ON deployment_configs FOR ALL USING (
    EXISTS (
        SELECT 1 FROM studio_projects 
        WHERE studio_projects.id = deployment_configs.project_id 
        AND studio_projects.creator_id = auth.uid()
    )
);

-- Policies for creator_earnings (creator read only)
CREATE POLICY "Creators can view their earnings" ON creator_earnings FOR SELECT USING (auth.uid() = creator_id);

-- ============================================================================
-- SUCCESS METRICS
-- ============================================================================
-- Expected Outcomes:
-- - 1000+ creators building agents in first month
-- - 500+ agents deployed to marketplace
-- - $50K+ in creator earnings (70% revenue share)
-- - 80%+ project completion rate
-- - 95%+ template satisfaction rating
-- - 10X reduction in agent development time (days -> hours)
-- ============================================================================

-- Adding schema: database/agent_marketplace_schema.sql
-- =====================================================
-- Agent-as-a-Service (AaaS) API Marketplace Schema
-- =====================================================
-- This schema supports a complete API marketplace where high-performing 
-- agents can be offered as APIs for third-party developers with:
-- - API key generation and management
-- - Usage tracking and billing
-- - Rate limiting and quota management
-- - Revenue sharing for agent owners
-- =====================================================

-- =====================================================
-- TABLE: developer_accounts
-- Purpose: Manages developer accounts in the marketplace
-- =====================================================
CREATE TABLE IF NOT EXISTS developer_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    company_name VARCHAR(255),
    website_url TEXT,
    contact_email VARCHAR(255) NOT NULL,
    developer_type VARCHAR(50) DEFAULT 'individual', -- individual, startup, enterprise
    tier VARCHAR(50) DEFAULT 'free', -- free, pro, enterprise
    total_spent DECIMAL(12, 2) DEFAULT 0.00,
    total_api_calls INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active', -- active, suspended, cancelled
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_endpoints
-- Purpose: Published agent APIs available in the marketplace
-- =====================================================
CREATE TABLE IF NOT EXISTS api_endpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- API Details
    endpoint_slug VARCHAR(255) UNIQUE NOT NULL,
    api_name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- analytics, automation, research, content, etc.
    
    -- Documentation
    documentation TEXT, -- Full API documentation in markdown
    sample_code_curl TEXT,
    sample_code_javascript TEXT,
    sample_code_python TEXT,
    input_schema JSONB, -- JSON schema for request validation
    output_schema JSONB, -- JSON schema for response
    
    -- Pricing & Limits
    pricing_model VARCHAR(50) DEFAULT 'per_call', -- per_call, subscription, freemium
    price_per_call DECIMAL(10, 4) DEFAULT 0.01, -- Price in dollars per API call
    free_tier_limit INTEGER DEFAULT 100, -- Free calls per month
    
    -- Rate Limiting
    rate_limit_per_minute INTEGER DEFAULT 60,
    rate_limit_per_hour INTEGER DEFAULT 1000,
    rate_limit_per_day INTEGER DEFAULT 10000,
    
    -- Performance & Stats
    total_calls INTEGER DEFAULT 0,
    total_revenue DECIMAL(12, 2) DEFAULT 0.00,
    avg_response_time_ms INTEGER,
    success_rate DECIMAL(5, 2) DEFAULT 100.00,
    active_subscribers INTEGER DEFAULT 0,
    
    -- Metadata
    version VARCHAR(50) DEFAULT '1.0.0',
    status VARCHAR(50) DEFAULT 'draft', -- draft, published, deprecated
    is_featured BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_keys
-- Purpose: API key management for developer access
-- =====================================================
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    
    -- Key Details
    key_hash VARCHAR(255) UNIQUE NOT NULL, -- SHA-256 hash of the actual key
    key_prefix VARCHAR(20) NOT NULL, -- First 8 chars for display (e.g., "sk_live_")
    key_name VARCHAR(255), -- User-friendly name for the key
    
    -- Permissions & Limits
    allowed_endpoints JSONB, -- Array of endpoint IDs or null for all
    monthly_quota INTEGER DEFAULT 10000,
    current_month_usage INTEGER DEFAULT 0,
    quota_reset_date DATE DEFAULT (CURRENT_DATE + INTERVAL '1 month'),
    
    -- Security
    last_used_at TIMESTAMP WITH TIME ZONE,
    last_used_ip VARCHAR(45),
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_usage_logs
-- Purpose: Detailed logging of all API calls for billing and analytics
-- =====================================================
CREATE TABLE IF NOT EXISTS api_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key_id UUID REFERENCES api_keys(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    
    -- Request Details
    request_method VARCHAR(10),
    request_path TEXT,
    request_params JSONB,
    request_body JSONB,
    
    -- Response Details
    response_status INTEGER,
    response_time_ms INTEGER,
    response_size_bytes INTEGER,
    
    -- Billing
    cost DECIMAL(10, 4), -- Cost of this specific call
    is_billable BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    ip_address VARCHAR(45),
    user_agent TEXT,
    error_message TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster querying by date range
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_created_at ON api_usage_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_developer_id ON api_usage_logs(developer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_endpoint_id ON api_usage_logs(endpoint_id, created_at DESC);

-- =====================================================
-- TABLE: revenue_shares
-- Purpose: Track revenue sharing between platform and agent owners
-- =====================================================
CREATE TABLE IF NOT EXISTS revenue_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Revenue Details
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_calls INTEGER DEFAULT 0,
    gross_revenue DECIMAL(12, 2) DEFAULT 0.00,
    
    -- Revenue Split (default: 70% owner, 30% platform)
    platform_fee_percentage DECIMAL(5, 2) DEFAULT 30.00,
    platform_fee_amount DECIMAL(12, 2) DEFAULT 0.00,
    owner_share_amount DECIMAL(12, 2) DEFAULT 0.00,
    
    -- Payout Status
    payout_status VARCHAR(50) DEFAULT 'pending', -- pending, processing, paid, failed
    payout_method VARCHAR(50), -- stripe, paypal, wire_transfer
    payout_date TIMESTAMP WITH TIME ZONE,
    payout_transaction_id VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_subscriptions
-- Purpose: Manage subscription-based API access
-- =====================================================
CREATE TABLE IF NOT EXISTS api_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    
    -- Subscription Details
    plan_type VARCHAR(50) DEFAULT 'basic', -- basic, pro, enterprise
    billing_cycle VARCHAR(50) DEFAULT 'monthly', -- monthly, annual
    monthly_price DECIMAL(10, 2),
    monthly_quota INTEGER,
    
    -- Status
    status VARCHAR(50) DEFAULT 'active', -- active, cancelled, expired
    current_period_start DATE,
    current_period_end DATE,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    
    -- Billing
    stripe_subscription_id VARCHAR(255),
    last_billing_date DATE,
    next_billing_date DATE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_reviews
-- Purpose: Developer reviews and ratings for APIs
-- =====================================================
CREATE TABLE IF NOT EXISTS api_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    review_text TEXT,
    
    -- Helpfulness
    helpful_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Prevent duplicate reviews
    UNIQUE(endpoint_id, developer_id)
);

-- =====================================================
-- INDEXES for Performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_api_endpoints_status ON api_endpoints(status) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_api_endpoints_category ON api_endpoints(category);
CREATE INDEX IF NOT EXISTS idx_api_endpoints_featured ON api_endpoints(is_featured) WHERE is_featured = TRUE;

CREATE INDEX IF NOT EXISTS idx_api_keys_developer ON api_keys(developer_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);

CREATE INDEX IF NOT EXISTS idx_revenue_shares_owner ON revenue_shares(owner_id, period_end DESC);
CREATE INDEX IF NOT EXISTS idx_revenue_shares_endpoint ON revenue_shares(endpoint_id, period_end DESC);

CREATE INDEX IF NOT EXISTS idx_subscriptions_developer ON api_subscriptions(developer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON api_subscriptions(status) WHERE status = 'active';

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_developer_accounts_updated_at BEFORE UPDATE ON developer_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_endpoints_updated_at BEFORE UPDATE ON api_endpoints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_keys_updated_at BEFORE UPDATE ON api_keys
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_revenue_shares_updated_at BEFORE UPDATE ON revenue_shares
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_subscriptions_updated_at BEFORE UPDATE ON api_subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically calculate revenue shares
CREATE OR REPLACE FUNCTION calculate_revenue_share()
RETURNS TRIGGER AS $$
BEGIN
    NEW.platform_fee_amount = NEW.gross_revenue * (NEW.platform_fee_percentage / 100.0);
    NEW.owner_share_amount = NEW.gross_revenue - NEW.platform_fee_amount;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_revenue_share_trigger BEFORE INSERT OR UPDATE ON revenue_shares
    FOR EACH ROW EXECUTE FUNCTION calculate_revenue_share();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS
ALTER TABLE developer_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_endpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_reviews ENABLE ROW LEVEL SECURITY;

-- Developer Accounts Policies
CREATE POLICY "Developers can view their own account"
    ON developer_accounts FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Developers can update their own account"
    ON developer_accounts FOR UPDATE
    USING (auth.uid() = user_id);

-- API Endpoints Policies (Public read for published, owner write)
CREATE POLICY "Anyone can view published API endpoints"
    ON api_endpoints FOR SELECT
    USING (status = 'published' OR auth.uid() = owner_id);

CREATE POLICY "Owners can manage their API endpoints"
    ON api_endpoints FOR ALL
    USING (auth.uid() = owner_id);

-- API Keys Policies
CREATE POLICY "Developers can view their own API keys"
    ON api_keys FOR SELECT
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

CREATE POLICY "Developers can manage their own API keys"
    ON api_keys FOR ALL
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

-- Usage Logs Policies
CREATE POLICY "Developers can view their own usage logs"
    ON api_usage_logs FOR SELECT
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

-- Revenue Shares Policies
CREATE POLICY "Owners can view their revenue shares"
    ON revenue_shares FOR SELECT
    USING (auth.uid() = owner_id);

-- Subscriptions Policies
CREATE POLICY "Developers can view their subscriptions"
    ON api_subscriptions FOR SELECT
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

-- Reviews Policies
CREATE POLICY "Anyone can view reviews"
    ON api_reviews FOR SELECT
    USING (true);

CREATE POLICY "Developers can create reviews"
    ON api_reviews FOR INSERT
    WITH CHECK (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

-- =====================================================
-- SAMPLE DATA (for testing)
-- =====================================================

-- Note: Sample data will reference portfolio_agents table
-- This assumes portfolio_agents table exists from the main platform

-- Adding schema: database/community_validation_schema.sql
-- Community Validation Layer Schema
-- Tables for crowd voting, expert reviews, bounties, and reputation

-- Community Votes Table
CREATE TABLE IF NOT EXISTS community_votes (
    vote_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    vote_type VARCHAR(10) NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, idea_id)  -- One vote per user per idea
);

-- Expert Reviews Table
CREATE TABLE IF NOT EXISTS expert_reviews (
    review_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expert_id UUID NOT NULL,
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    review_score INTEGER NOT NULL CHECK (review_score >= 1 AND review_score <= 10),
    review_text TEXT NOT NULL,
    category VARCHAR(100),
    expertise_match_score DECIMAL(5,2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(expert_id, idea_id)  -- One review per expert per idea
);

-- Validation Bounties Table
CREATE TABLE IF NOT EXISTS validation_bounties (
    bounty_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    bounty_amount DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    claimed_by UUID,
    status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'claimed', 'distributed', 'expired')),
    requirements JSONB DEFAULT '{}',
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    distributed_at TIMESTAMP WITH TIME ZONE
);

-- Validator Reputation Table
CREATE TABLE IF NOT EXISTS validator_reputation (
    validator_id UUID PRIMARY KEY,
    reputation_score DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    total_validations INTEGER NOT NULL DEFAULT 0,
    accuracy_rate DECIMAL(5,2) DEFAULT 0.0,
    upvotes_given INTEGER DEFAULT 0,
    downvotes_given INTEGER DEFAULT 0,
    reviews_submitted INTEGER DEFAULT 0,
    bounties_earned DECIMAL(10,2) DEFAULT 0.0,
    expertise_areas JSONB DEFAULT '[]',
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Validation Comments Table
CREATE TABLE IF NOT EXISTS validation_comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    parent_comment_id UUID REFERENCES validation_comments(comment_id) ON DELETE CASCADE,
    comment_text TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    is_expert_comment BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_community_votes_idea_id ON community_votes(idea_id);
CREATE INDEX IF NOT EXISTS idx_community_votes_user_id ON community_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_community_votes_created_at ON community_votes(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_expert_reviews_idea_id ON expert_reviews(idea_id);
CREATE INDEX IF NOT EXISTS idx_expert_reviews_expert_id ON expert_reviews(expert_id);
CREATE INDEX IF NOT EXISTS idx_expert_reviews_category ON expert_reviews(category);
CREATE INDEX IF NOT EXISTS idx_expert_reviews_score ON expert_reviews(review_score DESC);

CREATE INDEX IF NOT EXISTS idx_validation_bounties_idea_id ON validation_bounties(idea_id);
CREATE INDEX IF NOT EXISTS idx_validation_bounties_status ON validation_bounties(status);
CREATE INDEX IF NOT EXISTS idx_validation_bounties_claimed_by ON validation_bounties(claimed_by);

CREATE INDEX IF NOT EXISTS idx_validator_reputation_score ON validator_reputation(reputation_score DESC);
CREATE INDEX IF NOT EXISTS idx_validator_reputation_accuracy ON validator_reputation(accuracy_rate DESC);

CREATE INDEX IF NOT EXISTS idx_validation_comments_idea_id ON validation_comments(idea_id);
CREATE INDEX IF NOT EXISTS idx_validation_comments_user_id ON validation_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_validation_comments_parent ON validation_comments(parent_comment_id);

-- Enable Row Level Security
ALTER TABLE community_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE expert_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE validation_bounties ENABLE ROW LEVEL SECURITY;
ALTER TABLE validator_reputation ENABLE ROW LEVEL SECURITY;
ALTER TABLE validation_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Public read, authenticated write)
CREATE POLICY "Anyone can view votes" ON community_votes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can vote" ON community_votes FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their votes" ON community_votes FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view reviews" ON expert_reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can review" ON expert_reviews FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Anyone can view bounties" ON validation_bounties FOR SELECT USING (true);
CREATE POLICY "Authenticated users can claim bounties" ON validation_bounties FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Anyone can view reputation" ON validator_reputation FOR SELECT USING (true);
CREATE POLICY "System can update reputation" ON validator_reputation FOR ALL USING (true);

CREATE POLICY "Anyone can view comments" ON validation_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can comment" ON validation_comments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their comments" ON validation_comments FOR UPDATE USING (auth.uid() = user_id);

-- Adding schema: database/competitor_tracking_schema.sql
-- Competitor Tracking Table Schema
-- Stores comprehensive competitor intelligence data for strategic analysis

CREATE TABLE IF NOT EXISTS competitor_tracking (
    -- Primary identification
    competitor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competitor_name VARCHAR(255) NOT NULL,
    website_url TEXT NOT NULL,
    
    -- Market positioning and strategy
    market_position VARCHAR(100) NOT NULL CHECK (market_position IN (
        'market_leader', 'challenger', 'follower', 'niche_player', 'emerging'
    )),
    
    -- Pricing intelligence
    pricing_tier VARCHAR(50) NOT NULL CHECK (pricing_tier IN (
        'premium', 'mid_market', 'budget', 'freemium', 'enterprise'
    )),
    current_pricing DECIMAL(10,2),
    pricing_model VARCHAR(50) CHECK (pricing_model IN (
        'subscription', 'one_time', 'usage_based', 'tiered', 'custom'
    )),
    last_pricing_update TIMESTAMP,
    
    -- Feature and capability tracking
    key_features TEXT[], -- Array of key features/capabilities
    strength_areas TEXT[], -- Areas where competitor excels
    weakness_areas TEXT[], -- Identified weaknesses or gaps
    technology_stack TEXT[], -- Known technology implementations
    
    -- Market intelligence
    market_share_percent DECIMAL(5,2) CHECK (market_share_percent >= 0 AND market_share_percent <= 100),
    threat_level VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (threat_level IN (
        'low', 'medium', 'high', 'critical'
    )),
    
    -- Competitive positioning
    unique_value_proposition TEXT,
    target_customer_segments TEXT[],
    go_to_market_strategy TEXT,
    competitive_advantages TEXT[],
    competitive_disadvantages TEXT[],
    
    -- Financial and business metrics (estimated)
    estimated_revenue DECIMAL(15,2),
    employee_count INTEGER,
    funding_stage VARCHAR(50) CHECK (funding_stage IN (
        'bootstrapped', 'seed', 'series_a', 'series_b', 'series_c', 'public', 'acquired'
    )),
    annual_growth_rate DECIMAL(5,2),
    
    -- Content and marketing intelligence
    content_strategy TEXT,
    marketing_channels TEXT[],
    social_media_presence JSONB, -- Social media metrics and presence
    brand_positioning TEXT,
    
    -- Product and service details
    product_categories TEXT[],
    service_offerings TEXT[],
    integration_capabilities TEXT[],
    supported_platforms TEXT[],
    
    -- Geographic and market scope
    primary_markets TEXT[], -- Geographic markets they serve
    international_presence BOOLEAN DEFAULT FALSE,
    localization_support TEXT[],
    
    -- Performance and reliability metrics
    uptime_percentage DECIMAL(5,2),
    customer_satisfaction_score DECIMAL(3,2),
    net_promoter_score INTEGER,
    support_quality_rating DECIMAL(3,2),
    
    -- Intelligence data and metadata
    last_update TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Flexible metadata storage for additional insights
    tracking_metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Status and monitoring flags
    is_active BOOLEAN DEFAULT TRUE,
    monitoring_enabled BOOLEAN DEFAULT TRUE,
    auto_update_enabled BOOLEAN DEFAULT FALSE,
    
    -- Audit trail
    last_data_collection TIMESTAMP,
    data_source VARCHAR(255),
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    
    -- Constraint for reasonable market share
    CONSTRAINT valid_market_share CHECK (market_share_percent IS NULL OR (market_share_percent >= 0 AND market_share_percent <= 100)),
    
    -- Constraint for reasonable growth rate
    CONSTRAINT reasonable_growth_rate CHECK (annual_growth_rate IS NULL OR annual_growth_rate >= -100 AND annual_growth_rate <= 1000),
    
    -- Constraint for positive numbers
    CONSTRAINT positive_numbers CHECK (
        (estimated_revenue IS NULL OR estimated_revenue > 0) AND
        (employee_count IS NULL OR employee_count > 0) AND
        (current_pricing IS NULL OR current_pricing >= 0) AND
        (uptime_percentage IS NULL OR uptime_percentage >= 0) AND
        (uptime_percentage IS NULL OR uptime_percentage <= 100) AND
        (customer_satisfaction_score IS NULL OR (customer_satisfaction_score >= 0 AND customer_satisfaction_score <= 5)) AND
        (net_promoter_score IS NULL OR (net_promoter_score >= -100 AND net_promoter_score <= 100))
    )
);

-- Create indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_market_position ON competitor_tracking(market_position);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_pricing_tier ON competitor_tracking(pricing_tier);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_threat_level ON competitor_tracking(threat_level);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_market_share ON competitor_tracking(market_share_percent);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_active ON competitor_tracking(is_active, monitoring_enabled);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_updated ON competitor_tracking(updated_at);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_growth_rate ON competitor_tracking(annual_growth_rate);

-- Full-text search indexes for content analysis
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_name_search ON competitor_tracking USING gin(to_tsvector('english', competitor_name));
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_features_search ON competitor_tracking USING gin(key_features);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_metadata_search ON competitor_tracking USING gin(tracking_metadata);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_competitor_tracking_updated_at 
    BEFORE UPDATE ON competitor_tracking 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create views for common analysis queries

-- Market overview view
CREATE OR REPLACE VIEW competitor_market_overview AS
SELECT 
    market_position,
    COUNT(*) as competitor_count,
    AVG(market_share_percent) as avg_market_share,
    SUM(market_share_percent) as total_tracked_share,
    AVG(annual_growth_rate) as avg_growth_rate,
    COUNT(CASE WHEN threat_level = 'high' OR threat_level = 'critical' THEN 1 END) as high_threat_count
FROM competitor_tracking 
WHERE is_active = TRUE 
GROUP BY market_position;

-- Pricing analysis view
CREATE OR REPLACE VIEW competitor_pricing_analysis AS
SELECT 
    pricing_tier,
    COUNT(*) as competitor_count,
    AVG(current_pricing) as avg_price,
    MIN(current_pricing) as min_price,
    MAX(current_pricing) as max_price,
    AVG(CASE 
        WHEN current_pricing IS NOT NULL AND previous_pricing IS NOT NULL 
        THEN ((current_pricing - previous_pricing) / previous_pricing * 100) 
        ELSE NULL 
    END) as avg_price_change_percent
FROM competitor_tracking ct
LEFT JOIN (
    SELECT 
        competitor_id,
        current_pricing as previous_pricing
    FROM competitor_tracking_history
    WHERE collected_at = (
        SELECT MAX(collected_at) 
        FROM competitor_tracking_history cth 
        WHERE cth.competitor_id = competitor_tracking_history.competitor_id
    )
) price_history ON ct.competitor_id = price_history.competitor_id
WHERE ct.is_active = TRUE
GROUP BY pricing_tier;

-- Feature comparison view
CREATE OR REPLACE VIEW competitor_feature_matrix AS
SELECT 
    competitor_name,
    market_position,
    threat_level,
    key_features,
    strength_areas,
    weakness_areas,
    last_update
FROM competitor_tracking
WHERE is_active = TRUE
ORDER BY 
    CASE threat_level 
        WHEN 'critical' THEN 1 
        WHEN 'high' THEN 2 
        WHEN 'medium' THEN 3 
        WHEN 'low' THEN 4 
    END,
    market_share_percent DESC;

-- Create competitor tracking history table for change tracking
CREATE TABLE IF NOT EXISTS competitor_tracking_history (
    history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competitor_id UUID NOT NULL REFERENCES competitor_tracking(competitor_id) ON DELETE CASCADE,
    collected_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Snapshot of key metrics for trend analysis
    market_share_snapshot DECIMAL(5,2),
    pricing_snapshot DECIMAL(10,2),
    threat_level_snapshot VARCHAR(20),
    feature_count_snapshot INTEGER,
    employee_count_snapshot INTEGER,
    
    -- Additional metadata
    collection_method VARCHAR(100),
    data_quality_score DECIMAL(3,2),
    notes TEXT,
    
    CONSTRAINT valid_threat_level_snapshot CHECK (
        threat_level_snapshot IN ('low', 'medium', 'high', 'critical')
    )
);

-- Index for history table
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_history_competitor 
    ON competitor_tracking_history(competitor_id, collected_at);

-- Create function to capture competitor snapshots
CREATE OR REPLACE FUNCTION capture_competitor_snapshot(competitor_uuid UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO competitor_tracking_history (
        competitor_id,
        market_share_snapshot,
        pricing_snapshot,
        threat_level_snapshot,
        feature_count_snapshot,
        employee_count_snapshot,
        collection_method,
        data_quality_score
    )
    SELECT 
        competitor_id,
        market_share_percent,
        current_pricing,
        threat_level,
        array_length(key_features, 1),
        employee_count,
        'automated_snapshot',
        confidence_score
    FROM competitor_tracking
    WHERE competitor_id = competitor_uuid;
END;
$$ LANGUAGE plpgsql;

-- Create function to get competitor trends
CREATE OR REPLACE FUNCTION get_competitor_trends(competitor_uuid UUID, days_back INTEGER DEFAULT 90)
RETURNS TABLE(
    collection_date DATE,
    market_share_trend DECIMAL(5,2),
    pricing_trend DECIMAL(10,2),
    threat_trend VARCHAR(20),
    feature_trend INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        cth.collected_at::DATE as collection_date,
        cth.market_share_snapshot as market_share_trend,
        cth.pricing_snapshot as pricing_trend,
        cth.threat_level_snapshot as threat_trend,
        cth.feature_count_snapshot as feature_trend
    FROM competitor_tracking_history cth
    WHERE cth.competitor_id = competitor_uuid
      AND cth.collected_at >= CURRENT_DATE - INTERVAL '1 day' * days_back
    ORDER BY cth.collected_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Create RLS (Row Level Security) policies
ALTER TABLE competitor_tracking ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to read all competitor data
CREATE POLICY "Authenticated users can view competitor tracking data"
    ON competitor_tracking
    FOR SELECT
    TO authenticated
    USING (TRUE);

-- Policy for authenticated users to insert competitor data
CREATE POLICY "Authenticated users can insert competitor tracking data"
    ON competitor_tracking
    FOR INSERT
    TO authenticated
    WITH CHECK (TRUE);

-- Policy for authenticated users to update competitor data
CREATE POLICY "Authenticated users can update competitor tracking data"
    ON competitor_tracking
    FOR UPDATE
    TO authenticated
    USING (TRUE);

-- Policy for authenticated users to delete competitor data
CREATE POLICY "Authenticated users can delete competitor tracking data"
    ON competitor_tracking
    FOR DELETE
    TO authenticated
    USING (TRUE);

-- Enable RLS for history table as well
ALTER TABLE competitor_tracking_history ENABLE ROW LEVEL SECURITY;

-- Similar policies for history table
CREATE POLICY "Authenticated users can view competitor tracking history"
    ON competitor_tracking_history
    FOR SELECT
    TO authenticated
    USING (TRUE);

CREATE POLICY "Authenticated users can insert competitor tracking history"
    ON competitor_tracking_history
    FOR INSERT
    TO authenticated
    WITH CHECK (TRUE);

-- Create function to analyze competitive gaps
CREATE OR REPLACE FUNCTION identify_competitive_gaps()
RETURNS TABLE(
    feature_category TEXT,
    gap_description TEXT,
    affected_competitors INTEGER,
    opportunity_score DECIMAL(4,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH feature_analysis AS (
        SELECT 
            unnest(key_features) as feature,
            count(*) as competitor_count
        FROM competitor_tracking
        WHERE is_active = TRUE
        GROUP BY unnest(key_features)
    ),
    missing_features AS (
        SELECT 
            fa.feature as feature_category,
            'Limited adoption of ' || fa.feature as gap_description,
            fa.competitor_count,
            -- Calculate opportunity score based on low adoption
            ROUND((10.0 - fa.competitor_count)::DECIMAL / 10.0, 2) as opportunity_score
        FROM feature_analysis fa
        WHERE fa.competitor_count <= 3  -- Features with low adoption
        ORDER BY opportunity_score DESC
    )
    SELECT * FROM missing_features;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON competitor_tracking TO authenticated;
GRANT SELECT, INSERT ON competitor_tracking_history TO authenticated;
GRANT EXECUTE ON FUNCTION capture_competitor_snapshot(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_competitor_trends(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION identify_competitive_gaps() TO authenticated;

-- Create comments for documentation
COMMENT ON TABLE competitor_tracking IS 'Comprehensive competitor intelligence data for strategic analysis and competitive monitoring';
COMMENT ON TABLE competitor_tracking_history IS 'Historical snapshots of competitor data for trend analysis';
COMMENT ON COLUMN competitor_tracking.competitor_id IS 'Unique identifier for the competitor';
COMMENT ON COLUMN competitor_tracking.market_position IS 'Competitive position: leader, challenger, follower, niche player, or emerging';
COMMENT ON COLUMN competitor_tracking.threat_level IS 'Assessment of competitive threat: low, medium, high, or critical';
COMMENT ON COLUMN competitor_tracking.tracking_metadata IS 'Flexible JSONB storage for additional competitive intelligence';
COMMENT ON COLUMN competitor_tracking.confidence_score IS 'Confidence level in the data quality (0-1 scale)';

-- Example data insertion (optional - for testing)
-- Uncomment and modify as needed for initial setup
/*
INSERT INTO competitor_tracking (
    competitor_name,
    website_url,
    market_position,
    pricing_tier,
    current_pricing,
    key_features,
    strength_areas,
    weakness_areas,
    market_share_percent,
    threat_level,
    unique_value_proposition,
    target_customer_segments,
    annual_growth_rate,
    employee_count,
    tracking_metadata
) VALUES 
(
    'TechLeader Pro',
    'https://techleader.com',
    'market_leader',
    'premium',
    299.99,
    ARRAY['Advanced Analytics', 'AI Integration', 'Enterprise Security', 'API Access'],
    ARRAY['Strong Brand Recognition', 'Enterprise Customer Base', 'Advanced Technology'],
    ARRAY['High Pricing', 'Complex Setup', 'Limited SMB Support'],
    28.5,
    'high',
    'Enterprise-grade solutions with cutting-edge AI capabilities',
    ARRAY['Fortune 500', 'Enterprise', 'Government'],
    15.2,
    500,
    '{"founding_year": 2010, "headquarters": "San Francisco", "recent_funding": "Series C"}'
),
(
    'BudgetInnovate',
    'https://budgetinnovate.com',
    'challenger',
    'budget',
    49.99,
    ARRAY['Basic Analytics', 'Mobile App', 'Email Support', 'Basic Integrations'],
    ARRAY['Competitive Pricing', 'User-Friendly Interface', 'Quick Setup'],
    ARRAY['Limited Features', 'Basic Support', 'Scalability Concerns'],
    12.3,
    'medium',
    'Affordable, easy-to-use solutions for growing businesses',
    ARRAY['Small Business', 'Startups', 'Freelancers'],
    45.8,
    50,
    '{"founding_year": 2019, "headquarters": "Austin", "recent_funding": "Seed"}'
);
*/
-- Adding schema: database/customer_analytics_schema.sql
-- Customer Analytics & Retention Engine Database Schema
-- Creates customer_analytics table for CLV tracking, churn prediction, and retention campaigns

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop table if it exists (for development/updates)
-- DROP TABLE IF EXISTS customer_analytics CASCADE;

-- Create customer_analytics table
CREATE TABLE IF NOT EXISTS customer_analytics (
    -- Primary identification
    customer_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Customer Lifetime Value metrics
    clv_score DECIMAL(10,2) DEFAULT 0.00 NOT NULL CHECK (clv_score >= 0),
    clv_value VARCHAR(20) DEFAULT 'Low' CHECK (clv_value IN ('Low', 'Medium', 'High')),
    
    -- Churn prediction metrics
    churn_probability DECIMAL(5,2) DEFAULT 0.00 NOT NULL CHECK (churn_probability >= 0 AND churn_probability <= 100),
    churn_risk_level VARCHAR(20) DEFAULT 'Low' CHECK (churn_risk_level IN ('Low', 'Medium', 'High')),
    
    -- Customer segmentation
    customer_segment VARCHAR(50) DEFAULT 'Low_Stable',
    value_segment VARCHAR(20) DEFAULT 'Low' CHECK (value_segment IN ('Low', 'Medium', 'High')),
    growth_segment VARCHAR(20) DEFAULT 'Stable' CHECK (growth_segment IN ('Growth', 'Stable', 'Decline')),
    
    -- Behavior analysis scores
    behavior_score DECIMAL(5,2) DEFAULT 0.00 CHECK (behavior_score >= 0 AND behavior_score <= 100),
    behavior_type VARCHAR(50) DEFAULT 'At Risk',
    engagement_score DECIMAL(5,2) DEFAULT 0.00 CHECK (engagement_score >= 0 AND engagement_score <= 100),
    activity_score DECIMAL(5,2) DEFAULT 0.00 CHECK (activity_score >= 0 AND activity_score <= 100),
    
    -- Revenue and cost metrics
    total_revenue DECIMAL(12,2) DEFAULT 0.00 NOT NULL CHECK (total_revenue >= 0),
    acquisition_cost DECIMAL(10,2) DEFAULT 0.00 NOT NULL CHECK (acquisition_cost >= 0),
    average_order_value DECIMAL(10,2) DEFAULT 0.00 CHECK (average_order_value >= 0),
    total_orders INTEGER DEFAULT 0 CHECK (total_orders >= 0),
    revenue_growth DECIMAL(5,2) DEFAULT 0.00,
    
    -- Interaction tracking
    last_interaction TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_purchase_date TIMESTAMP WITH TIME ZONE,
    days_since_last_interaction INTEGER DEFAULT 0,
    average_order_interval INTEGER DEFAULT 0,
    
    -- Campaign and retention
    retention_campaign_active BOOLEAN DEFAULT FALSE,
    retention_campaign_type VARCHAR(50),
    campaign_trigger_count INTEGER DEFAULT 0,
    last_campaign_date TIMESTAMP WITH TIME ZONE,
    
    -- Support and engagement
    customer_service_tickets INTEGER DEFAULT 0 CHECK (customer_service_tickets >= 0),
    support_requests INTEGER DEFAULT 0 CHECK (support_requests >= 0),
    email_engagement_rate DECIMAL(5,2) DEFAULT 0.00 CHECK (email_engagement_rate >= 0 AND email_engagement_rate <= 100),
    
    -- Social and referral metrics
    social_engagement_score DECIMAL(5,2) DEFAULT 0.00 CHECK (social_engagement_score >= 0 AND social_engagement_score <= 100),
    referral_count INTEGER DEFAULT 0 CHECK (referral_count >= 0),
    successful_referrals INTEGER DEFAULT 0 CHECK (successful_referrals >= 0),
    
    -- Metadata and flexible data
    metadata JSONB DEFAULT '{}',
    segment_recommendations JSONB DEFAULT '[]',
    component_scores JSONB DEFAULT '{}',
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    -- Analytics tracking
    analytics_version VARCHAR(10) DEFAULT '1.0',
    last_analytics_update TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    calculation_count INTEGER DEFAULT 0
);

-- Create indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_customer_analytics_clv_score ON customer_analytics(clv_score DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_churn_probability ON customer_analytics(churn_probability DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_risk_level ON customer_analytics(churn_risk_level);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_segment ON customer_analytics(customer_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_value_segment ON customer_analytics(value_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_growth_segment ON customer_analytics(growth_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_behavior_score ON customer_analytics(behavior_score DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_total_revenue ON customer_analytics(total_revenue DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_last_interaction ON customer_analytics(last_interaction DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_retention_campaign ON customer_analytics(retention_campaign_active);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_created_at ON customer_analytics(created_at DESC);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_customer_analytics_segment_risk ON customer_analytics(customer_segment, churn_risk_level);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_value_growth ON customer_analytics(value_segment, growth_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_revenue_behavior ON customer_analytics(total_revenue DESC, behavior_score DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_customer_analytics_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.last_analytics_update = NOW();
    NEW.calculation_count = OLD.calculation_count + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger for updated_at
DROP TRIGGER IF EXISTS update_customer_analytics_updated_at ON customer_analytics;
CREATE TRIGGER update_customer_analytics_updated_at
    BEFORE UPDATE ON customer_analytics
    FOR EACH ROW
    EXECUTE FUNCTION update_customer_analytics_updated_at();

-- Create function to automatically update days_since_last_interaction
CREATE OR REPLACE FUNCTION update_days_since_last_interaction()
RETURNS TRIGGER AS $$
BEGIN
    NEW.days_since_last_interaction = EXTRACT(DAYS FROM NOW() - NEW.last_interaction);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger for days_since_last_interaction
DROP TRIGGER IF EXISTS update_days_since_last_interaction ON customer_analytics;
CREATE TRIGGER update_days_since_last_interaction
    BEFORE INSERT OR UPDATE ON customer_analytics
    FOR EACH ROW
    EXECUTE FUNCTION update_days_since_last_interaction();

-- Create views for common analytics queries

-- High-value customers view
CREATE OR REPLACE VIEW high_value_customers AS
SELECT 
    customer_id,
    clv_score,
    total_revenue,
    customer_segment,
    last_interaction,
    retention_campaign_active
FROM customer_analytics
WHERE value_segment = 'High'
ORDER BY clv_score DESC;

-- High churn risk customers view
CREATE OR REPLACE VIEW high_churn_risk_customers AS
SELECT 
    customer_id,
    churn_probability,
    churn_risk_level,
    customer_segment,
    last_interaction,
    retention_campaign_active,
    total_revenue
FROM customer_analytics
WHERE churn_risk_level = 'High'
ORDER BY churn_probability DESC;

-- Customer segments summary view
CREATE OR REPLACE VIEW customer_segments_summary AS
SELECT 
    customer_segment,
    COUNT(*) as customer_count,
    AVG(total_revenue) as avg_revenue,
    AVG(clv_score) as avg_clv_score,
    AVG(churn_probability) as avg_churn_probability,
    AVG(behavior_score) as avg_behavior_score
FROM customer_analytics
GROUP BY customer_segment
ORDER BY customer_count DESC;

-- Retention campaign performance view
CREATE OR REPLACE VIEW retention_campaign_performance AS
SELECT 
    retention_campaign_type,
    COUNT(*) as campaign_count,
    AVG(clv_score) as avg_clv_score,
    AVG(churn_probability) as avg_churn_probability,
    AVG(revenue_growth) as avg_revenue_growth
FROM customer_analytics
WHERE retention_campaign_active = TRUE
GROUP BY retention_campaign_type
ORDER BY campaign_count DESC;

-- Create functions for common analytics operations

-- Function to get customer analytics summary
CREATE OR REPLACE FUNCTION get_customer_analytics_summary(target_customer_id UUID)
RETURNS TABLE (
    customer_id UUID,
    clv_score DECIMAL,
    churn_probability DECIMAL,
    customer_segment VARCHAR,
    behavior_score DECIMAL,
    total_revenue DECIMAL,
    risk_level VARCHAR,
    last_interaction TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ca.customer_id,
        ca.clv_score,
        ca.churn_probability,
        ca.customer_segment,
        ca.behavior_score,
        ca.total_revenue,
        ca.churn_risk_level,
        ca.last_interaction
    FROM customer_analytics ca
    WHERE ca.customer_id = target_customer_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get customers by segment
CREATE OR REPLACE FUNCTION get_customers_by_segment(target_segment VARCHAR)
RETURNS TABLE (
    customer_id UUID,
    clv_score DECIMAL,
    churn_probability DECIMAL,
    total_revenue DECIMAL,
    last_interaction TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ca.customer_id,
        ca.clv_score,
        ca.churn_probability,
        ca.total_revenue,
        ca.last_interaction
    FROM customer_analytics ca
    WHERE ca.customer_segment = target_segment
    ORDER BY ca.clv_score DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate segment distribution
CREATE OR REPLACE FUNCTION calculate_segment_distribution()
RETURNS TABLE (
    segment VARCHAR,
    customer_count BIGINT,
    percentage DECIMAL,
    avg_clv DECIMAL,
    avg_churn_probability DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ca.customer_segment as segment,
        COUNT(*) as customer_count,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as percentage,
        ROUND(AVG(ca.clv_score), 2) as avg_clv,
        ROUND(AVG(ca.churn_probability), 2) as avg_churn_probability
    FROM customer_analytics ca
    GROUP BY ca.customer_segment
    ORDER BY customer_count DESC;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT ALL ON customer_analytics TO authenticated;
GRANT ALL ON high_value_customers TO authenticated;
GRANT ALL ON high_churn_risk_customers TO authenticated;
GRANT ALL ON customer_segments_summary TO authenticated;
GRANT ALL ON retention_campaign_performance TO authenticated;

-- Grant function permissions
GRANT EXECUTE ON FUNCTION get_customer_analytics_summary(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_customers_by_segment(VARCHAR) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_segment_distribution() TO authenticated;

-- Row Level Security (RLS) policies
ALTER TABLE customer_analytics ENABLE ROW LEVEL SECURITY;

-- Policy for customers to view their own analytics
CREATE POLICY "Users can view own analytics" ON customer_analytics
    FOR SELECT USING (auth.uid() = customer_id);

-- Policy for customers to update their own analytics
CREATE POLICY "Users can update own analytics" ON customer_analytics
    FOR UPDATE USING (auth.uid() = customer_id);

-- Policy for service role to manage all analytics (for edge functions)
CREATE POLICY "Service role can manage all analytics" ON customer_analytics
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Add comments for documentation
COMMENT ON TABLE customer_analytics IS 'Customer analytics and retention tracking table for CLV, churn prediction, and segmentation';
COMMENT ON COLUMN customer_analytics.customer_id IS 'Reference to auth.users table';
COMMENT ON COLUMN customer_analytics.clv_score IS 'Customer Lifetime Value score (0-100)';
COMMENT ON COLUMN customer_analytics.churn_probability IS 'Churn probability percentage (0-100)';
COMMENT ON COLUMN customer_analytics.customer_segment IS 'Combined value and growth segment (e.g., High_Growth)';
COMMENT ON COLUMN customer_analytics.behavior_score IS 'Overall customer behavior engagement score (0-100)';
COMMENT ON COLUMN customer_analytics.metadata IS 'Flexible JSON metadata for additional analytics data';
COMMENT ON COLUMN customer_analytics.segment_recommendations IS 'JSON array of recommended actions for the customer segment';

-- Insert sample data (for development/testing)
-- Uncomment the following lines if you want to insert sample data
/*
INSERT INTO customer_analytics (
    customer_id,
    clv_score,
    clv_value,
    churn_probability,
    churn_risk_level,
    customer_segment,
    value_segment,
    growth_segment,
    total_revenue,
    acquisition_cost,
    last_interaction
) VALUES 
    (uuid_generate_v4(), 85.50, 'High', 15.20, 'Low', 'High_Growth', 'High', 'Growth', 2500.00, 150.00, NOW() - INTERVAL '2 days'),
    (uuid_generate_v4(), 45.30, 'Medium', 65.80, 'Medium', 'Medium_Stable', 'Medium', 'Stable', 1200.00, 200.00, NOW() - INTERVAL '15 days'),
    (uuid_generate_v4(), 25.80, 'Low', 85.60, 'High', 'Low_Decline', 'Low', 'Decline', 300.00, 100.00, NOW() - INTERVAL '45 days')
ON CONFLICT (customer_id) DO NOTHING;
*/
-- Adding schema: database/data_monetization_schema.sql
-- =====================================================
-- IMPROVEMENT #21: Data Monetization & API Access
-- =====================================================
-- Description: Monetize platform data through APIs and provide aggregated insights
-- Tables: 5 (data_products, data_consumers, data_access_logs, aggregated_insights, revenue_tracking)
-- Features: Data marketplace, API management, revenue tracking, quality metrics
-- Created: 2025-10-30

-- =====================================================
-- Table 1: data_products - Define available data offerings
-- =====================================================
CREATE TABLE IF NOT EXISTS data_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_name VARCHAR(255) NOT NULL,
    product_type VARCHAR(100) NOT NULL, -- market_insights, trading_signals, performance_metrics, agent_analytics, portfolio_data
    description TEXT NOT NULL,
    data_category VARCHAR(100) NOT NULL, -- real_time, historical, aggregated, raw
    pricing_model VARCHAR(50) NOT NULL, -- free, subscription, pay_per_call, tiered
    base_price_usd DECIMAL(10, 2) DEFAULT 0.00,
    price_per_call_usd DECIMAL(10, 4) DEFAULT 0.00,
    monthly_subscription_usd DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Data specifications
    data_format VARCHAR(50) NOT NULL DEFAULT 'json', -- json, csv, xml, parquet
    update_frequency VARCHAR(50) NOT NULL, -- real_time, hourly, daily, weekly, monthly
    data_retention_days INTEGER DEFAULT 365,
    sample_size INTEGER DEFAULT 1000,
    
    -- Quality metrics
    data_quality_score DECIMAL(5, 2) DEFAULT 95.00, -- 0-100
    freshness_score DECIMAL(5, 2) DEFAULT 100.00, -- 0-100
    completeness_percentage DECIMAL(5, 2) DEFAULT 100.00, -- 0-100
    accuracy_percentage DECIMAL(5, 2) DEFAULT 99.50, -- 0-100
    
    -- Access control
    requires_approval BOOLEAN DEFAULT false,
    access_tier VARCHAR(50) DEFAULT 'public', -- public, premium, enterprise
    rate_limit_per_hour INTEGER DEFAULT 100,
    rate_limit_per_day INTEGER DEFAULT 1000,
    
    -- Metadata
    total_consumers INTEGER DEFAULT 0,
    total_api_calls BIGINT DEFAULT 0,
    total_revenue_usd DECIMAL(12, 2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_quality_score CHECK (data_quality_score >= 0 AND data_quality_score <= 100),
    CONSTRAINT valid_freshness CHECK (freshness_score >= 0 AND freshness_score <= 100),
    CONSTRAINT valid_completeness CHECK (completeness_percentage >= 0 AND completeness_percentage <= 100),
    CONSTRAINT valid_accuracy CHECK (accuracy_percentage >= 0 AND accuracy_percentage <= 100)
);

-- =====================================================
-- Table 2: data_consumers - Manage enterprise clients
-- =====================================================
CREATE TABLE IF NOT EXISTS data_consumers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consumer_name VARCHAR(255) NOT NULL,
    consumer_type VARCHAR(100) NOT NULL, -- individual, startup, enterprise, research, hedge_fund
    email VARCHAR(255) NOT NULL UNIQUE,
    company_name VARCHAR(255),
    industry VARCHAR(100),
    
    -- API credentials
    api_key VARCHAR(255) NOT NULL UNIQUE,
    api_secret VARCHAR(255) NOT NULL,
    webhook_url VARCHAR(500),
    
    -- Subscription details
    subscription_tier VARCHAR(50) NOT NULL DEFAULT 'free', -- free, basic, professional, enterprise, custom
    monthly_quota INTEGER DEFAULT 1000,
    used_quota INTEGER DEFAULT 0,
    overage_allowed BOOLEAN DEFAULT false,
    
    -- Billing information
    billing_cycle VARCHAR(20) DEFAULT 'monthly', -- monthly, quarterly, annual
    next_billing_date DATE,
    payment_method VARCHAR(50), -- credit_card, wire_transfer, crypto
    auto_renew BOOLEAN DEFAULT true,
    
    -- Usage statistics
    total_api_calls BIGINT DEFAULT 0,
    total_spent_usd DECIMAL(12, 2) DEFAULT 0.00,
    average_daily_calls INTEGER DEFAULT 0,
    last_api_call_at TIMESTAMPTZ,
    
    -- Access control
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    approved_at TIMESTAMPTZ,
    approved_by UUID,
    
    -- Metadata
    notes TEXT,
    tags TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_used_quota CHECK (used_quota >= 0 AND used_quota <= monthly_quota + 10000)
);

-- =====================================================
-- Table 3: data_access_logs - Track API usage and billing
-- =====================================================
CREATE TABLE IF NOT EXISTS data_access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consumer_id UUID NOT NULL REFERENCES data_consumers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES data_products(id) ON DELETE CASCADE,
    
    -- Request details
    request_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    request_method VARCHAR(10) NOT NULL, -- GET, POST
    request_endpoint VARCHAR(500) NOT NULL,
    request_parameters JSONB,
    
    -- Response details
    response_status INTEGER NOT NULL, -- 200, 400, 401, 429, 500
    response_time_ms INTEGER NOT NULL,
    response_size_bytes INTEGER NOT NULL,
    data_records_returned INTEGER DEFAULT 0,
    
    -- Billing
    billable BOOLEAN DEFAULT true,
    cost_usd DECIMAL(10, 4) DEFAULT 0.00,
    billing_status VARCHAR(50) DEFAULT 'pending', -- pending, invoiced, paid, failed
    
    -- Quality metrics
    cache_hit BOOLEAN DEFAULT false,
    error_code VARCHAR(50),
    error_message TEXT,
    
    -- Metadata
    ip_address VARCHAR(45),
    user_agent TEXT,
    api_version VARCHAR(20),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- Table 4: aggregated_insights - Store processed market intelligence
-- =====================================================
CREATE TABLE IF NOT EXISTS aggregated_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    insight_type VARCHAR(100) NOT NULL, -- market_trends, agent_performance, portfolio_analytics, trading_signals, risk_analysis
    insight_category VARCHAR(100) NOT NULL, -- crypto, stocks, forex, commodities, ai_agents
    
    -- Insight data
    title VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    detailed_analysis TEXT,
    key_metrics JSONB NOT NULL, -- Flexible JSON structure for various metrics
    
    -- Time period
    time_period VARCHAR(50) NOT NULL, -- hourly, daily, weekly, monthly, quarterly
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    
    -- Data source
    data_sources TEXT[], -- List of source systems
    total_data_points INTEGER NOT NULL DEFAULT 0,
    confidence_level DECIMAL(5, 2) DEFAULT 85.00, -- 0-100
    
    -- Market impact
    market_impact VARCHAR(50), -- high, medium, low
    actionable_recommendations TEXT[],
    predicted_trend VARCHAR(50), -- bullish, bearish, neutral, volatile
    trend_confidence DECIMAL(5, 2) DEFAULT 75.00,
    
    -- Access control
    access_tier VARCHAR(50) DEFAULT 'premium', -- public, premium, enterprise
    is_published BOOLEAN DEFAULT true,
    views_count INTEGER DEFAULT 0,
    
    -- Metadata
    tags TEXT[],
    related_insights UUID[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_confidence CHECK (confidence_level >= 0 AND confidence_level <= 100),
    CONSTRAINT valid_trend_confidence CHECK (trend_confidence >= 0 AND trend_confidence <= 100)
);

-- =====================================================
-- Table 5: revenue_tracking - Monitor data monetization earnings
-- =====================================================
CREATE TABLE IF NOT EXISTS revenue_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    revenue_date DATE NOT NULL,
    revenue_type VARCHAR(100) NOT NULL, -- subscription, api_calls, overage, one_time, enterprise_deal
    
    -- Revenue details
    product_id UUID REFERENCES data_products(id) ON DELETE SET NULL,
    consumer_id UUID REFERENCES data_consumers(id) ON DELETE SET NULL,
    
    -- Amounts
    gross_revenue_usd DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    platform_fee_usd DECIMAL(12, 2) DEFAULT 0.00, -- 10% platform fee
    net_revenue_usd DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    
    -- Volume metrics
    api_calls_count INTEGER DEFAULT 0,
    unique_consumers_count INTEGER DEFAULT 1,
    
    -- Breakdown by tier
    free_tier_calls INTEGER DEFAULT 0,
    basic_tier_revenue_usd DECIMAL(10, 2) DEFAULT 0.00,
    professional_tier_revenue_usd DECIMAL(10, 2) DEFAULT 0.00,
    enterprise_tier_revenue_usd DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Payment details
    payment_status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed, refunded
    payment_method VARCHAR(50),
    transaction_id VARCHAR(255),
    payment_date DATE,
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_revenue CHECK (gross_revenue_usd >= 0),
    CONSTRAINT valid_net_revenue CHECK (net_revenue_usd >= 0)
);

-- =====================================================
-- Indexes for Performance
-- =====================================================

-- data_products indexes
CREATE INDEX IF NOT EXISTS idx_data_products_type ON data_products(product_type);
CREATE INDEX IF NOT EXISTS idx_data_products_category ON data_products(data_category);
CREATE INDEX IF NOT EXISTS idx_data_products_pricing ON data_products(pricing_model);
CREATE INDEX IF NOT EXISTS idx_data_products_active ON data_products(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_data_products_featured ON data_products(is_featured) WHERE is_featured = true;

-- data_consumers indexes
CREATE INDEX IF NOT EXISTS idx_data_consumers_api_key ON data_consumers(api_key);
CREATE INDEX IF NOT EXISTS idx_data_consumers_email ON data_consumers(email);
CREATE INDEX IF NOT EXISTS idx_data_consumers_tier ON data_consumers(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_data_consumers_active ON data_consumers(is_active) WHERE is_active = true;

-- data_access_logs indexes
CREATE INDEX IF NOT EXISTS idx_data_access_consumer ON data_access_logs(consumer_id);
CREATE INDEX IF NOT EXISTS idx_data_access_product ON data_access_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_data_access_timestamp ON data_access_logs(request_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_data_access_billable ON data_access_logs(billable) WHERE billable = true;
CREATE INDEX IF NOT EXISTS idx_data_access_status ON data_access_logs(response_status);

-- aggregated_insights indexes
CREATE INDEX IF NOT EXISTS idx_insights_type ON aggregated_insights(insight_type);
CREATE INDEX IF NOT EXISTS idx_insights_category ON aggregated_insights(insight_category);
CREATE INDEX IF NOT EXISTS idx_insights_period ON aggregated_insights(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_insights_published ON aggregated_insights(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_insights_access_tier ON aggregated_insights(access_tier);

-- revenue_tracking indexes
CREATE INDEX IF NOT EXISTS idx_revenue_date ON revenue_tracking(revenue_date DESC);
CREATE INDEX IF NOT EXISTS idx_revenue_type ON revenue_tracking(revenue_type);
CREATE INDEX IF NOT EXISTS idx_revenue_product ON revenue_tracking(product_id);
CREATE INDEX IF NOT EXISTS idx_revenue_consumer ON revenue_tracking(consumer_id);
CREATE INDEX IF NOT EXISTS idx_revenue_status ON revenue_tracking(payment_status);

-- =====================================================
-- Functions and Triggers
-- =====================================================

-- Function to update data_products updated_at timestamp
CREATE OR REPLACE FUNCTION update_data_products_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_data_products_timestamp
    BEFORE UPDATE ON data_products
    FOR EACH ROW
    EXECUTE FUNCTION update_data_products_updated_at();

-- Function to update data_consumers updated_at timestamp
CREATE OR REPLACE FUNCTION update_data_consumers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_data_consumers_timestamp
    BEFORE UPDATE ON data_consumers
    FOR EACH ROW
    EXECUTE FUNCTION update_data_consumers_updated_at();

-- Function to calculate net revenue automatically
CREATE OR REPLACE FUNCTION calculate_net_revenue()
RETURNS TRIGGER AS $$
BEGIN
    NEW.platform_fee_usd = NEW.gross_revenue_usd * 0.10; -- 10% platform fee
    NEW.net_revenue_usd = NEW.gross_revenue_usd - NEW.platform_fee_usd;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_net_revenue
    BEFORE INSERT OR UPDATE ON revenue_tracking
    FOR EACH ROW
    EXECUTE FUNCTION calculate_net_revenue();

-- Function to update consumer quota usage
CREATE OR REPLACE FUNCTION update_consumer_quota()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.response_status = 200 AND NEW.billable = true THEN
        UPDATE data_consumers
        SET 
            used_quota = used_quota + 1,
            total_api_calls = total_api_calls + 1,
            last_api_call_at = NEW.request_timestamp
        WHERE id = NEW.consumer_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_consumer_quota
    AFTER INSERT ON data_access_logs
    FOR EACH ROW
    EXECUTE FUNCTION update_consumer_quota();

-- Function to update product statistics
CREATE OR REPLACE FUNCTION update_product_statistics()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.response_status = 200 AND NEW.billable = true THEN
        UPDATE data_products
        SET 
            total_api_calls = total_api_calls + 1,
            total_revenue_usd = total_revenue_usd + NEW.cost_usd
        WHERE id = NEW.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_statistics
    AFTER INSERT ON data_access_logs
    FOR EACH ROW
    EXECUTE FUNCTION update_product_statistics();

-- =====================================================
-- Sample Data for Testing
-- =====================================================

-- Insert sample data products
INSERT INTO data_products (product_name, product_type, description, data_category, pricing_model, base_price_usd, monthly_subscription_usd, data_format, update_frequency, data_quality_score, freshness_score, access_tier, rate_limit_per_hour, is_featured) VALUES
('Real-Time Market Insights API', 'market_insights', 'Live market data with AI-powered trend analysis and predictions', 'real_time', 'subscription', 0.00, 299.00, 'json', 'real_time', 98.50, 100.00, 'premium', 500, true),
('AI Agent Performance Metrics', 'agent_analytics', 'Comprehensive performance data for all AI agents on the platform', 'aggregated', 'pay_per_call', 0.00, 0.00, 'json', 'hourly', 99.20, 98.50, 'public', 1000, true),
('Historical Trading Signals', 'trading_signals', '5-year historical trading signals with backtested results', 'historical', 'tiered', 499.00, 0.00, 'csv', 'daily', 97.80, 95.00, 'premium', 100, false),
('Portfolio Analytics Dashboard Data', 'portfolio_data', 'Aggregated portfolio performance metrics and optimization insights', 'aggregated', 'subscription', 0.00, 499.00, 'json', 'daily', 99.50, 99.00, 'enterprise', 200, true),
('Market Sentiment Analysis', 'market_insights', 'Real-time sentiment analysis from social media and news sources', 'real_time', 'subscription', 0.00, 199.00, 'json', 'real_time', 96.50, 100.00, 'premium', 300, false);

-- Update product IDs for reference
DO $$
DECLARE
    product_1_id UUID;
    product_2_id UUID;
BEGIN
    SELECT id INTO product_1_id FROM data_products WHERE product_name = 'Real-Time Market Insights API' LIMIT 1;
    SELECT id INTO product_2_id FROM data_products WHERE product_name = 'AI Agent Performance Metrics' LIMIT 1;
    
    -- Insert sample data consumers
    INSERT INTO data_consumers (consumer_name, consumer_type, email, company_name, industry, api_key, api_secret, subscription_tier, monthly_quota, used_quota, total_api_calls, total_spent_usd, is_active, is_verified) VALUES
    ('TechVenture Analytics', 'enterprise', 'api@techventure.io', 'TechVenture Inc', 'Fintech', 'tvk_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'enterprise', 100000, 45230, 145230, 14999.00, true, true),
    ('DataQuant Research', 'research', 'research@dataquant.edu', 'DataQuant University', 'Research', 'dqr_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'professional', 10000, 7820, 27820, 1499.00, true, true),
    ('AlgoTrade Systems', 'startup', 'dev@algotrade.com', 'AlgoTrade', 'Trading', 'ats_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'basic', 1000, 650, 3650, 299.00, true, true),
    ('HedgeFund Capital', 'hedge_fund', 'api@hedgefund.capital', 'HedgeFund Capital LLC', 'Investment', 'hfc_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'enterprise', 50000, 28450, 78450, 7999.00, true, true);
    
    -- Insert sample access logs (last 7 days)
    INSERT INTO data_access_logs (consumer_id, product_id, request_method, request_endpoint, response_status, response_time_ms, response_size_bytes, data_records_returned, billable, cost_usd, request_timestamp)
    SELECT 
        c.id,
        product_1_id,
        'GET',
        '/api/v1/market-insights',
        200,
        floor(random() * 500 + 50)::INTEGER,
        floor(random() * 50000 + 5000)::INTEGER,
        floor(random() * 1000 + 100)::INTEGER,
        true,
        0.05,
        NOW() - (random() * interval '7 days')
    FROM data_consumers c
    CROSS JOIN generate_series(1, 10)
    WHERE c.is_active = true;
    
    -- Insert aggregated insights
    INSERT INTO aggregated_insights (insight_type, insight_category, title, summary, detailed_analysis, key_metrics, time_period, period_start, period_end, confidence_level, market_impact, predicted_trend, trend_confidence, access_tier, is_published) VALUES
    ('market_trends', 'crypto', 'Bitcoin Bullish Momentum Building', 'Strong buying pressure detected across major exchanges with increasing institutional interest', 'Technical analysis shows breakout above key resistance levels with volume confirmation. On-chain metrics indicate accumulation by long-term holders. Institutional flows remain positive with 24% increase in corporate treasury allocations.', '{"price_change_24h": 5.2, "volume_increase": 34, "institutional_flow": 245000000, "sentiment_score": 82}', 'daily', NOW() - interval '1 day', NOW(), 88.50, 'high', 'bullish', 85.00, 'premium', true),
    ('agent_performance', 'ai_agents', 'Top-Performing AI Agents Q4 2025', 'Analysis of best-performing AI agents with 95%+ accuracy rates', 'Comprehensive performance review identifies 12 AI agents exceeding benchmark metrics. Key success factors include advanced ML algorithms, real-time data integration, and adaptive learning capabilities. Average ROI improvement of 340% compared to baseline.', '{"top_agents_count": 12, "avg_accuracy": 96.7, "avg_roi": 340, "total_trades": 15680}', 'quarterly', NOW() - interval '90 days', NOW(), 94.00, 'medium', 'neutral', 90.00, 'public', true),
    ('trading_signals', 'forex', 'EUR/USD Technical Breakout Alert', 'Major currency pair showing strong technical setup for bullish reversal', 'Multiple timeframe analysis confirms bullish divergence on RSI and MACD. Price action formed higher lows while indicators showed higher lows, suggesting accumulation. Key resistance at 1.0950 with targets at 1.1100.', '{"current_price": 1.0875, "support": 1.0750, "resistance": 1.0950, "target": 1.1100, "stop_loss": 1.0820}', 'hourly', NOW() - interval '6 hours', NOW(), 82.00, 'medium', 'bullish', 78.50, 'premium', true);
    
    -- Insert revenue tracking records
    INSERT INTO revenue_tracking (revenue_date, revenue_type, product_id, consumer_id, gross_revenue_usd, api_calls_count, payment_status, payment_method)
    SELECT 
        CURRENT_DATE - (random() * 30)::INTEGER,
        'api_calls',
        product_1_id,
        c.id,
        floor(random() * 1000 + 100)::DECIMAL,
        floor(random() * 500 + 50)::INTEGER,
        'completed',
        'credit_card'
    FROM data_consumers c
    WHERE c.is_active = true;
    
    -- Add monthly subscription revenue
    INSERT INTO revenue_tracking (revenue_date, revenue_type, product_id, gross_revenue_usd, unique_consumers_count, payment_status, payment_method)
    VALUES
    (CURRENT_DATE, 'subscription', product_1_id, 2997.00, 10, 'completed', 'credit_card'),
    (CURRENT_DATE - 1, 'subscription', product_1_id, 1499.00, 5, 'completed', 'wire_transfer');
END $$;

-- =====================================================
-- Views for Analytics
-- =====================================================

-- View: Daily revenue summary
CREATE OR REPLACE VIEW daily_revenue_summary AS
SELECT 
    revenue_date,
    SUM(gross_revenue_usd) as total_gross_revenue,
    SUM(net_revenue_usd) as total_net_revenue,
    SUM(api_calls_count) as total_api_calls,
    COUNT(DISTINCT consumer_id) as unique_consumers,
    AVG(gross_revenue_usd) as avg_revenue_per_transaction
FROM revenue_tracking
WHERE payment_status = 'completed'
GROUP BY revenue_date
ORDER BY revenue_date DESC;

-- View: Product performance metrics
CREATE OR REPLACE VIEW product_performance_metrics AS
SELECT 
    dp.id,
    dp.product_name,
    dp.product_type,
    dp.pricing_model,
    dp.total_consumers,
    dp.total_api_calls,
    dp.total_revenue_usd,
    dp.data_quality_score,
    dp.freshness_score,
    COUNT(DISTINCT dal.consumer_id) as active_consumers_30d,
    AVG(dal.response_time_ms) as avg_response_time_ms,
    SUM(CASE WHEN dal.response_status = 200 THEN 1 ELSE 0 END)::FLOAT / NULLIF(COUNT(*), 0) * 100 as success_rate
FROM data_products dp
LEFT JOIN data_access_logs dal ON dp.id = dal.product_id 
    AND dal.request_timestamp > NOW() - interval '30 days'
GROUP BY dp.id, dp.product_name, dp.product_type, dp.pricing_model, 
         dp.total_consumers, dp.total_api_calls, dp.total_revenue_usd,
         dp.data_quality_score, dp.freshness_score
ORDER BY dp.total_revenue_usd DESC;

-- View: Consumer usage analytics
CREATE OR REPLACE VIEW consumer_usage_analytics AS
SELECT 
    dc.id,
    dc.consumer_name,
    dc.consumer_type,
    dc.subscription_tier,
    dc.monthly_quota,
    dc.used_quota,
    (dc.used_quota::FLOAT / NULLIF(dc.monthly_quota, 0) * 100) as quota_usage_percentage,
    dc.total_api_calls,
    dc.total_spent_usd,
    COUNT(DISTINCT dal.product_id) as products_accessed,
    MAX(dal.request_timestamp) as last_access_time,
    AVG(CASE WHEN dal.response_status = 200 THEN 1 ELSE 0 END)::FLOAT * 100 as success_rate
FROM data_consumers dc
LEFT JOIN data_access_logs dal ON dc.id = dal.consumer_id
    AND dal.request_timestamp > NOW() - interval '30 days'
GROUP BY dc.id, dc.consumer_name, dc.consumer_type, dc.subscription_tier,
         dc.monthly_quota, dc.used_quota, dc.total_api_calls, dc.total_spent_usd
ORDER BY dc.total_spent_usd DESC;

-- =====================================================
-- Grant Permissions (Adjust as needed for your setup)
-- =====================================================
-- Note: In production, configure RLS (Row Level Security) policies

-- GRANT SELECT, INSERT, UPDATE ON data_products TO authenticated;
-- GRANT SELECT ON data_products TO anon;
-- GRANT ALL ON data_consumers TO authenticated;
-- GRANT INSERT ON data_access_logs TO authenticated;
-- GRANT SELECT ON aggregated_insights TO authenticated;
-- GRANT SELECT ON revenue_tracking TO authenticated;

-- =====================================================
-- Success Message
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE '✅ Data Monetization Schema Created Successfully!';
    RAISE NOTICE '📊 Tables: 5 (data_products, data_consumers, data_access_logs, aggregated_insights, revenue_tracking)';
    RAISE NOTICE '📈 Views: 3 (daily_revenue_summary, product_performance_metrics, consumer_usage_analytics)';
    RAISE NOTICE '🔧 Functions: 4 automated triggers for quota tracking and revenue calculation';
    RAISE NOTICE '✨ Sample data seeded for testing';
END $$;

-- Adding schema: database/idea_validations_schema.sql
-- AI-Powered Idea Validator Schema
-- Comprehensive validation tracking with market research, risk assessment, and ROI projections

CREATE TABLE IF NOT EXISTS idea_validations (
    validation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_idea_id UUID NOT NULL,
    viability_score DECIMAL(5,2) NOT NULL, -- 0-100 score
    validation_status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
    validated_at TIMESTAMP DEFAULT NOW(),
    
    -- Market Research Data
    market_research_data JSONB DEFAULT '{}'::jsonb, -- competitor analysis, pricing research, market size
    
    -- Risk Assessment
    risk_assessment JSONB DEFAULT '{}'::jsonb, -- technical, market, competition risks
    
    -- ROI Projection
    roi_projection JSONB DEFAULT '{}'::jsonb, -- revenue potential, cost estimates, timeline
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Foreign key relationship
    CONSTRAINT fk_agent_idea FOREIGN KEY (agent_idea_id) REFERENCES agent_ideas(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_idea_validations_agent_idea_id ON idea_validations(agent_idea_id);
CREATE INDEX IF NOT EXISTS idx_idea_validations_viability_score ON idea_validations(viability_score DESC);
CREATE INDEX IF NOT EXISTS idx_idea_validations_status ON idea_validations(validation_status);
CREATE INDEX IF NOT EXISTS idx_idea_validations_validated_at ON idea_validations(validated_at DESC);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_idea_validations_composite ON idea_validations(agent_idea_id, validation_status, validated_at DESC);

-- Enable Row Level Security
ALTER TABLE idea_validations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for public access (adjust based on your security requirements)
CREATE POLICY "Enable read access for all users" ON idea_validations
    FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON idea_validations
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON idea_validations
    FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all users" ON idea_validations
    FOR DELETE USING (true);

-- Sample data for testing
INSERT INTO idea_validations (agent_idea_id, viability_score, validation_status, market_research_data, risk_assessment, roi_projection)
SELECT 
    id,
    (RANDOM() * 40 + 60)::DECIMAL(5,2), -- Score between 60-100
    'completed',
    jsonb_build_object(
        'market_size', '$' || (RANDOM() * 500 + 100)::INT || 'M',
        'competitors', ARRAY['Competitor A', 'Competitor B', 'Competitor C'],
        'competitive_advantage', 'AI-powered automation with 10x efficiency',
        'target_audience_size', (RANDOM() * 1000000 + 100000)::INT,
        'pricing_research', jsonb_build_object(
            'avg_competitor_price', (RANDOM() * 100 + 20)::INT,
            'recommended_price', (RANDOM() * 80 + 30)::INT,
            'pricing_strategy', 'value-based pricing'
        )
    ),
    jsonb_build_object(
        'technical_risk', jsonb_build_object(
            'level', CASE WHEN RANDOM() > 0.7 THEN 'high' WHEN RANDOM() > 0.4 THEN 'medium' ELSE 'low' END,
            'score', (RANDOM() * 40 + 60)::INT,
            'factors', ARRAY['API dependencies', 'Scalability challenges']
        ),
        'market_risk', jsonb_build_object(
            'level', CASE WHEN RANDOM() > 0.7 THEN 'high' WHEN RANDOM() > 0.4 THEN 'medium' ELSE 'low' END,
            'score', (RANDOM() * 40 + 60)::INT,
            'factors', ARRAY['Market saturation', 'Changing regulations']
        ),
        'competition_risk', jsonb_build_object(
            'level', CASE WHEN RANDOM() > 0.7 THEN 'high' WHEN RANDOM() > 0.4 THEN 'medium' ELSE 'low' END,
            'score', (RANDOM() * 40 + 60)::INT,
            'factors', ARRAY['Established players', 'Low barriers to entry']
        )
    ),
    jsonb_build_object(
        'revenue_potential', jsonb_build_object(
            'monthly', '$' || (RANDOM() * 50000 + 5000)::INT,
            'yearly', '$' || (RANDOM() * 600000 + 60000)::INT,
            'year_3', '$' || (RANDOM() * 2000000 + 500000)::INT
        ),
        'cost_estimates', jsonb_build_object(
            'development', '$' || (RANDOM() * 30000 + 10000)::INT,
            'monthly_ops', '$' || (RANDOM() * 5000 + 1000)::INT,
            'marketing', '$' || (RANDOM() * 10000 + 2000)::INT
        ),
        'roi_metrics', jsonb_build_object(
            'payback_period', (RANDOM() * 12 + 3)::INT || ' months',
            'roi_percentage', (RANDOM() * 300 + 100)::INT || '%',
            'break_even', (RANDOM() * 500 + 100)::INT || ' customers'
        ),
        'timeline', jsonb_build_object(
            'mvp', (RANDOM() * 2 + 1)::INT || ' months',
            'launch', (RANDOM() * 3 + 2)::INT || ' months',
            'profitability', (RANDOM() * 8 + 4)::INT || ' months'
        )
    )
FROM agent_ideas
LIMIT 3
ON CONFLICT DO NOTHING;

COMMENT ON TABLE idea_validations IS 'AI-powered comprehensive idea validation with market research, risk assessment, and ROI projections';
COMMENT ON COLUMN idea_validations.viability_score IS 'Overall viability score from 0-100 based on multiple factors';
COMMENT ON COLUMN idea_validations.market_research_data IS 'Comprehensive market research including competitors, pricing, and market size';
COMMENT ON COLUMN idea_validations.risk_assessment IS 'Risk analysis covering technical, market, and competition risks';
COMMENT ON COLUMN idea_validations.roi_projection IS 'Financial projections including revenue potential, costs, and ROI metrics';

-- Adding schema: database/investment_pods_schema.sql
-- ============================================================================
-- INVESTMENT PODS SCHEMA
-- Social Investing Platform for Collective AI Agent Investments
-- ============================================================================

-- Drop existing tables if they exist (in correct order)
DROP TABLE IF EXISTS social_interactions CASCADE;
DROP TABLE IF EXISTS voting_sessions CASCADE;
DROP TABLE IF EXISTS pod_investments CASCADE;
DROP TABLE IF EXISTS pod_members CASCADE;
DROP TABLE IF EXISTS pod_performance CASCADE;
DROP TABLE IF EXISTS investment_pods CASCADE;

-- ============================================================================
-- INVESTMENT PODS TABLE
-- Core table for managing investment groups
-- ============================================================================
CREATE TABLE investment_pods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    creator_id VARCHAR(255) NOT NULL,
    
    -- Pod settings
    pod_type VARCHAR(50) DEFAULT 'public' CHECK (pod_type IN ('public', 'private', 'invite-only')),
    investment_strategy VARCHAR(100), -- 'aggressive', 'moderate', 'conservative', 'balanced', 'custom'
    min_investment_amount DECIMAL(15, 2) DEFAULT 1000.00,
    max_members INTEGER DEFAULT 50,
    
    -- Decision making rules
    voting_threshold DECIMAL(5, 2) DEFAULT 51.00, -- % of votes needed to pass
    voting_period_hours INTEGER DEFAULT 48,
    require_unanimous BOOLEAN DEFAULT FALSE,
    allow_member_proposals BOOLEAN DEFAULT TRUE,
    
    -- Financial metrics
    total_capital DECIMAL(15, 2) DEFAULT 0.00,
    current_value DECIMAL(15, 2) DEFAULT 0.00,
    total_return DECIMAL(10, 2) DEFAULT 0.00, -- percentage
    member_count INTEGER DEFAULT 1,
    
    -- Performance tracking
    sharpe_ratio DECIMAL(10, 4),
    win_rate DECIMAL(5, 2),
    avg_return_per_investment DECIMAL(10, 2),
    total_investments INTEGER DEFAULT 0,
    successful_investments INTEGER DEFAULT 0,
    
    -- Social features
    is_featured BOOLEAN DEFAULT FALSE,
    leaderboard_rank INTEGER,
    achievement_badges JSONB DEFAULT '[]',
    social_score INTEGER DEFAULT 0, -- engagement metric
    
    -- Status
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed', 'archived')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for investment_pods
CREATE INDEX idx_pods_creator ON investment_pods(creator_id);
CREATE INDEX idx_pods_type ON investment_pods(pod_type);
CREATE INDEX idx_pods_status ON investment_pods(status);
CREATE INDEX idx_pods_featured ON investment_pods(is_featured);
CREATE INDEX idx_pods_rank ON investment_pods(leaderboard_rank);
CREATE INDEX idx_pods_strategy ON investment_pods(investment_strategy);

-- ============================================================================
-- POD MEMBERS TABLE
-- Track membership and individual member performance
-- ============================================================================
CREATE TABLE pod_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    username VARCHAR(255),
    
    -- Membership details
    role VARCHAR(50) DEFAULT 'member' CHECK (role IN ('creator', 'admin', 'member', 'pending')),
    investment_amount DECIMAL(15, 2) DEFAULT 0.00,
    ownership_percentage DECIMAL(5, 2) DEFAULT 0.00,
    
    -- Performance metrics
    personal_return DECIMAL(10, 2) DEFAULT 0.00,
    votes_cast INTEGER DEFAULT 0,
    proposals_submitted INTEGER DEFAULT 0,
    engagement_score INTEGER DEFAULT 0,
    
    -- Status
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'pending', 'inactive', 'removed')),
    invited_by VARCHAR(255),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    left_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(pod_id, user_id)
);

-- Indexes for pod_members
CREATE INDEX idx_members_pod ON pod_members(pod_id);
CREATE INDEX idx_members_user ON pod_members(user_id);
CREATE INDEX idx_members_role ON pod_members(role);
CREATE INDEX idx_members_status ON pod_members(status);

-- ============================================================================
-- POD INVESTMENTS TABLE
-- Track collective investments made by pods
-- ============================================================================
CREATE TABLE pod_investments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    
    -- Investment details
    agent_id VARCHAR(255), -- reference to AI agent
    agent_name VARCHAR(255),
    investment_type VARCHAR(100), -- 'ai_agent', 'bundle', 'portfolio'
    
    -- Financial details
    investment_amount DECIMAL(15, 2) NOT NULL,
    current_value DECIMAL(15, 2),
    return_amount DECIMAL(15, 2) DEFAULT 0.00,
    return_percentage DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Investment metadata
    proposed_by VARCHAR(255),
    voting_session_id UUID,
    votes_for INTEGER DEFAULT 0,
    votes_against INTEGER DEFAULT 0,
    total_votes INTEGER DEFAULT 0,
    
    -- Performance tracking
    performance_score DECIMAL(5, 2),
    roi DECIMAL(10, 2),
    time_held_days INTEGER,
    
    -- Status
    status VARCHAR(50) DEFAULT 'proposed' CHECK (status IN ('proposed', 'voting', 'approved', 'rejected', 'active', 'closed', 'exited')),
    
    invested_at TIMESTAMP WITH TIME ZONE,
    exited_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for pod_investments
CREATE INDEX idx_investments_pod ON pod_investments(pod_id);
CREATE INDEX idx_investments_agent ON pod_investments(agent_id);
CREATE INDEX idx_investments_status ON pod_investments(status);
CREATE INDEX idx_investments_proposed_by ON pod_investments(proposed_by);
CREATE INDEX idx_investments_voting_session ON pod_investments(voting_session_id);

-- ============================================================================
-- VOTING SESSIONS TABLE
-- Manage collective decision making for investment proposals
-- ============================================================================
CREATE TABLE voting_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    investment_id UUID REFERENCES pod_investments(id) ON DELETE CASCADE,
    
    -- Voting details
    proposal_title VARCHAR(500) NOT NULL,
    proposal_description TEXT,
    proposal_type VARCHAR(100) DEFAULT 'investment' CHECK (proposal_type IN ('investment', 'exit', 'rule_change', 'member_action', 'other')),
    proposed_by VARCHAR(255) NOT NULL,
    
    -- Vote counts
    votes_for INTEGER DEFAULT 0,
    votes_against INTEGER DEFAULT 0,
    votes_abstain INTEGER DEFAULT 0,
    total_eligible_voters INTEGER DEFAULT 0,
    
    -- Voting rules
    threshold_percentage DECIMAL(5, 2),
    requires_unanimous BOOLEAN DEFAULT FALSE,
    
    -- Voter tracking
    voters JSONB DEFAULT '[]', -- [{user_id, vote, timestamp, comment}]
    
    -- Status and timing
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'passed', 'rejected', 'cancelled', 'expired')),
    result VARCHAR(50), -- 'approved', 'rejected', 'cancelled'
    
    starts_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ends_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for voting_sessions
CREATE INDEX idx_voting_pod ON voting_sessions(pod_id);
CREATE INDEX idx_voting_investment ON voting_sessions(investment_id);
CREATE INDEX idx_voting_proposed_by ON voting_sessions(proposed_by);
CREATE INDEX idx_voting_status ON voting_sessions(status);
CREATE INDEX idx_voting_ends_at ON voting_sessions(ends_at);

-- ============================================================================
-- SOCIAL INTERACTIONS TABLE
-- Track discussions, recommendations, and social engagement
-- ============================================================================
CREATE TABLE social_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    
    -- Interaction details
    interaction_type VARCHAR(100) NOT NULL CHECK (interaction_type IN ('discussion', 'comment', 'recommendation', 'share', 'like', 'achievement', 'announcement')),
    user_id VARCHAR(255) NOT NULL,
    username VARCHAR(255),
    
    -- Content
    title VARCHAR(500),
    content TEXT,
    metadata JSONB DEFAULT '{}', -- flexible storage for additional data
    
    -- Related entities
    related_investment_id UUID REFERENCES pod_investments(id) ON DELETE CASCADE,
    related_voting_id UUID REFERENCES voting_sessions(id) ON DELETE CASCADE,
    parent_interaction_id UUID REFERENCES social_interactions(id) ON DELETE CASCADE, -- for comments/replies
    
    -- Engagement metrics
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    
    -- Status
    is_pinned BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for social_interactions
CREATE INDEX idx_interactions_pod ON social_interactions(pod_id);
CREATE INDEX idx_interactions_user ON social_interactions(user_id);
CREATE INDEX idx_interactions_type ON social_interactions(interaction_type);
CREATE INDEX idx_interactions_investment ON social_interactions(related_investment_id);
CREATE INDEX idx_interactions_voting ON social_interactions(related_voting_id);
CREATE INDEX idx_interactions_parent ON social_interactions(parent_interaction_id);
CREATE INDEX idx_interactions_pinned ON social_interactions(is_pinned);
CREATE INDEX idx_interactions_created ON social_interactions(created_at DESC);

-- ============================================================================
-- POD PERFORMANCE TABLE
-- Historical performance tracking for leaderboards and analytics
-- ============================================================================
CREATE TABLE pod_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    
    -- Time period
    period_type VARCHAR(50) NOT NULL CHECK (period_type IN ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Financial metrics
    starting_value DECIMAL(15, 2),
    ending_value DECIMAL(15, 2),
    net_change DECIMAL(15, 2),
    percentage_return DECIMAL(10, 2),
    
    -- Performance metrics
    sharpe_ratio DECIMAL(10, 4),
    volatility DECIMAL(10, 4),
    max_drawdown DECIMAL(10, 2),
    win_rate DECIMAL(5, 2),
    
    -- Activity metrics
    new_investments INTEGER DEFAULT 0,
    closed_investments INTEGER DEFAULT 0,
    voting_sessions_held INTEGER DEFAULT 0,
    new_members INTEGER DEFAULT 0,
    social_interactions INTEGER DEFAULT 0,
    
    -- Ranking
    category_rank INTEGER,
    overall_rank INTEGER,
    percentile DECIMAL(5, 2),
    
    -- Achievements
    achievements_earned JSONB DEFAULT '[]',
    milestones_reached JSONB DEFAULT '[]',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(pod_id, period_type, period_start)
);

-- Indexes for pod_performance
CREATE INDEX idx_performance_pod ON pod_performance(pod_id);
CREATE INDEX idx_performance_period ON pod_performance(period_type, period_start DESC);
CREATE INDEX idx_performance_rank ON pod_performance(overall_rank);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to update pod metrics
CREATE OR REPLACE FUNCTION update_pod_metrics()
RETURNS TRIGGER AS $$
BEGIN
    -- Update member count
    UPDATE investment_pods
    SET member_count = (
        SELECT COUNT(*)
        FROM pod_members
        WHERE pod_id = NEW.pod_id AND status = 'active'
    ),
    updated_at = NOW()
    WHERE id = NEW.pod_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate ownership percentages
CREATE OR REPLACE FUNCTION calculate_ownership_percentages(p_pod_id UUID)
RETURNS VOID AS $$
DECLARE
    total_investment DECIMAL(15, 2);
BEGIN
    -- Get total investment
    SELECT SUM(investment_amount)
    INTO total_investment
    FROM pod_members
    WHERE pod_id = p_pod_id AND status = 'active';
    
    -- Update ownership percentages
    IF total_investment > 0 THEN
        UPDATE pod_members
        SET ownership_percentage = (investment_amount / total_investment) * 100,
            updated_at = NOW()
        WHERE pod_id = p_pod_id AND status = 'active';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update leaderboard rankings
CREATE OR REPLACE FUNCTION update_leaderboard_rankings()
RETURNS VOID AS $$
BEGIN
    -- Update rankings based on total return
    WITH ranked_pods AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY total_return DESC, current_value DESC) as rank
        FROM investment_pods
        WHERE status = 'active'
    )
    UPDATE investment_pods p
    SET leaderboard_rank = r.rank,
        updated_at = NOW()
    FROM ranked_pods r
    WHERE p.id = r.id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger to update pod metrics when members change
CREATE TRIGGER trigger_update_pod_metrics
AFTER INSERT OR UPDATE ON pod_members
FOR EACH ROW
EXECUTE FUNCTION update_pod_metrics();

-- Trigger to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pods_updated_at BEFORE UPDATE ON investment_pods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON pod_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_investments_updated_at BEFORE UPDATE ON pod_investments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_voting_updated_at BEFORE UPDATE ON voting_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_interactions_updated_at BEFORE UPDATE ON social_interactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SAMPLE DATA FOR TESTING
-- ============================================================================

-- Insert sample investment pods
INSERT INTO investment_pods (name, description, creator_id, pod_type, investment_strategy, min_investment_amount, max_members, total_capital, current_value, total_return, member_count, sharpe_ratio, win_rate, avg_return_per_investment, total_investments, successful_investments, is_featured, leaderboard_rank, social_score, status) VALUES
('AI Pioneers Pod', 'Early adopters investing in cutting-edge AI agents with high growth potential. Focus on innovation and disruption.', 'user_001', 'public', 'aggressive', 5000.00, 20, 150000.00, 195000.00, 30.00, 8, 2.45, 75.00, 12.50, 20, 15, TRUE, 1, 950, 'active'),
('Steady Growth Alliance', 'Conservative investors seeking stable returns through proven AI agents. Risk-averse strategy with focus on consistency.', 'user_002', 'public', 'conservative', 2000.00, 50, 280000.00, 322000.00, 15.00, 15, 1.85, 85.00, 6.30, 35, 30, TRUE, 2, 720, 'active'),
('Tech Titans Collective', 'Mid-sized pod focusing on B2B AI agents serving enterprise clients. Balanced risk-reward approach.', 'user_003', 'private', 'balanced', 10000.00, 10, 95000.00, 109250.00, 15.00, 7, 2.10, 78.00, 8.90, 15, 12, TRUE, 3, 650, 'active'),
('Niche Masters Pod', 'Specialized pod targeting AI agents in healthcare, finance, and legal verticals. Deep domain expertise.', 'user_004', 'invite-only', 'moderate', 3000.00, 30, 72000.00, 79920.00, 11.00, 12, 1.65, 70.00, 5.50, 18, 13, FALSE, 8, 480, 'active'),
('Moon Shot Investors', 'High-risk, high-reward pod investing in experimental and unproven AI agents. For experienced investors only.', 'user_005', 'public', 'aggressive', 1000.00, 100, 45000.00, 53100.00, 18.00, 25, 1.95, 65.00, 15.20, 12, 8, FALSE, 5, 820, 'active');

-- Insert pod members
INSERT INTO pod_members (pod_id, user_id, username, role, investment_amount, ownership_percentage, personal_return, votes_cast, proposals_submitted, engagement_score, status) VALUES
-- AI Pioneers Pod members
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_001', 'Sarah_Tech', 'creator', 30000.00, 20.00, 32.00, 18, 8, 95, 'active'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_006', 'Mike_Investor', 'admin', 25000.00, 16.67, 28.50, 16, 4, 82, 'active'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_007', 'Alice_Ventures', 'member', 20000.00, 13.33, 31.20, 14, 3, 76, 'active'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_008', 'Bob_Capital', 'member', 15000.00, 10.00, 29.00, 12, 2, 68, 'active'),

-- Steady Growth Alliance members
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'user_002', 'David_Stable', 'creator', 40000.00, 14.29, 16.00, 32, 12, 88, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'user_009', 'Emily_Safe', 'admin', 35000.00, 12.50, 14.80, 30, 8, 85, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'user_010', 'Frank_Conservative', 'member', 25000.00, 8.93, 15.50, 28, 5, 72, 'active'),

-- Tech Titans Collective members
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'user_003', 'Grace_Enterprise', 'creator', 25000.00, 26.32, 17.00, 14, 6, 90, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'user_011', 'Henry_B2B', 'admin', 20000.00, 21.05, 15.50, 12, 4, 78, 'active'),

-- Niche Masters Pod members
((SELECT id FROM investment_pods WHERE name = 'Niche Masters Pod'), 'user_004', 'Irene_Healthcare', 'creator', 15000.00, 20.83, 12.50, 16, 7, 85, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Niche Masters Pod'), 'user_012', 'Jack_Finance', 'member', 12000.00, 16.67, 11.00, 14, 3, 70, 'active'),

-- Moon Shot Investors members
((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'), 'user_005', 'Kate_Risky', 'creator', 10000.00, 22.22, 22.00, 10, 5, 75, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'), 'user_013', 'Leo_Crypto', 'member', 8000.00, 17.78, 16.50, 8, 2, 62, 'active');

-- Insert pod investments
INSERT INTO pod_investments (pod_id, agent_id, agent_name, investment_type, investment_amount, current_value, return_amount, return_percentage, proposed_by, votes_for, votes_against, total_votes, performance_score, roi, time_held_days, status, invested_at) VALUES
-- AI Pioneers Pod investments
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'agent_101', 'CodeCraft AI', 'ai_agent', 25000.00, 35000.00, 10000.00, 40.00, 'user_001', 7, 1, 8, 92.5, 40.00, 45, 'active', NOW() - INTERVAL '45 days'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'agent_102', 'DataMind Pro', 'ai_agent', 30000.00, 36000.00, 6000.00, 20.00, 'user_006', 8, 0, 8, 88.0, 20.00, 60, 'active', NOW() - INTERVAL '60 days'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'agent_103', 'ContentGen Suite', 'ai_agent', 20000.00, 22000.00, 2000.00, 10.00, 'user_007', 6, 2, 8, 75.5, 10.00, 30, 'active', NOW() - INTERVAL '30 days'),

-- Steady Growth Alliance investments
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'agent_201', 'SteadyBot Assistant', 'ai_agent', 35000.00, 40250.00, 5250.00, 15.00, 'user_002', 14, 1, 15, 85.0, 15.00, 90, 'active', NOW() - INTERVAL '90 days'),
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'agent_202', 'SafeChat AI', 'ai_agent', 40000.00, 45200.00, 5200.00, 13.00, 'user_009', 13, 2, 15, 82.5, 13.00, 75, 'active', NOW() - INTERVAL '75 days'),

-- Tech Titans Collective investments
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'agent_301', 'Enterprise Analyzer', 'ai_agent', 45000.00, 52650.00, 7650.00, 17.00, 'user_003', 6, 1, 7, 89.0, 17.00, 55, 'active', NOW() - INTERVAL '55 days'),

-- Moon Shot Investors investments
((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'), 'agent_501', 'Experimental AI X', 'ai_agent', 15000.00, 21000.00, 6000.00, 40.00, 'user_005', 18, 7, 25, 78.5, 40.00, 25, 'active', NOW() - INTERVAL '25 days');

-- Insert voting sessions
INSERT INTO voting_sessions (pod_id, investment_id, proposal_title, proposal_description, proposal_type, proposed_by, votes_for, votes_against, votes_abstain, total_eligible_voters, threshold_percentage, status, result, starts_at, ends_at) VALUES
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 
 (SELECT id FROM pod_investments WHERE agent_name = 'CodeCraft AI'),
 'Invest $25K in CodeCraft AI',
 'High-growth opportunity in code generation space. Strong traction with 500+ users and $15K MRR.',
 'investment',
 'user_001',
 7, 1, 0, 8, 51.00, 'passed', 'approved',
 NOW() - INTERVAL '47 days',
 NOW() - INTERVAL '45 days'),

((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'),
 (SELECT id FROM pod_investments WHERE agent_name = 'SteadyBot Assistant'),
 'Invest $35K in SteadyBot Assistant',
 'Conservative play with proven track record. 2 years in market, consistent 15% annual returns.',
 'investment',
 'user_002',
 14, 1, 0, 15, 51.00, 'passed', 'approved',
 NOW() - INTERVAL '92 days',
 NOW() - INTERVAL '90 days'),

((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'),
 (SELECT id FROM pod_investments WHERE agent_name = 'Experimental AI X'),
 'Invest $15K in Experimental AI X',
 'High-risk experimental agent using novel architecture. Could 10x or fail completely.',
 'investment',
 'user_005',
 18, 7, 0, 25, 51.00, 'passed', 'approved',
 NOW() - INTERVAL '27 days',
 NOW() - INTERVAL '25 days');

-- Insert social interactions
INSERT INTO social_interactions (pod_id, interaction_type, user_id, username, title, content, related_investment_id, likes_count, comments_count, is_pinned) VALUES
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 
 'discussion', 
 'user_001', 
 'Sarah_Tech',
 'CodeCraft AI showing strong momentum!',
 'Just reviewed the latest metrics - CodeCraft AI is exceeding projections. User growth up 35% this month. Great pick team! 🚀',
 (SELECT id FROM pod_investments WHERE agent_name = 'CodeCraft AI'),
 12, 5, TRUE),

((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'),
 'recommendation',
 'user_006',
 'Mike_Investor',
 'New opportunity: Vision AI Pro',
 'Found an interesting AI agent in computer vision space. Revenue growing 20% MoM. Should we evaluate for next investment?',
 NULL,
 8, 3, FALSE),

((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'),
 'announcement',
 'user_002',
 'David_Stable',
 'Q4 2025 Performance Update',
 'Steady Growth Alliance has achieved 15% returns this quarter. All our investments are performing within expected ranges. Well done everyone!',
 NULL,
 25, 8, TRUE),

((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'),
 'discussion',
 'user_003',
 'Grace_Enterprise',
 'Enterprise Analyzer hitting enterprise goals',
 'Our investment in Enterprise Analyzer is paying off. Just signed 3 new Fortune 500 clients. Revenue up 40%.',
 (SELECT id FROM pod_investments WHERE agent_name = 'Enterprise Analyzer'),
 15, 6, TRUE),

((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'),
 'share',
 'user_005',
 'Kate_Risky',
 'We made it to top 5 pods!',
 'Moon Shot Investors jumped from rank #12 to #5 this week. Our risk is paying off! 💎🙌',
 NULL,
 32, 12, FALSE);

-- Insert performance history
INSERT INTO pod_performance (pod_id, period_type, period_start, period_end, starting_value, ending_value, net_change, percentage_return, sharpe_ratio, volatility, max_drawdown, win_rate, new_investments, closed_investments, voting_sessions_held, new_members, social_interactions, category_rank, overall_rank, percentile) VALUES
-- AI Pioneers Pod - Monthly performance
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'monthly', NOW() - INTERVAL '30 days', NOW(), 150000.00, 195000.00, 45000.00, 30.00, 2.45, 0.18, -5.20, 75.00, 3, 0, 3, 2, 15, 1, 1, 99.5),

-- Steady Growth Alliance - Monthly performance
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'monthly', NOW() - INTERVAL '30 days', NOW(), 280000.00, 322000.00, 42000.00, 15.00, 1.85, 0.08, -2.10, 85.00, 2, 1, 2, 3, 12, 1, 2, 98.0),

-- Tech Titans Collective - Monthly performance
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'monthly', NOW() - INTERVAL '30 days', NOW(), 95000.00, 109250.00, 14250.00, 15.00, 2.10, 0.12, -3.50, 78.00, 1, 0, 1, 1, 8, 2, 3, 95.5);

-- Update leaderboard rankings
SELECT update_leaderboard_rankings();

-- ============================================================================
-- GRANTS (Enable RLS in production)
-- ============================================================================

-- Grant basic access (configure RLS policies in production)
-- ALTER TABLE investment_pods ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE pod_members ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE pod_investments ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE voting_sessions ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE social_interactions ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE pod_performance ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- SCHEMA COMPLETE
-- Total Tables: 6 (investment_pods, pod_members, pod_investments, voting_sessions, social_interactions, pod_performance)
-- Total Functions: 4 (update_pod_metrics, calculate_ownership_percentages, update_leaderboard_rankings, update_updated_at_column)
-- Total Triggers: 6 (update metrics and timestamps)
-- Sample Data: 5 pods, 13 members, 7 investments, 3 voting sessions, 5 social interactions, 3 performance records
-- ============================================================================

-- Adding schema: database/market_intelligence_schema.sql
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

-- Adding schema: database/mvp_builder_schema.sql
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

-- Adding schema: database/performance_analytics_schema.sql
-- Performance Analytics Schema
-- Tracks agent performance metrics and creates competitive leaderboards

-- Agent Performance Metrics Table
CREATE TABLE IF NOT EXISTS agent_performance_metrics (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Performance Metrics
    total_revenue DECIMAL(12,2) DEFAULT 0,
    monthly_revenue DECIMAL(12,2) DEFAULT 0,
    revenue_growth_rate DECIMAL(5,2) DEFAULT 0, -- percentage
    
    accuracy_score DECIMAL(5,2) DEFAULT 0, -- 0-100 scale
    user_satisfaction DECIMAL(5,2) DEFAULT 0, -- 0-100 scale
    uptime_percentage DECIMAL(5,2) DEFAULT 0, -- 0-100 scale
    
    -- User Metrics
    total_users INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    user_retention_rate DECIMAL(5,2) DEFAULT 0,
    
    -- Performance Indicators
    response_time_ms INTEGER DEFAULT 0,
    error_rate DECIMAL(5,2) DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 0,
    
    -- Growth Metrics
    user_growth_rate DECIMAL(5,2) DEFAULT 0,
    revenue_per_user DECIMAL(10,2) DEFAULT 0,
    
    -- Rankings
    overall_rank INTEGER,
    revenue_rank INTEGER,
    accuracy_rank INTEGER,
    satisfaction_rank INTEGER,
    growth_rank INTEGER,
    
    -- Metadata
    measurement_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Leaderboard Rankings Table
CREATE TABLE IF NOT EXISTS leaderboard_rankings (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Category-specific Rankings
    category VARCHAR(50) NOT NULL, -- 'revenue', 'accuracy', 'growth', 'satisfaction', 'overall'
    rank INTEGER NOT NULL,
    score DECIMAL(10,2) NOT NULL,
    
    -- Performance Details
    previous_rank INTEGER,
    rank_change INTEGER, -- positive = moved up, negative = moved down
    percentile DECIMAL(5,2), -- top X% of agents
    
    -- Achievement Tracking
    badges JSONB DEFAULT '[]'::jsonb, -- array of earned badges
    achievements JSONB DEFAULT '[]'::jsonb, -- array of achievements
    
    -- Time Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(agent_id, category, period_start, period_end)
);

-- Performance Benchmarks Table
CREATE TABLE IF NOT EXISTS performance_benchmarks (
    id BIGSERIAL PRIMARY KEY,
    
    -- Benchmark Categories
    category VARCHAR(50) NOT NULL, -- 'industry', 'niche', 'all_agents'
    niche VARCHAR(100), -- specific niche if applicable
    
    -- Benchmark Metrics
    avg_revenue DECIMAL(12,2),
    median_revenue DECIMAL(12,2),
    top_10_avg_revenue DECIMAL(12,2),
    
    avg_accuracy DECIMAL(5,2),
    median_accuracy DECIMAL(5,2),
    top_10_avg_accuracy DECIMAL(5,2),
    
    avg_satisfaction DECIMAL(5,2),
    median_satisfaction DECIMAL(5,2),
    top_10_avg_satisfaction DECIMAL(5,2),
    
    avg_growth_rate DECIMAL(5,2),
    median_growth_rate DECIMAL(5,2),
    top_10_avg_growth_rate DECIMAL(5,2),
    
    -- Sample Size
    agent_count INTEGER NOT NULL,
    
    -- Time Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(category, niche, period_start, period_end)
);

-- Performance Trends Table (for historical tracking)
CREATE TABLE IF NOT EXISTS performance_trends (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Metric Snapshots
    revenue DECIMAL(12,2),
    accuracy DECIMAL(5,2),
    satisfaction DECIMAL(5,2),
    active_users INTEGER,
    uptime DECIMAL(5,2),
    
    -- Calculated Trends
    revenue_trend VARCHAR(20), -- 'up', 'down', 'stable'
    user_trend VARCHAR(20),
    performance_trend VARCHAR(20),
    
    -- Snapshot Date
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    created_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(agent_id, snapshot_date)
);

-- Indexes for Performance Queries
CREATE INDEX IF NOT EXISTS idx_performance_metrics_agent 
    ON agent_performance_metrics(agent_id);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_date 
    ON agent_performance_metrics(measurement_date DESC);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_overall_rank 
    ON agent_performance_metrics(overall_rank);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_revenue_rank 
    ON agent_performance_metrics(revenue_rank);

-- Indexes for Leaderboard Queries
CREATE INDEX IF NOT EXISTS idx_leaderboard_category_rank 
    ON leaderboard_rankings(category, rank);
CREATE INDEX IF NOT EXISTS idx_leaderboard_agent 
    ON leaderboard_rankings(agent_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_period 
    ON leaderboard_rankings(period_end DESC);

-- Indexes for Benchmarks
CREATE INDEX IF NOT EXISTS idx_benchmarks_category 
    ON performance_benchmarks(category, niche);
CREATE INDEX IF NOT EXISTS idx_benchmarks_period 
    ON performance_benchmarks(period_end DESC);

-- Indexes for Trends
CREATE INDEX IF NOT EXISTS idx_trends_agent_date 
    ON performance_trends(agent_id, snapshot_date DESC);

-- Enable Row Level Security
ALTER TABLE agent_performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_trends ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Public Read, Service Role Write)
CREATE POLICY "Public read access for performance metrics"
    ON agent_performance_metrics FOR SELECT
    USING (true);

CREATE POLICY "Public read access for leaderboards"
    ON leaderboard_rankings FOR SELECT
    USING (true);

CREATE POLICY "Public read access for benchmarks"
    ON performance_benchmarks FOR SELECT
    USING (true);

CREATE POLICY "Public read access for trends"
    ON performance_trends FOR SELECT
    USING (true);

-- Function to update rankings automatically
CREATE OR REPLACE FUNCTION update_performance_rankings()
RETURNS void AS $$
BEGIN
    -- Update overall rankings
    WITH ranked_agents AS (
        SELECT 
            id,
            agent_id,
            ROW_NUMBER() OVER (ORDER BY 
                (total_revenue * 0.3 + 
                 accuracy_score * 0.25 + 
                 user_satisfaction * 0.25 + 
                 uptime_percentage * 0.2) DESC
            ) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET overall_rank = ra.new_rank,
        updated_at = NOW()
    FROM ranked_agents ra
    WHERE apm.id = ra.id;
    
    -- Update revenue rankings
    WITH ranked_revenue AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY total_revenue DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET revenue_rank = rr.new_rank,
        updated_at = NOW()
    FROM ranked_revenue rr
    WHERE apm.id = rr.id;
    
    -- Update accuracy rankings
    WITH ranked_accuracy AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY accuracy_score DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET accuracy_rank = ra.new_rank,
        updated_at = NOW()
    FROM ranked_accuracy ra
    WHERE apm.id = ra.id;
    
    -- Update satisfaction rankings
    WITH ranked_satisfaction AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY user_satisfaction DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET satisfaction_rank = rs.new_rank,
        updated_at = NOW()
    FROM ranked_satisfaction rs
    WHERE apm.id = rs.id;
    
    -- Update growth rankings
    WITH ranked_growth AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY revenue_growth_rate DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET growth_rank = rg.new_rank,
        updated_at = NOW()
    FROM ranked_growth rg
    WHERE apm.id = rg.id;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_performance_metrics_updated_at
    BEFORE UPDATE ON agent_performance_metrics
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leaderboard_updated_at
    BEFORE UPDATE ON leaderboard_rankings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_benchmarks_updated_at
    BEFORE UPDATE ON performance_benchmarks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Adding schema: database/portfolio_rebalancing_schema.sql
-- ================================================================
-- PORTFOLIO REBALANCING & AUTO-DIVERSIFICATION SCHEMA
-- Intelligent Portfolio Rebalancing using Modern Portfolio Theory
-- ================================================================

-- 1. RISK PROFILES: Define different risk tolerance levels
CREATE TABLE IF NOT EXISTS risk_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_name VARCHAR(100) UNIQUE NOT NULL,
    risk_tolerance VARCHAR(20) NOT NULL CHECK (risk_tolerance IN ('conservative', 'moderate', 'aggressive', 'very_aggressive')),
    max_single_allocation DECIMAL(5,2) NOT NULL DEFAULT 20.00, -- Max % for single agent
    min_diversification_count INTEGER NOT NULL DEFAULT 5, -- Min number of agents
    target_sharpe_ratio DECIMAL(5,2), -- Target risk-adjusted return
    target_volatility DECIMAL(5,2), -- Target portfolio volatility %
    rebalancing_threshold DECIMAL(5,2) NOT NULL DEFAULT 5.00, -- Trigger rebalance if drift > %
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. PORTFOLIO ALLOCATIONS: Track target vs actual allocations
CREATE TABLE IF NOT EXISTS portfolio_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE SET NULL,
    target_allocation DECIMAL(5,2) NOT NULL, -- Target % of portfolio
    current_allocation DECIMAL(5,2) NOT NULL, -- Current % of portfolio
    allocation_drift DECIMAL(5,2) GENERATED ALWAYS AS (ABS(current_allocation - target_allocation)) STORED,
    target_amount DECIMAL(12,2), -- Target dollar amount
    current_amount DECIMAL(12,2), -- Current dollar amount
    last_rebalanced_at TIMESTAMP,
    rebalancing_needed BOOLEAN GENERATED ALWAYS AS (ABS(current_allocation - target_allocation) > 5.0) STORED,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. CORRELATION MATRIX: Track inter-agent correlations
CREATE TABLE IF NOT EXISTS correlation_matrix (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_a_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    agent_b_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    correlation_coefficient DECIMAL(5,4) NOT NULL CHECK (correlation_coefficient >= -1 AND correlation_coefficient <= 1),
    covariance DECIMAL(12,6),
    data_points INTEGER NOT NULL, -- Number of data points used for calculation
    calculation_period_days INTEGER NOT NULL DEFAULT 30,
    confidence_level DECIMAL(5,2), -- Statistical confidence %
    calculated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(agent_a_id, agent_b_id)
);

-- 4. REBALANCING TRIGGERS: Automation rules for rebalancing
CREATE TABLE IF NOT EXISTS rebalancing_triggers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trigger_name VARCHAR(200) NOT NULL,
    trigger_type VARCHAR(50) NOT NULL CHECK (trigger_type IN ('drift', 'volatility', 'sharpe_ratio', 'correlation', 'time_based', 'performance')),
    is_active BOOLEAN DEFAULT true,
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE CASCADE,
    
    -- Trigger conditions
    threshold_value DECIMAL(10,2), -- Generic threshold
    comparison_operator VARCHAR(10) CHECK (comparison_operator IN ('>', '<', '>=', '<=', '==', '!=')),
    
    -- Specific conditions
    max_drift_percent DECIMAL(5,2), -- For drift triggers
    max_volatility DECIMAL(5,2), -- For volatility triggers
    min_sharpe_ratio DECIMAL(5,2), -- For Sharpe ratio triggers
    max_correlation DECIMAL(5,2), -- For correlation triggers
    time_interval_days INTEGER, -- For time-based triggers
    
    -- Action settings
    auto_execute BOOLEAN DEFAULT false,
    notification_only BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 5, -- 1=highest, 10=lowest
    
    last_triggered_at TIMESTAMP,
    trigger_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 5. REBALANCING HISTORY: Track all rebalancing actions
CREATE TABLE IF NOT EXISTS rebalancing_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rebalance_id VARCHAR(100) UNIQUE NOT NULL,
    triggered_by VARCHAR(50) NOT NULL CHECK (triggered_by IN ('manual', 'auto_drift', 'auto_volatility', 'auto_sharpe', 'auto_correlation', 'scheduled')),
    trigger_id UUID REFERENCES rebalancing_triggers(id) ON DELETE SET NULL,
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE SET NULL,
    
    -- Portfolio metrics before rebalancing
    pre_total_value DECIMAL(15,2) NOT NULL,
    pre_sharpe_ratio DECIMAL(5,2),
    pre_volatility DECIMAL(5,2),
    pre_expected_return DECIMAL(5,2),
    pre_diversification_score DECIMAL(5,2),
    
    -- Portfolio metrics after rebalancing
    post_total_value DECIMAL(15,2) NOT NULL,
    post_sharpe_ratio DECIMAL(5,2),
    post_volatility DECIMAL(5,2),
    post_expected_return DECIMAL(5,2),
    post_diversification_score DECIMAL(5,2),
    
    -- Improvement metrics
    sharpe_improvement DECIMAL(5,2) GENERATED ALWAYS AS (post_sharpe_ratio - pre_sharpe_ratio) STORED,
    volatility_reduction DECIMAL(5,2) GENERATED ALWAYS AS (pre_volatility - post_volatility) STORED,
    
    -- Rebalancing details
    agents_adjusted INTEGER NOT NULL,
    total_transactions INTEGER NOT NULL,
    execution_cost DECIMAL(10,2) DEFAULT 0.00,
    execution_time_seconds DECIMAL(8,2),
    status VARCHAR(50) NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'executing', 'completed', 'failed', 'rolled_back')),
    error_message TEXT,
    
    rebalanced_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 6. REBALANCING TRANSACTIONS: Detailed transaction log
CREATE TABLE IF NOT EXISTS rebalancing_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rebalancing_history_id UUID NOT NULL REFERENCES rebalancing_history(id) ON DELETE CASCADE,
    agent_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('buy', 'sell', 'hold')),
    
    previous_allocation DECIMAL(5,2) NOT NULL,
    new_allocation DECIMAL(5,2) NOT NULL,
    allocation_change DECIMAL(5,2) GENERATED ALWAYS AS (new_allocation - previous_allocation) STORED,
    
    previous_amount DECIMAL(12,2) NOT NULL,
    new_amount DECIMAL(12,2) NOT NULL,
    amount_change DECIMAL(12,2) GENERATED ALWAYS AS (new_amount - previous_amount) STORED,
    
    reason TEXT,
    executed_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 7. EFFICIENT FRONTIER CACHE: Store calculated efficient frontier points
CREATE TABLE IF NOT EXISTS efficient_frontier_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE CASCADE,
    target_return DECIMAL(5,2) NOT NULL,
    target_volatility DECIMAL(5,2) NOT NULL,
    sharpe_ratio DECIMAL(5,2),
    allocation_weights JSONB NOT NULL, -- {agent_id: weight}
    is_optimal BOOLEAN DEFAULT false,
    calculation_date TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '24 hours',
    created_at TIMESTAMP DEFAULT NOW()
);

-- ================================================================
-- INDEXES FOR PERFORMANCE
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_portfolio_allocations_agent ON portfolio_allocations(agent_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_allocations_drift ON portfolio_allocations(allocation_drift DESC);
CREATE INDEX IF NOT EXISTS idx_portfolio_allocations_rebalance_needed ON portfolio_allocations(rebalancing_needed) WHERE rebalancing_needed = true;

CREATE INDEX IF NOT EXISTS idx_correlation_matrix_agents ON correlation_matrix(agent_a_id, agent_b_id);
CREATE INDEX IF NOT EXISTS idx_correlation_matrix_coefficient ON correlation_matrix(correlation_coefficient);

CREATE INDEX IF NOT EXISTS idx_rebalancing_triggers_active ON rebalancing_triggers(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_rebalancing_triggers_type ON rebalancing_triggers(trigger_type);

CREATE INDEX IF NOT EXISTS idx_rebalancing_history_date ON rebalancing_history(rebalanced_at DESC);
CREATE INDEX IF NOT EXISTS idx_rebalancing_history_status ON rebalancing_history(status);

CREATE INDEX IF NOT EXISTS idx_rebalancing_transactions_history ON rebalancing_transactions(rebalancing_history_id);
CREATE INDEX IF NOT EXISTS idx_rebalancing_transactions_agent ON rebalancing_transactions(agent_id);

CREATE INDEX IF NOT EXISTS idx_efficient_frontier_profile ON efficient_frontier_cache(risk_profile_id);
CREATE INDEX IF NOT EXISTS idx_efficient_frontier_optimal ON efficient_frontier_cache(is_optimal) WHERE is_optimal = true;

-- ================================================================
-- HELPER FUNCTIONS
-- ================================================================

-- Function: Update portfolio allocations based on current values
CREATE OR REPLACE FUNCTION update_portfolio_allocations()
RETURNS void AS $$
DECLARE
    total_portfolio_value DECIMAL(15,2);
BEGIN
    -- Calculate total portfolio value
    SELECT COALESCE(SUM(allocated_capital + COALESCE(current_revenue, 0)), 0)
    INTO total_portfolio_value
    FROM portfolio_agents
    WHERE status = 'live';
    
    -- Update current allocations
    UPDATE portfolio_allocations pa
    SET current_amount = pg.allocated_capital + COALESCE(pg.current_revenue, 0),
        current_allocation = CASE 
            WHEN total_portfolio_value > 0 THEN 
                ((pg.allocated_capital + COALESCE(pg.current_revenue, 0)) / total_portfolio_value) * 100
            ELSE 0 
        END,
        updated_at = NOW()
    FROM portfolio_agents pg
    WHERE pa.agent_id = pg.id
    AND pg.status = 'live';
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate correlation between two agents
CREATE OR REPLACE FUNCTION calculate_correlation(
    agent_a UUID,
    agent_b UUID,
    period_days INTEGER DEFAULT 30
)
RETURNS DECIMAL(5,4) AS $$
DECLARE
    correlation DECIMAL(5,4);
    data_count INTEGER;
BEGIN
    -- Simplified correlation calculation using revenue trends
    -- In production, this would use actual time-series data
    WITH agent_a_metrics AS (
        SELECT 
            DATE_TRUNC('day', recorded_at) as date,
            AVG(revenue_30d) as avg_revenue
        FROM agent_performance_metrics
        WHERE agent_id = agent_a
        AND recorded_at >= NOW() - (period_days || ' days')::INTERVAL
        GROUP BY DATE_TRUNC('day', recorded_at)
    ),
    agent_b_metrics AS (
        SELECT 
            DATE_TRUNC('day', recorded_at) as date,
            AVG(revenue_30d) as avg_revenue
        FROM agent_performance_metrics
        WHERE agent_id = agent_b
        AND recorded_at >= NOW() - (period_days || ' days')::INTERVAL
        GROUP BY DATE_TRUNC('day', recorded_at)
    )
    SELECT 
        CORR(a.avg_revenue, b.avg_revenue)::DECIMAL(5,4),
        COUNT(*)
    INTO correlation, data_count
    FROM agent_a_metrics a
    INNER JOIN agent_b_metrics b ON a.date = b.date;
    
    -- If not enough data, return 0 (uncorrelated)
    IF data_count < 5 THEN
        RETURN 0;
    END IF;
    
    RETURN COALESCE(correlation, 0);
END;
$$ LANGUAGE plpgsql;

-- Function: Check if rebalancing is needed
CREATE OR REPLACE FUNCTION check_rebalancing_needed()
RETURNS TABLE (
    needs_rebalancing BOOLEAN,
    reason TEXT,
    max_drift DECIMAL(5,2),
    agents_out_of_balance INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        EXISTS(SELECT 1 FROM portfolio_allocations WHERE rebalancing_needed = true) as needs_rebalancing,
        'Allocation drift exceeds threshold' as reason,
        MAX(allocation_drift) as max_drift,
        COUNT(*)::INTEGER as agents_out_of_balance
    FROM portfolio_allocations
    WHERE rebalancing_needed = true;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- SEED DATA: Risk Profiles
-- ================================================================

INSERT INTO risk_profiles (profile_name, risk_tolerance, max_single_allocation, min_diversification_count, target_sharpe_ratio, target_volatility, rebalancing_threshold)
VALUES 
    ('Conservative Growth', 'conservative', 15.00, 8, 1.50, 10.00, 3.00),
    ('Balanced Portfolio', 'moderate', 20.00, 6, 1.80, 15.00, 5.00),
    ('Aggressive Growth', 'aggressive', 30.00, 4, 2.20, 25.00, 7.00),
    ('Maximum Returns', 'very_aggressive', 40.00, 3, 2.50, 35.00, 10.00)
ON CONFLICT (profile_name) DO NOTHING;

-- ================================================================
-- SEED DATA: Rebalancing Triggers
-- ================================================================

INSERT INTO rebalancing_triggers (trigger_name, trigger_type, is_active, threshold_value, comparison_operator, max_drift_percent, auto_execute, notification_only, priority)
VALUES 
    ('High Allocation Drift', 'drift', true, 5.00, '>', 5.00, false, true, 1),
    ('Excessive Volatility', 'volatility', true, 30.00, '>', NULL, false, true, 2),
    ('Low Sharpe Ratio', 'sharpe_ratio', true, 1.00, '<', NULL, false, true, 3),
    ('High Correlation Risk', 'correlation', true, 0.80, '>', NULL, false, true, 4),
    ('Monthly Rebalance', 'time_based', true, NULL, NULL, NULL, false, true, 5),
    ('Poor Performance Trigger', 'performance', true, -10.00, '<', NULL, false, true, 2)
ON CONFLICT DO NOTHING;

-- ================================================================
-- SEED DATA: Sample Portfolio Allocations
-- ================================================================

-- First, ensure we have some portfolio agents (using existing ones)
DO $$
DECLARE
    agent_rec RECORD;
    profile_id UUID;
    total_agents INTEGER;
    agent_index INTEGER := 0;
    target_pct DECIMAL(5,2);
BEGIN
    -- Get the balanced profile
    SELECT id INTO profile_id FROM risk_profiles WHERE profile_name = 'Balanced Portfolio';
    
    -- Count active agents
    SELECT COUNT(*) INTO total_agents FROM portfolio_agents WHERE status = 'live' LIMIT 10;
    
    IF total_agents > 0 THEN
        -- Create allocations for existing agents
        FOR agent_rec IN 
            SELECT id FROM portfolio_agents WHERE status = 'live' ORDER BY created_at LIMIT 10
        LOOP
            agent_index := agent_index + 1;
            
            -- Calculate target allocation (sum should be ~100%)
            target_pct := CASE 
                WHEN agent_index <= 3 THEN 15.00  -- Top 3 get 15% each
                WHEN agent_index <= 6 THEN 12.00  -- Next 3 get 12% each
                ELSE 8.00  -- Remaining get 8% each
            END;
            
            INSERT INTO portfolio_allocations (
                agent_id, 
                risk_profile_id, 
                target_allocation, 
                current_allocation,
                target_amount,
                current_amount
            )
            VALUES (
                agent_rec.id,
                profile_id,
                target_pct,
                target_pct + (RANDOM() * 4 - 2), -- Add some drift
                target_pct * 10000, -- Assuming $1M portfolio
                (target_pct + (RANDOM() * 4 - 2)) * 10000
            )
            ON CONFLICT DO NOTHING;
        END LOOP;
    END IF;
END $$;

-- ================================================================
-- SEED DATA: Sample Correlation Matrix
-- ================================================================

DO $$
DECLARE
    agent_a_rec RECORD;
    agent_b_rec RECORD;
BEGIN
    -- Calculate correlations between first 5 agents
    FOR agent_a_rec IN 
        SELECT id FROM portfolio_agents WHERE status = 'live' ORDER BY created_at LIMIT 5
    LOOP
        FOR agent_b_rec IN 
            SELECT id FROM portfolio_agents WHERE status = 'live' AND id > agent_a_rec.id ORDER BY created_at LIMIT 5
        LOOP
            INSERT INTO correlation_matrix (
                agent_a_id,
                agent_b_id,
                correlation_coefficient,
                covariance,
                data_points,
                calculation_period_days,
                confidence_level
            )
            VALUES (
                agent_a_rec.id,
                agent_b_rec.id,
                (RANDOM() * 2 - 1)::DECIMAL(5,4), -- Random correlation between -1 and 1
                (RANDOM() * 100 - 50)::DECIMAL(12,6),
                30,
                30,
                95.00
            )
            ON CONFLICT (agent_a_id, agent_b_id) DO NOTHING;
        END LOOP;
    END LOOP;
END $$;

-- ================================================================
-- SEED DATA: Sample Rebalancing History
-- ================================================================

INSERT INTO rebalancing_history (
    rebalance_id,
    triggered_by,
    pre_total_value,
    pre_sharpe_ratio,
    pre_volatility,
    pre_expected_return,
    pre_diversification_score,
    post_total_value,
    post_sharpe_ratio,
    post_volatility,
    post_expected_return,
    post_diversification_score,
    agents_adjusted,
    total_transactions,
    execution_cost,
    execution_time_seconds,
    status
)
VALUES 
    ('RB-' || TO_CHAR(NOW() - INTERVAL '7 days', 'YYYYMMDD') || '-001', 'auto_drift', 980000, 1.65, 22.5, 18.2, 75.0, 1000000, 1.82, 18.3, 19.5, 82.0, 8, 12, 150.00, 2.35, 'completed'),
    ('RB-' || TO_CHAR(NOW() - INTERVAL '14 days', 'YYYYMMDD') || '-001', 'scheduled', 945000, 1.58, 24.1, 17.5, 72.0, 980000, 1.65, 22.5, 18.2, 75.0, 6, 10, 120.00, 1.98, 'completed'),
    ('RB-' || TO_CHAR(NOW() - INTERVAL '21 days', 'YYYYMMDD') || '-001', 'auto_volatility', 920000, 1.52, 26.8, 16.8, 68.0, 945000, 1.58, 24.1, 17.5, 72.0, 7, 14, 180.00, 2.67, 'completed')
ON CONFLICT (rebalance_id) DO NOTHING;

COMMENT ON TABLE risk_profiles IS 'Define different risk tolerance levels for portfolio management';
COMMENT ON TABLE portfolio_allocations IS 'Track target vs actual allocations for each agent';
COMMENT ON TABLE correlation_matrix IS 'Store correlation coefficients between agent pairs';
COMMENT ON TABLE rebalancing_triggers IS 'Automation rules for triggering portfolio rebalancing';
COMMENT ON TABLE rebalancing_history IS 'Historical record of all rebalancing actions';
COMMENT ON TABLE rebalancing_transactions IS 'Detailed transaction log for each rebalancing event';
COMMENT ON TABLE efficient_frontier_cache IS 'Cache for efficient frontier calculations';

-- Adding schema: database/premium_intelligence_schema.sql
-- ============================================================================
-- IMPROVEMENT #20: PREMIUM INTELLIGENCE TIERS (FREEMIUM MODEL)
-- ============================================================================
-- Purpose: Comprehensive subscription system with multiple tiers offering 
--          different levels of AI intelligence and platform features
-- Created: 2025-10-30
-- Tables: 5 (subscription_tiers, user_subscriptions, usage_tracking, 
--            billing_history, premium_features)
-- ============================================================================

-- Drop existing tables if they exist (for clean reinstall)
DROP TABLE IF EXISTS billing_history CASCADE;
DROP TABLE IF EXISTS usage_tracking CASCADE;
DROP TABLE IF EXISTS user_subscriptions CASCADE;
DROP TABLE IF EXISTS premium_features CASCADE;
DROP TABLE IF EXISTS subscription_tiers CASCADE;

-- ============================================================================
-- TABLE 1: SUBSCRIPTION_TIERS
-- Purpose: Define available subscription tiers with features and limits
-- ============================================================================
CREATE TABLE subscription_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tier_name VARCHAR(50) NOT NULL UNIQUE,
    tier_slug VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10, 2) NOT NULL DEFAULT 0,
    price_yearly DECIMAL(10, 2) NOT NULL DEFAULT 0,
    
    -- Feature Limits
    ai_model_access JSONB NOT NULL DEFAULT '[]', -- ["gpt-3.5-turbo", "gpt-4", "claude-3"]
    monthly_ai_requests INTEGER NOT NULL DEFAULT 100,
    monthly_agent_deployments INTEGER NOT NULL DEFAULT 5,
    monthly_marketplace_listings INTEGER NOT NULL DEFAULT 3,
    max_portfolio_agents INTEGER NOT NULL DEFAULT 10,
    max_concurrent_validations INTEGER NOT NULL DEFAULT 2,
    max_investment_pods INTEGER NOT NULL DEFAULT 1,
    
    -- Advanced Features Access
    has_portfolio_rebalancing BOOLEAN DEFAULT false,
    has_market_intelligence BOOLEAN DEFAULT false,
    has_creator_studio BOOLEAN DEFAULT false,
    has_investment_pods BOOLEAN DEFAULT false,
    has_advanced_analytics BOOLEAN DEFAULT false,
    has_white_label BOOLEAN DEFAULT false,
    has_api_access BOOLEAN DEFAULT false,
    has_priority_support BOOLEAN DEFAULT false,
    has_custom_branding BOOLEAN DEFAULT false,
    
    -- Premium AI Features
    ai_intelligence_level VARCHAR(20) DEFAULT 'basic', -- basic, advanced, expert, custom
    can_use_gpt4 BOOLEAN DEFAULT false,
    can_use_claude3 BOOLEAN DEFAULT false,
    can_use_gemini_pro BOOLEAN DEFAULT false,
    
    -- Business Features
    team_seats_included INTEGER DEFAULT 1,
    storage_gb INTEGER DEFAULT 5,
    api_rate_limit_per_minute INTEGER DEFAULT 60,
    
    -- Display Order & Status
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_popular BOOLEAN DEFAULT false,
    badge_text VARCHAR(50), -- "Most Popular", "Best Value", etc.
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX idx_subscription_tiers_slug ON subscription_tiers(tier_slug);
CREATE INDEX idx_subscription_tiers_active ON subscription_tiers(is_active);

-- ============================================================================
-- TABLE 2: PREMIUM_FEATURES
-- Purpose: Feature flag management for granular control
-- ============================================================================
CREATE TABLE premium_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_key VARCHAR(100) NOT NULL UNIQUE,
    feature_name VARCHAR(200) NOT NULL,
    feature_description TEXT,
    feature_category VARCHAR(50), -- ai_models, platform, analytics, automation
    
    -- Access Control
    minimum_tier_required VARCHAR(50) NOT NULL,
    requires_addon BOOLEAN DEFAULT false,
    addon_price_monthly DECIMAL(10, 2),
    
    -- Usage Limits
    has_usage_limit BOOLEAN DEFAULT false,
    usage_limit_type VARCHAR(50), -- requests, executions, storage, etc.
    
    -- Status
    is_enabled BOOLEAN DEFAULT true,
    is_beta BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_premium_features_category ON premium_features(feature_category);
CREATE INDEX idx_premium_features_tier ON premium_features(minimum_tier_required);

-- ============================================================================
-- TABLE 3: USER_SUBSCRIPTIONS
-- Purpose: Track user subscription status and history
-- ============================================================================
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    tier_id UUID NOT NULL REFERENCES subscription_tiers(id),
    
    -- Subscription Details
    subscription_status VARCHAR(20) DEFAULT 'active', -- active, canceled, expired, past_due
    billing_cycle VARCHAR(20) DEFAULT 'monthly', -- monthly, yearly
    
    -- Payment Integration (Stripe)
    stripe_customer_id VARCHAR(100),
    stripe_subscription_id VARCHAR(100),
    stripe_payment_method_id VARCHAR(100),
    
    -- Billing Dates
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    trial_ends_at TIMESTAMP WITH TIME ZONE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    
    -- Usage Tracking
    current_ai_requests INTEGER DEFAULT 0,
    current_agent_deployments INTEGER DEFAULT 0,
    current_marketplace_listings INTEGER DEFAULT 0,
    current_validations INTEGER DEFAULT 0,
    
    -- Subscription Changes
    pending_tier_id UUID REFERENCES subscription_tiers(id), -- For scheduled upgrades/downgrades
    scheduled_change_date TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_active_user_subscription UNIQUE (user_id, subscription_status)
);

-- Create indexes
CREATE INDEX idx_user_subscriptions_user ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(subscription_status);
CREATE INDEX idx_user_subscriptions_stripe ON user_subscriptions(stripe_customer_id);
CREATE INDEX idx_user_subscriptions_period_end ON user_subscriptions(current_period_end);

-- ============================================================================
-- TABLE 4: USAGE_TRACKING
-- Purpose: Monitor feature usage against limits
-- ============================================================================
CREATE TABLE usage_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_id UUID REFERENCES user_subscriptions(id),
    
    -- Usage Details
    feature_key VARCHAR(100) NOT NULL,
    usage_type VARCHAR(50) NOT NULL, -- api_request, deployment, validation, etc.
    usage_count INTEGER DEFAULT 1,
    
    -- Resource Details
    resource_id UUID,
    resource_type VARCHAR(50), -- agent, validation, marketplace_listing, etc.
    
    -- AI Model Specific
    ai_model_used VARCHAR(50), -- gpt-4, claude-3, etc.
    tokens_consumed INTEGER,
    
    -- Metadata
    metadata JSONB DEFAULT '{}',
    
    -- Status
    was_within_limit BOOLEAN DEFAULT true,
    exceeded_limit BOOLEAN DEFAULT false,
    
    -- Timestamps
    tracked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX idx_usage_tracking_user ON usage_tracking(user_id);
CREATE INDEX idx_usage_tracking_subscription ON usage_tracking(subscription_id);
CREATE INDEX idx_usage_tracking_feature ON usage_tracking(feature_key);
CREATE INDEX idx_usage_tracking_date ON usage_tracking(tracked_at);
CREATE INDEX idx_usage_tracking_model ON usage_tracking(ai_model_used);

-- ============================================================================
-- TABLE 5: BILLING_HISTORY
-- Purpose: Complete billing transaction history
-- ============================================================================
CREATE TABLE billing_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_id UUID REFERENCES user_subscriptions(id),
    
    -- Transaction Details
    transaction_type VARCHAR(50) NOT NULL, -- charge, refund, upgrade, downgrade
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    
    -- Payment Gateway
    stripe_invoice_id VARCHAR(100),
    stripe_charge_id VARCHAR(100),
    stripe_payment_intent_id VARCHAR(100),
    
    -- Status
    payment_status VARCHAR(20) DEFAULT 'pending', -- pending, succeeded, failed, refunded
    failure_reason TEXT,
    
    -- Billing Period
    billing_period_start TIMESTAMP WITH TIME ZONE,
    billing_period_end TIMESTAMP WITH TIME ZONE,
    
    -- Invoice Details
    invoice_number VARCHAR(50),
    invoice_url TEXT,
    receipt_url TEXT,
    
    -- Metadata
    description TEXT,
    metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_billing_history_user ON billing_history(user_id);
CREATE INDEX idx_billing_history_subscription ON billing_history(subscription_id);
CREATE INDEX idx_billing_history_status ON billing_history(payment_status);
CREATE INDEX idx_billing_history_stripe_invoice ON billing_history(stripe_invoice_id);
CREATE INDEX idx_billing_history_date ON billing_history(created_at);

-- ============================================================================
-- SEED DATA: SUBSCRIPTION TIERS
-- ============================================================================

-- Free Tier
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular
) VALUES (
    'Free', 'free', 'Free Tier', 
    'Perfect for getting started with AI agent development. Basic features and limited AI model access.',
    0, 0,
    '["gpt-3.5-turbo"]', 100, 3, 1, 5, 1, 0,
    false, false, false, false, false, false, false, false, false,
    'basic', false, false, false,
    1, 2, 20,
    1, true, false
);

-- Pro Tier (Most Popular)
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular, badge_text
) VALUES (
    'Pro', 'pro', 'Pro Tier', 
    'For professional AI developers. Access to GPT-4 and advanced features with higher limits.',
    49.99, 479.90, -- Save ~20% on yearly
    '["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo"]', 1000, 20, 10, 25, 5, 3,
    true, true, true, true, true, false, true, false, false,
    'advanced', true, false, false,
    3, 50, 100,
    2, true, true, 'Most Popular'
);

-- Business Tier
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular
) VALUES (
    'Business', 'business', 'Business Tier', 
    'For growing teams and businesses. All AI models, white-label features, and priority support.',
    149.99, 1439.90, -- Save ~20% on yearly
    '["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo", "claude-3-opus", "claude-3-sonnet"]', 5000, 100, 50, 100, 20, 10,
    true, true, true, true, true, true, true, true, false,
    'expert', true, true, false,
    10, 200, 300,
    3, true, false
);

-- Enterprise Tier
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular, badge_text
) VALUES (
    'Enterprise', 'enterprise', 'Enterprise Tier', 
    'For large organizations. Unlimited access, custom AI models, dedicated support, and custom branding.',
    499.99, 4799.90, -- Save ~20% on yearly
    '["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo", "claude-3-opus", "claude-3-sonnet", "gemini-pro", "custom"]', 
    999999, 999999, 999999, 999999, 999999, 999999,
    true, true, true, true, true, true, true, true, true,
    'custom', true, true, true,
    999999, 1000, 1000,
    4, true, false, 'Best Value'
);

-- ============================================================================
-- SEED DATA: PREMIUM FEATURES
-- ============================================================================

INSERT INTO premium_features (feature_key, feature_name, feature_description, feature_category, minimum_tier_required, is_enabled) VALUES
-- AI Models
('ai_model_gpt4', 'GPT-4 Access', 'Access to OpenAI GPT-4 for advanced reasoning', 'ai_models', 'pro', true),
('ai_model_gpt4_turbo', 'GPT-4 Turbo Access', 'Access to OpenAI GPT-4 Turbo for faster responses', 'ai_models', 'pro', true),
('ai_model_claude3_opus', 'Claude 3 Opus', 'Access to Anthropic Claude 3 Opus', 'ai_models', 'business', true),
('ai_model_claude3_sonnet', 'Claude 3 Sonnet', 'Access to Anthropic Claude 3 Sonnet', 'ai_models', 'business', true),
('ai_model_gemini_pro', 'Gemini Pro', 'Access to Google Gemini Pro', 'ai_models', 'enterprise', true),

-- Platform Features
('portfolio_rebalancing', 'Portfolio Rebalancing', 'Automated portfolio optimization with Modern Portfolio Theory', 'platform', 'pro', true),
('market_intelligence', 'Market Intelligence Scanner', 'AI-powered market trend analysis and predictions', 'platform', 'pro', true),
('creator_studio', 'Agent Builder Studio', 'No-code visual agent builder with templates', 'platform', 'pro', true),
('investment_pods', 'Investment Pods', 'Social investment features with collaborative decision-making', 'platform', 'pro', true),
('white_label', 'White Label', 'Custom branding and white-label deployment options', 'platform', 'business', true),

-- Analytics
('advanced_analytics', 'Advanced Analytics', 'Deep performance insights and predictive analytics', 'analytics', 'pro', true),
('custom_reports', 'Custom Reports', 'Build and schedule custom analytics reports', 'analytics', 'business', true),
('data_export', 'Data Export', 'Export all data in multiple formats (CSV, JSON, Excel)', 'analytics', 'business', true),

-- Automation
('auto_scaling', 'Auto-Scaling', 'Automatic resource scaling based on demand', 'automation', 'pro', true),
('advanced_kill_rules', 'Advanced Kill Rules', 'Sophisticated automation rules for portfolio management', 'automation', 'pro', true),
('batch_operations', 'Batch Operations', 'Perform bulk operations on multiple agents', 'automation', 'business', true),

-- API Access
('api_access', 'API Access', 'Full REST API access with authentication', 'platform', 'pro', true),
('webhooks', 'Webhooks', 'Real-time event notifications via webhooks', 'platform', 'business', true),
('custom_integrations', 'Custom Integrations', 'Build custom integrations with third-party services', 'platform', 'enterprise', true),

-- Support
('priority_support', 'Priority Support', '24/7 priority support with faster response times', 'platform', 'business', true),
('dedicated_account_manager', 'Dedicated Account Manager', 'Personal account manager for enterprise clients', 'platform', 'enterprise', true);

-- ============================================================================
-- SEED DATA: SAMPLE USER SUBSCRIPTIONS
-- ============================================================================

-- Create sample user subscriptions for testing (using mock user IDs)
INSERT INTO user_subscriptions (
    user_id, tier_id, subscription_status, billing_cycle,
    stripe_customer_id, stripe_subscription_id,
    current_period_start, current_period_end,
    current_ai_requests, current_agent_deployments
) VALUES
-- Free user
(
    gen_random_uuid(),
    (SELECT id FROM subscription_tiers WHERE tier_slug = 'free'),
    'active', 'monthly',
    'cus_free_sample_001', 'sub_free_sample_001',
    NOW(), NOW() + INTERVAL '30 days',
    45, 2
),
-- Pro user (Most Popular)
(
    gen_random_uuid(),
    (SELECT id FROM subscription_tiers WHERE tier_slug = 'pro'),
    'active', 'monthly',
    'cus_pro_sample_001', 'sub_pro_sample_001',
    NOW(), NOW() + INTERVAL '30 days',
    523, 12
),
-- Business user
(
    gen_random_uuid(),
    (SELECT id FROM subscription_tiers WHERE tier_slug = 'business'),
    'active', 'yearly',
    'cus_business_sample_001', 'sub_business_sample_001',
    NOW(), NOW() + INTERVAL '365 days',
    2341, 45
);

-- ============================================================================
-- SEED DATA: SAMPLE USAGE TRACKING
-- ============================================================================

-- Add sample usage data for the past 7 days
INSERT INTO usage_tracking (user_id, subscription_id, feature_key, usage_type, ai_model_used, tokens_consumed, tracked_at)
SELECT 
    us.user_id,
    us.id,
    'ai_model_gpt4',
    'api_request',
    'gpt-4',
    (random() * 1000 + 100)::INTEGER,
    NOW() - (random() * INTERVAL '7 days')
FROM user_subscriptions us
WHERE us.subscription_status = 'active'
    AND EXISTS (SELECT 1 FROM subscription_tiers st WHERE st.id = us.tier_id AND st.can_use_gpt4 = true)
ORDER BY random()
LIMIT 50;

-- ============================================================================
-- SEED DATA: SAMPLE BILLING HISTORY
-- ============================================================================

-- Add sample billing records
INSERT INTO billing_history (
    user_id, subscription_id, transaction_type, amount, currency,
    stripe_invoice_id, stripe_charge_id, payment_status,
    billing_period_start, billing_period_end,
    invoice_number, description, paid_at
)
SELECT
    us.user_id,
    us.id,
    'charge',
    CASE 
        WHEN st.tier_slug = 'free' THEN 0
        WHEN st.tier_slug = 'pro' THEN 49.99
        WHEN st.tier_slug = 'business' THEN 149.99
        WHEN st.tier_slug = 'enterprise' THEN 499.99
    END,
    'USD',
    'in_' || substr(md5(random()::text), 1, 24),
    'ch_' || substr(md5(random()::text), 1, 24),
    'succeeded',
    us.current_period_start,
    us.current_period_end,
    'INV-' || to_char(NOW(), 'YYYYMM') || '-' || lpad(row_number() OVER ()::text, 6, '0'),
    'Subscription payment for ' || st.display_name,
    NOW() - INTERVAL '1 day'
FROM user_subscriptions us
JOIN subscription_tiers st ON us.tier_id = st.id
WHERE us.subscription_status = 'active';

-- ============================================================================
-- FUNCTIONS: AUTO-UPDATE TIMESTAMPS
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for all tables with updated_at
CREATE TRIGGER update_subscription_tiers_updated_at BEFORE UPDATE ON subscription_tiers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_premium_features_updated_at BEFORE UPDATE ON premium_features
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_billing_history_updated_at BEFORE UPDATE ON billing_history
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS: SUBSCRIPTION ANALYTICS
-- ============================================================================

-- View: Active Subscriptions Summary
CREATE OR REPLACE VIEW active_subscriptions_summary AS
SELECT 
    st.tier_name,
    st.tier_slug,
    COUNT(us.id) as active_users,
    SUM(CASE WHEN us.billing_cycle = 'monthly' THEN st.price_monthly ELSE st.price_yearly/12 END) as monthly_recurring_revenue,
    AVG(us.current_ai_requests) as avg_ai_requests,
    AVG(us.current_agent_deployments) as avg_agent_deployments
FROM subscription_tiers st
LEFT JOIN user_subscriptions us ON st.id = us.tier_id AND us.subscription_status = 'active'
GROUP BY st.tier_name, st.tier_slug, st.display_order
ORDER BY st.display_order;

-- View: User Subscription Details with Limits
CREATE OR REPLACE VIEW user_subscription_details AS
SELECT 
    us.id as subscription_id,
    us.user_id,
    st.tier_name,
    st.tier_slug,
    st.display_name,
    us.subscription_status,
    us.billing_cycle,
    
    -- Current Usage
    us.current_ai_requests,
    us.current_agent_deployments,
    us.current_marketplace_listings,
    us.current_validations,
    
    -- Limits
    st.monthly_ai_requests as limit_ai_requests,
    st.monthly_agent_deployments as limit_agent_deployments,
    st.monthly_marketplace_listings as limit_marketplace_listings,
    st.max_concurrent_validations as limit_validations,
    
    -- Usage Percentage
    ROUND((us.current_ai_requests::DECIMAL / NULLIF(st.monthly_ai_requests, 0) * 100), 2) as ai_requests_usage_pct,
    ROUND((us.current_agent_deployments::DECIMAL / NULLIF(st.monthly_agent_deployments, 0) * 100), 2) as deployments_usage_pct,
    
    -- Features
    st.has_portfolio_rebalancing,
    st.has_market_intelligence,
    st.has_creator_studio,
    st.has_investment_pods,
    st.has_advanced_analytics,
    st.has_white_label,
    st.has_api_access,
    
    -- AI Models
    st.ai_model_access,
    st.can_use_gpt4,
    st.can_use_claude3,
    st.can_use_gemini_pro,
    
    -- Billing
    us.current_period_start,
    us.current_period_end,
    EXTRACT(DAYS FROM (us.current_period_end - NOW())) as days_until_renewal
FROM user_subscriptions us
JOIN subscription_tiers st ON us.tier_id = st.id
WHERE us.subscription_status = 'active';

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE subscription_tiers IS 'Defines available subscription tiers with features and limits';
COMMENT ON TABLE premium_features IS 'Feature flag management for granular access control';
COMMENT ON TABLE user_subscriptions IS 'Tracks user subscription status and billing information';
COMMENT ON TABLE usage_tracking IS 'Monitors feature usage against subscription limits';
COMMENT ON TABLE billing_history IS 'Complete billing transaction history';

-- ============================================================================
-- COMPLETION
-- ============================================================================

SELECT 'Premium Intelligence Tiers schema created successfully!' as status,
       (SELECT COUNT(*) FROM subscription_tiers) as tiers_count,
       (SELECT COUNT(*) FROM premium_features) as features_count,
       (SELECT COUNT(*) FROM user_subscriptions) as sample_subscriptions,
       (SELECT COUNT(*) FROM usage_tracking) as sample_usage_records,
       (SELECT COUNT(*) FROM billing_history) as sample_billing_records;

-- Adding schema: database/revenue_optimization_schema.sql
-- Revenue Optimization Engine Database Schema
-- Improvement #10: Dynamic pricing, upselling, cross-selling, and A/B testing

-- Revenue Optimization Table
CREATE TABLE IF NOT EXISTS revenue_optimization (
    optimization_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    strategy_type VARCHAR(50) NOT NULL CHECK (strategy_type IN (
        'dynamic_pricing',
        'upselling',
        'cross_selling', 
        'revenue_diversification',
        'ab_testing'
    )),
    current_price DECIMAL(10,2),
    optimized_price DECIMAL(10,2),
    conversion_rate_before DECIMAL(5,4),
    conversion_rate_after DECIMAL(5,4),
    revenue_impact DECIMAL(10,2),
    upsell_opportunities JSONB,
    crosssell_products JSONB,
    success_probability DECIMAL(5,4) CHECK (success_probability >= 0 AND success_probability <= 1),
    implemented_at TIMESTAMP WITH TIME ZONE,
    performance_metrics JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_strategy_type ON revenue_optimization(strategy_type);
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_created_at ON revenue_optimization(created_at);
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_success_probability ON revenue_optimization(success_probability);
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_revenue_impact ON revenue_optimization(revenue_impact);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_revenue_optimization_updated_at
    BEFORE UPDATE ON revenue_optimization
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample data insertion for testing
INSERT INTO revenue_optimization (
    optimization_id,
    strategy_type,
    current_price,
    optimized_price,
    conversion_rate_before,
    conversion_rate_after,
    revenue_impact,
    upsell_opportunities,
    crosssell_products,
    success_probability,
    implemented_at,
    performance_metrics,
    created_at
) VALUES 
(
    gen_random_uuid(),
    'dynamic_pricing',
    99.00,
    109.00,
    0.0450,
    0.0425,
    1500.00,
    '[
        {
            "type": "premium_upgrade",
            "product": "Pro Tier",
            "trigger_score": 0.85,
            "estimated_ltv_increase": 2400,
            "conversion_probability": 0.35
        },
        {
            "type": "feature_addon",
            "product": "Advanced Analytics",
            "trigger_score": 0.72,
            "estimated_ltv_increase": 800,
            "conversion_probability": 0.28
        }
    ]'::jsonb,
    '[]'::jsonb,
    0.78,
    NOW() - INTERVAL '5 days',
    '{
        "price_elasticity": -1.2,
        "market_demand": 0.65,
        "competitor_analysis": {
            "avg_price": 95.50,
            "position": "competitive"
        },
        "test_duration_days": 14,
        "sample_size": 1250
    }'::jsonb,
    NOW() - INTERVAL '5 days'
),
(
    gen_random_uuid(),
    'upselling',
    0.00,
    0.00,
    0.0000,
    0.0000,
    3200.00,
    '[
        {
            "type": "volume_upgrade",
            "product": "Enterprise License",
            "trigger_score": 0.91,
            "estimated_ltv_increase": 4800,
            "conversion_probability": 0.42
        },
        {
            "type": "feature_bundle",
            "product": "Complete Suite",
            "trigger_score": 0.76,
            "estimated_ltv_increase": 2100,
            "conversion_probability": 0.31
        }
    ]'::jsonb,
    '[]'::jsonb,
    0.72,
    NOW() - INTERVAL '3 days',
    '{
        "total_opportunities": 4,
        "avg_conversion_probability": 0.33,
        "trigger_types": ["premium_upgrade", "feature_addon", "volume_upgrade", "feature_bundle"],
        "automation_enabled": true
    }'::jsonb,
    NOW() - INTERVAL '3 days'
),
(
    gen_random_uuid(),
    'cross_selling',
    0.00,
    0.00,
    0.0000,
    0.0000,
    1850.00,
    '[]'::jsonb,
    '[
        {
            "primary_product": "Basic Plan",
            "complementary_product": "Email Marketing Tool",
            "affinity_score": 0.82,
            "bundling_discount": 0.10,
            "seasonal_factor": 1.05,
            "purchase_likelihood": 0.28
        },
        {
            "primary_product": "Basic Plan", 
            "complementary_product": "Customer Support Chat",
            "affinity_score": 0.74,
            "bundling_discount": 0.05,
            "seasonal_factor": 1.00,
            "purchase_likelihood": 0.22
        }
    ]'::jsonb,
    0.68,
    NOW() - INTERVAL '2 days',
    '{
        "total_suggestions": 6,
        "avg_affinity_score": 0.76,
        "bundle_opportunities": 4,
        "placement_strategy": {
            "primary_placement": "checkout_page",
            "secondary_placement": "account_dashboard",
            "trigger_delay": "after_first_purchase"
        }
    }'::jsonb,
    NOW() - INTERVAL '2 days'
),
(
    gen_random_uuid(),
    'revenue_diversification',
    0.00,
    0.00,
    0.0000,
    0.0000,
    170000.00,
    '[]'::jsonb,
    '[]'::jsonb,
    0.65,
    NOW() - INTERVAL '1 day',
    '{
        "concentration_risk": 0.75,
        "current_streams_count": 3,
        "diversification_opportunities": 3,
        "predictability_improvement": 0.25,
        "implementation_roadmap": [
            {
                "phase": 1,
                "stream": "subscription_upgrade",
                "timeline": "3_months",
                "priority": 50000
            },
            {
                "phase": 2,
                "stream": "enterprise_tier",
                "timeline": "6_months", 
                "priority": 120000
            }
        ]
    }'::jsonb,
    NOW() - INTERVAL '1 day'
),
(
    gen_random_uuid(),
    'ab_testing',
    99.00,
    0.00,
    0.0450,
    0.0000,
    0.00,
    '[]'::jsonb,
    '[]'::jsonb,
    0.50,
    NOW(),
    '{
        "test_id": "ab_test_' || substr(gen_random_uuid()::text, 1, 8),
        "variants": [
            {"id": "control", "price": 99.00, "name": "Current Price"},
            {"id": "variant_a", "price": 109.00, "name": "Premium Positioning"},
            {"id": "variant_b", "price": 89.00, "name": "Competitive Pricing"}
        ],
        "allocation": [
            {"variant_id": "control", "allocation_percent": 33.33},
            {"variant_id": "variant_a", "allocation_percent": 33.33},
            {"variant_id": "variant_b", "allocation_percent": 33.34}
        ],
        "start_time": NOW(),
        "duration_days": 21,
        "sample_size_needed": 1500,
        "success_criteria": {
            "primary_metric": "revenue_per_user",
            "minimum_effect_size": 0.05,
            "confidence_level": 0.95,
            "power": 0.8
        }
    }'::jsonb,
    NOW()
);

-- Create view for revenue optimization dashboard
CREATE OR REPLACE VIEW revenue_optimization_summary AS
SELECT 
    strategy_type,
    COUNT(*) as total_optimizations,
    AVG(success_probability) as avg_success_probability,
    SUM(revenue_impact) as total_revenue_impact,
    MAX(created_at) as latest_optimization,
    COUNT(CASE WHEN implemented_at IS NOT NULL THEN 1 END) as implemented_count
FROM revenue_optimization
GROUP BY strategy_type;

-- Create function to get optimization recommendations
CREATE OR REPLACE FUNCTION get_optimization_recommendations(
    p_strategy_type VARCHAR DEFAULT NULL,
    p_min_success_probability DECIMAL DEFAULT 0.5,
    p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
    optimization_id UUID,
    strategy_type VARCHAR,
    current_price DECIMAL,
    optimized_price DECIMAL,
    success_probability DECIMAL,
    revenue_impact DECIMAL,
    recommendations JSONB,
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ro.optimization_id,
        ro.strategy_type,
        ro.current_price,
        ro.optimized_price,
        ro.success_probability,
        ro.revenue_impact,
        ro.performance_metrics->>'recommendations' as recommendations,
        ro.created_at
    FROM revenue_optimization ro
    WHERE (p_strategy_type IS NULL OR ro.strategy_type = p_strategy_type)
        AND ro.success_probability >= p_min_success_probability
        AND ro.implemented_at IS NULL  -- Only show unimplemented optimizations
    ORDER BY ro.success_probability DESC, ro.revenue_impact DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Create function to update optimization performance
CREATE OR REPLACE FUNCTION update_optimization_performance(
    p_optimization_id UUID,
    p_new_revenue_impact DECIMAL,
    p_new_conversion_rate DECIMAL,
    p_performance_update JSONB DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_current_impact DECIMAL;
    v_current_conversion DECIMAL;
BEGIN
    -- Get current metrics
    SELECT revenue_impact, conversion_rate_after 
    INTO v_current_impact, v_current_conversion
    FROM revenue_optimization 
    WHERE optimization_id = p_optimization_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Optimization not found: %', p_optimization_id;
    END IF;
    
    -- Update performance metrics
    UPDATE revenue_optimization 
    SET 
        revenue_impact = COALESCE(p_new_revenue_impact, revenue_impact),
        conversion_rate_after = COALESCE(p_new_conversion_rate, conversion_rate_after),
        performance_metrics = COALESCE(
            performance_metrics || p_performance_update, 
            performance_metrics
        ),
        updated_at = NOW()
    WHERE optimization_id = p_optimization_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Create analytics view for revenue optimization trends
CREATE OR REPLACE VIEW revenue_optimization_trends AS
SELECT 
    DATE_TRUNC('month', created_at) as month,
    strategy_type,
    COUNT(*) as optimizations_count,
    AVG(success_probability) as avg_success_rate,
    SUM(revenue_impact) as total_revenue_impact,
    AVG(revenue_impact) as avg_revenue_impact,
    COUNT(CASE WHEN implemented_at IS NOT NULL THEN 1 END) as implemented_count
FROM revenue_optimization
WHERE created_at >= NOW() - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', created_at), strategy_type
ORDER BY month DESC, strategy_type;

-- Grant permissions (adjust based on your security model)
-- ALTER TABLE revenue_optimization ENABLE ROW LEVEL SECURITY;
-- 
-- CREATE POLICY "Enable read access for authenticated users" ON revenue_optimization
--     FOR SELECT USING (auth.role() = 'authenticated');
-- 
-- CREATE POLICY "Enable insert for service role" ON revenue_optimization
--     FOR INSERT WITH CHECK (auth.role() = 'service_role');
-- 
-- CREATE POLICY "Enable update for service role" ON revenue_optimization
--     FOR UPDATE USING (auth.role() = 'service_role');

-- Add comments for documentation
COMMENT ON TABLE revenue_optimization IS 'Revenue optimization strategies and their performance tracking';
COMMENT ON COLUMN revenue_optimization.optimization_id IS 'Unique identifier for each optimization record';
COMMENT ON COLUMN revenue_optimization.strategy_type IS 'Type of optimization strategy: dynamic_pricing, upselling, cross_selling, revenue_diversification, ab_testing';
COMMENT ON COLUMN revenue_optimization.current_price IS 'Current price before optimization';
COMMENT ON COLUMN revenue_optimization.optimized_price IS 'Suggested optimal price';
COMMENT ON COLUMN revenue_optimization.conversion_rate_before IS 'Conversion rate before optimization';
COMMENT ON COLUMN revenue_optimization.conversion_rate_after IS 'Predicted or actual conversion rate after optimization';
COMMENT ON COLUMN revenue_optimization.revenue_impact IS 'Expected or actual revenue impact in dollars';
COMMENT ON COLUMN revenue_optimization.upsell_opportunities IS 'JSON array of upsell opportunities identified';
COMMENT ON COLUMN revenue_optimization.crosssell_products IS 'JSON array of cross-sell product recommendations';
COMMENT ON COLUMN revenue_optimization.success_probability IS 'Probability of success (0-1) based on historical data and market analysis';
COMMENT ON COLUMN revenue_optimization.performance_metrics IS 'JSON object containing detailed performance metrics and test parameters';

