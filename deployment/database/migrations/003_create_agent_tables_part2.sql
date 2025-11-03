-- Migration: 003_create_agent_tables_part2
-- Agent Tables Creation - Part 2 (Agents 8, 9, 10, 11)
-- Multi-Agent Database System

-- Agent 8: Legal Compliance
CREATE TABLE legal_compliance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 8,
    case_type case_type_enum NOT NULL,
    case_title VARCHAR(500) NOT NULL,
    status case_status_enum DEFAULT 'OPEN',
    compliance_framework VARCHAR(100),
    jurisdiction VARCHAR(100),
    case_data JSONB,
    resolution_data JSONB,
    risk_level risk_level_enum DEFAULT 'MEDIUM',
    assigned_lawyer_id UUID REFERENCES auth.users(id),
    regulatory_body VARCHAR(200),
    case_priority INTEGER DEFAULT 50 CHECK (case_priority >= 0 AND case_priority <= 100),
    estimated_resolution_date DATE,
    actual_resolution_date DATE,
    monetary_amount DECIMAL(15, 2),
    penalties_applied BOOLEAN DEFAULT FALSE,
    appeal_status VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_priority CHECK (case_priority >= 0 AND case_priority <= 100)
);

-- Agent 9: Token Economics
CREATE TABLE token_economics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 9,
    token_symbol VARCHAR(20) NOT NULL,
    metric_type VARCHAR(50) NOT NULL,
    metric_value DECIMAL(20, 8),
    metric_data JSONB,
    measurement_period metric_period_enum DEFAULT 'REAL_TIME',
    blockchain_network VARCHAR(50),
    contract_address VARCHAR(255),
    market_cap DECIMAL(20, 2),
    trading_volume_24h DECIMAL(20, 2),
    price_change_24h DECIMAL(8, 4),
    circulating_supply DECIMAL(20, 8),
    total_supply DECIMAL(20, 8),
    max_supply DECIMAL(20, 8),
    holder_count INTEGER,
    transaction_count_24h INTEGER,
    exchange_listings JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT positive_market_cap CHECK (market_cap >= 0),
    CONSTRAINT positive_volume CHECK (trading_volume_24h >= 0),
    CONSTRAINT valid_price_change CHECK (price_change_24h >= -100 AND price_change_24h <= 100)
);

-- Agent 10: Project Onboarding
CREATE TABLE project_onboarding (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 10,
    project_id VARCHAR(255) NOT NULL UNIQUE,
    project_name VARCHAR(255) NOT NULL,
    onboarding_status onboarding_status_enum DEFAULT 'NOT_STARTED',
    current_stage VARCHAR(100),
    progress_data JSONB,
    requirements_data JSONB,
    completion_percentage DECIMAL(5, 2) DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
    assigned_manager_id UUID REFERENCES auth.users(id),
    project_type VARCHAR(100),
    industry_sector VARCHAR(100),
    estimated_timeline_weeks INTEGER,
    actual_start_date DATE,
    expected_completion_date DATE,
    actual_completion_date DATE,
    budget_allocated DECIMAL(15, 2),
    budget_spent DECIMAL(15, 2) DEFAULT 0,
    stakeholders JSONB,
    documentation_links JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_percentage CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
    CONSTRAINT valid_budget CHECK (budget_spent >= 0 AND budget_spent <= budget_allocated)
);

-- Agent 11: Community Manager
CREATE TABLE community_manager (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 11,
    platform platform_enum NOT NULL,
    content_type VARCHAR(50) NOT NULL,
    content_data JSONB,
    engagement_metrics JSONB,
    status content_status_enum DEFAULT 'DRAFT',
    scheduled_time TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    target_audience JSONB,
    content_tags JSONB,
    moderation_required BOOLEAN DEFAULT FALSE,
    moderator_id UUID REFERENCES auth.users(id),
    approval_status VARCHAR(50) DEFAULT 'PENDING',
    reach_estimate INTEGER,
    actual_reach INTEGER,
    engagement_rate DECIMAL(5, 4),
    performance_score DECIMAL(5, 2),
    campaign_id VARCHAR(255),
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_reach CHECK (reach_estimate >= 0 AND actual_reach >= 0),
    CONSTRAINT valid_engagement CHECK (engagement_rate >= 0 AND engagement_rate <= 1)
);

-- Enable RLS on all tables
ALTER TABLE legal_compliance ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_economics ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_onboarding ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_manager ENABLE ROW LEVEL SECURITY;

-- Create indexes for better performance
CREATE INDEX idx_legal_compliance_agent_id ON legal_compliance(agent_id);
CREATE INDEX idx_legal_compliance_case_type ON legal_compliance(case_type);
CREATE INDEX idx_legal_compliance_status ON legal_compliance(status);
CREATE INDEX idx_legal_compliance_risk_level ON legal_compliance(risk_level);
CREATE INDEX idx_legal_compliance_assigned ON legal_compliance(assigned_lawyer_id);
CREATE INDEX idx_legal_compliance_created ON legal_compliance(created_at DESC);
CREATE INDEX idx_legal_compliance_priority ON legal_compliance(case_priority DESC, created_at DESC);

CREATE INDEX idx_token_economics_agent_id ON token_economics(agent_id);
CREATE INDEX idx_token_economics_token_symbol ON token_economics(token_symbol);
CREATE INDEX idx_token_economics_metric_type ON token_economics(metric_type);
CREATE INDEX idx_token_economics_period ON token_economics(measurement_period);
CREATE INDEX idx_token_economics_network ON token_economics(blockchain_network);
CREATE INDEX idx_token_economics_market_cap ON token_economics(market_cap DESC);
CREATE INDEX idx_token_economics_created ON token_economics(created_at DESC);

CREATE INDEX idx_project_onboarding_agent_id ON project_onboarding(agent_id);
CREATE INDEX idx_project_onboarding_project_id ON project_onboarding(project_id);
CREATE INDEX idx_project_onboarding_status ON project_onboarding(onboarding_status);
CREATE INDEX idx_project_onboarding_stage ON project_onboarding(current_stage);
CREATE INDEX idx_project_onboarding_manager ON project_onboarding(assigned_manager_id);
CREATE INDEX idx_project_onboarding_type ON project_onboarding(project_type);
CREATE INDEX idx_project_onboarding_completion ON project_onboarding(completion_percentage DESC);
CREATE INDEX idx_project_onboarding_created ON project_onboarding(created_at DESC);

CREATE INDEX idx_community_manager_agent_id ON community_manager(agent_id);
CREATE INDEX idx_community_manager_platform ON community_manager(platform);
CREATE INDEX idx_community_manager_status ON community_manager(status);
CREATE INDEX idx_community_manager_scheduled ON community_manager(scheduled_time);
CREATE INDEX idx_community_manager_published ON community_manager(published_at);
CREATE INDEX idx_community_manager_moderation ON community_manager(moderation_required, created_at DESC);
CREATE INDEX idx_community_manager_created ON community_manager(created_at DESC);

-- Create triggers for updated_at
CREATE TRIGGER update_legal_compliance_updated_at 
    BEFORE UPDATE ON legal_compliance 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_token_economics_updated_at 
    BEFORE UPDATE ON token_economics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_onboarding_updated_at 
    BEFORE UPDATE ON project_onboarding 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_community_manager_updated_at 
    BEFORE UPDATE ON community_manager 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();