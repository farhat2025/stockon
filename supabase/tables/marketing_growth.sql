CREATE TABLE marketing_growth (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 15,
    campaign_name VARCHAR(255) NOT NULL,
    campaign_type VARCHAR(100),
    performance_metrics JSONB,
    referral_data JSONB,
    content_assets JSONB,
    roi_score DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);