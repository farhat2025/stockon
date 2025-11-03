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
