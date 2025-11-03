-- Migration: 004_create_agent_tables_part3
-- Agent Tables Creation - Part 3 (Agents 15, 17, 18, 19, 20)
-- Multi-Agent Database System

-- Agent 15: Marketing Growth
CREATE TABLE marketing_growth (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 15,
    campaign_id VARCHAR(255),
    campaign_name VARCHAR(255),
    platform campaign_platform_enum NOT NULL,
    campaign_type campaign_type_enum NOT NULL,
    metrics_data JSONB,
    target_audience JSONB,
    budget_data JSONB,
    performance_score DECIMAL(5, 2) DEFAULT 0,
    status campaign_status_enum DEFAULT 'PLANNING',
    ad_spend DECIMAL(12, 2) DEFAULT 0,
    revenue_generated DECIMAL(12, 2) DEFAULT 0,
    roi_percentage DECIMAL(8, 4),
    ctr_percentage DECIMAL(5, 4),
    conversion_rate DECIMAL(5, 4),
    reach_count INTEGER DEFAULT 0,
    impressions_count INTEGER DEFAULT 0,
    clicks_count INTEGER DEFAULT 0,
    conversions_count INTEGER DEFAULT 0,
    start_date DATE,
    end_date DATE,
    created_by UUID REFERENCES auth.users(id),
    approved_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT positive_ad_spend CHECK (ad_spend >= 0),
    CONSTRAINT positive_revenue CHECK (revenue_generated >= 0),
    CONSTRAINT positive_reach CHECK (reach_count >= 0),
    CONSTRAINT valid_ctr CHECK (ctr_percentage >= 0 AND ctr_percentage <= 100),
    CONSTRAINT valid_conversion CHECK (conversion_rate >= 0 AND conversion_rate <= 100)
);

-- Marketing Assets Table
CREATE TABLE marketing_assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 15,
    asset_type asset_type_enum NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500),
    file_size INTEGER,
    file_format VARCHAR(20),
    file_metadata JSONB,
    usage_metrics JSONB,
    status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'ACTIVE', 'ARCHIVED', 'DELETED')),
    campaign_id VARCHAR(255),
    dimensions VARCHAR(50),
    color_profile VARCHAR(50),
    copyright_info JSONB,
    usage_rights TEXT,
    tags JSONB,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_file_size CHECK (file_size >= 0)
);

-- Marketing Asset Analytics Table
CREATE TABLE marketing_asset_analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 15,
    asset_id UUID REFERENCES marketing_assets(id) ON DELETE CASCADE,
    metric_type VARCHAR(50) NOT NULL,
    metric_value DECIMAL(15, 4),
    metric_data JSONB,
    measurement_date DATE DEFAULT CURRENT_DATE,
    platform VARCHAR(50),
    campaign_id VARCHAR(255),
    audience_segment VARCHAR(100),
    geographic_region VARCHAR(100),
    device_type VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT positive_metric_value CHECK (metric_value >= 0)
);

-- Agent 17: Oracle Data Feeds
CREATE TABLE oracle_data_feeds (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 17,
    feed_type feed_type_enum NOT NULL,
    data_source VARCHAR(255) NOT NULL,
    feed_data JSONB NOT NULL,
    data_quality_score DECIMAL(3, 2) CHECK (data_quality_score >= 0 AND data_quality_score <= 1),
    source_url VARCHAR(500),
    api_key_used VARCHAR(255),
    last_verified_at TIMESTAMPTZ,
    verification_status VARCHAR(50) DEFAULT 'PENDING',
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    expiry_timestamp TIMESTAMPTZ,
    signature VARCHAR(255),
    public_key VARCHAR(255),
    reliability_score DECIMAL(3, 2) DEFAULT 0,
    update_frequency_seconds INTEGER,
    cost_per_update DECIMAL(8, 4),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT positive_quality CHECK (data_quality_score >= 0 AND data_quality_score <= 1),
    CONSTRAINT positive_reliability CHECK (reliability_score >= 0 AND reliability_score <= 1),
    CONSTRAINT positive_frequency CHECK (update_frequency_seconds > 0)
);

-- Agent 18: Security Monitoring
CREATE TABLE security_monitoring (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 18,
    event_type event_type_enum NOT NULL,
    event_data JSONB,
    severity severity_enum DEFAULT 'INFO',
    source_ip INET,
    user_agent TEXT,
    affected_user_id UUID REFERENCES auth.users(id),
    session_id VARCHAR(255),
    geo_location JSONB,
    threat_indicators JSONB,
    risk_score DECIMAL(3, 2) CHECK (risk_score >= 0 AND risk_score <= 1),
    resolved BOOLEAN DEFAULT FALSE,
    resolution_notes TEXT,
    resolved_by UUID REFERENCES auth.users(id),
    resolved_at TIMESTAMPTZ,
    escalated BOOLEAN DEFAULT FALSE,
    escalated_to UUID REFERENCES auth.users(id),
    investigation_status VARCHAR(50) DEFAULT 'OPEN',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_risk_score CHECK (risk_score >= 0 AND risk_score <= 1)
);

-- Agent 19: Education Platform
CREATE TABLE education_platform (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 19,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id VARCHAR(255) NOT NULL,
    course_name VARCHAR(255),
    progress_status progress_status_enum DEFAULT 'NOT_STARTED',
    progress_percentage DECIMAL(5, 2) DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    quiz_scores JSONB,
    time_spent_minutes INTEGER DEFAULT 0,
    completion_criteria JSONB,
    learning_path JSONB,
    prerequisites JSONB,
    certificate_issued BOOLEAN DEFAULT FALSE,
    certificate_url VARCHAR(500),
    instructor_feedback TEXT,
    peer_reviews JSONB,
    last_activity TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    deadline_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_progress CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    CONSTRAINT positive_time_spent CHECK (time_spent_minutes >= 0)
);

-- Agent 20: AI Assistant Logs
CREATE TABLE ai_assistant_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 20,
    session_id VARCHAR(255),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    request_data JSONB,
    response_data JSONB,
    intent_detected VARCHAR(255),
    confidence_score DECIMAL(3, 2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    response_time_ms INTEGER,
    tokens_used INTEGER,
    model_version VARCHAR(50),
    api_provider VARCHAR(100),
    cost_usd DECIMAL(8, 4),
    language_detected VARCHAR(10),
    sentiment_score DECIMAL(3, 2),
    escalation_required BOOLEAN DEFAULT FALSE,
    feedback_rating INTEGER CHECK (feedback_rating >= 1 AND feedback_rating <= 5),
    feedback_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_response_time CHECK (response_time_ms >= 0),
    CONSTRAINT positive_tokens CHECK (tokens_used >= 0),
    CONSTRAINT positive_cost CHECK (cost_usd >= 0),
    CONSTRAINT valid_sentiment CHECK (sentiment_score >= -1 AND sentiment_score <= 1)
);

-- Enable RLS on all tables
ALTER TABLE marketing_growth ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_asset_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE oracle_data_feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE education_platform ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_assistant_logs ENABLE ROW LEVEL SECURITY;

-- Create indexes for better performance
CREATE INDEX idx_marketing_growth_agent_id ON marketing_growth(agent_id);
CREATE INDEX idx_marketing_growth_campaign ON marketing_growth(campaign_id);
CREATE INDEX idx_marketing_growth_platform ON marketing_growth(platform);
CREATE INDEX idx_marketing_growth_type ON marketing_growth(campaign_type);
CREATE INDEX idx_marketing_growth_status ON marketing_growth(status);
CREATE INDEX idx_marketing_growth_performance ON marketing_growth(performance_score DESC);
CREATE INDEX idx_marketing_growth_dates ON marketing_growth(start_date, end_date);
CREATE INDEX idx_marketing_growth_created ON marketing_growth(created_at DESC);

CREATE INDEX idx_marketing_assets_agent_id ON marketing_assets(agent_id);
CREATE INDEX idx_marketing_assets_type ON marketing_assets(asset_type);
CREATE INDEX idx_marketing_assets_status ON marketing_assets(status);
CREATE INDEX idx_marketing_assets_campaign ON marketing_assets(campaign_id);
CREATE INDEX idx_marketing_assets_created ON marketing_assets(created_at DESC);

CREATE INDEX idx_marketing_asset_analytics_agent_id ON marketing_asset_analytics(agent_id);
CREATE INDEX idx_marketing_asset_analytics_asset ON marketing_asset_analytics(asset_id);
CREATE INDEX idx_marketing_asset_analytics_metric ON marketing_asset_analytics(metric_type);
CREATE INDEX idx_marketing_asset_analytics_date ON marketing_asset_analytics(measurement_date DESC);
CREATE INDEX idx_marketing_asset_analytics_value ON marketing_asset_analytics(metric_value DESC);

CREATE INDEX idx_oracle_data_feeds_agent_id ON oracle_data_feeds(agent_id);
CREATE INDEX idx_oracle_data_feeds_type ON oracle_data_feeds(feed_type);
CREATE INDEX idx_oracle_data_feeds_source ON oracle_data_feeds(data_source);
CREATE INDEX idx_oracle_data_feeds_timestamp ON oracle_data_feeds(timestamp DESC);
CREATE INDEX idx_oracle_data_feeds_expiry ON oracle_data_feeds(expiry_timestamp);
CREATE INDEX idx_oracle_data_feeds_quality ON oracle_data_feeds(data_quality_score DESC);

CREATE INDEX idx_security_monitoring_agent_id ON security_monitoring(agent_id);
CREATE INDEX idx_security_monitoring_event_type ON security_monitoring(event_type);
CREATE INDEX idx_security_monitoring_severity ON security_monitoring(severity, created_at DESC);
CREATE INDEX idx_security_monitoring_ip ON security_monitoring(source_ip);
CREATE INDEX idx_security_monitoring_user ON security_monitoring(affected_user_id);
CREATE INDEX idx_security_monitoring_resolved ON security_monitoring(resolved, created_at DESC);
CREATE INDEX idx_security_monitoring_risk ON security_monitoring(risk_score DESC);

CREATE INDEX idx_education_platform_agent_id ON education_platform(agent_id);
CREATE INDEX idx_education_platform_user ON education_platform(user_id);
CREATE INDEX idx_education_platform_course ON education_platform(course_id);
CREATE INDEX idx_education_platform_progress ON education_platform(progress_status);
CREATE INDEX idx_education_platform_activity ON education_platform(last_activity DESC);
CREATE INDEX idx_education_platform_percentage ON education_platform(progress_percentage DESC);

CREATE INDEX idx_ai_assistant_logs_agent_id ON ai_assistant_logs(agent_id);
CREATE INDEX idx_ai_assistant_logs_session ON ai_assistant_logs(session_id);
CREATE INDEX idx_ai_assistant_logs_user ON ai_assistant_logs(user_id);
CREATE INDEX idx_ai_assistant_logs_intent ON ai_assistant_logs(intent_detected);
CREATE INDEX idx_ai_assistant_logs_confidence ON ai_assistant_logs(confidence_score DESC);
CREATE INDEX idx_ai_assistant_logs_created ON ai_assistant_logs(created_at DESC);

-- Create triggers for updated_at
CREATE TRIGGER update_marketing_growth_updated_at 
    BEFORE UPDATE ON marketing_growth 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_marketing_assets_updated_at 
    BEFORE UPDATE ON marketing_assets 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_marketing_asset_analytics_updated_at 
    BEFORE UPDATE ON marketing_asset_analytics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_oracle_data_feeds_updated_at 
    BEFORE UPDATE ON oracle_data_feeds 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_security_monitoring_updated_at 
    BEFORE UPDATE ON security_monitoring 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_education_platform_updated_at 
    BEFORE UPDATE ON education_platform 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();