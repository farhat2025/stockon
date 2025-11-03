-- Add new tables for STOCKON improvements

-- Table: ab_tests
CREATE TABLE IF NOT EXISTS ab_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    variant_a TEXT NOT NULL,
    variant_b TEXT NOT NULL,
    visitors_a INTEGER DEFAULT 0,
    visitors_b INTEGER DEFAULT 0,
    conversions_a INTEGER DEFAULT 0,
    conversions_b INTEGER DEFAULT 0,
    confidence_level DECIMAL(5,2) DEFAULT 95.00,
    significance_achieved BOOLEAN DEFAULT FALSE,
    winning_variant VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: agent_bundles
CREATE TABLE IF NOT EXISTS agent_bundles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    agent_ids TEXT[] NOT NULL,
    bundle_price DECIMAL(10,2) NOT NULL,
    individual_price DECIMAL(10,2) NOT NULL,
    discount_percentage INTEGER NOT NULL,
    stripe_bundle_id VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: white_label_instances
CREATE TABLE IF NOT EXISTS white_label_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_agent_id UUID REFERENCES agents(id),
    industry VARCHAR(100) NOT NULL,
    instance_name VARCHAR(255) NOT NULL,
    instance_description TEXT,
    price_multiplier DECIMAL(4,2) NOT NULL,
    target_price DECIMAL(10,2) NOT NULL,
    revenue_multiplier DECIMAL(4,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: pivot_attempts
CREATE TABLE IF NOT EXISTS pivot_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID REFERENCES agents(id),
    pivot_type VARCHAR(50) NOT NULL, -- pricing, market, feature, distribution, positioning
    pivot_description TEXT NOT NULL,
    previous_metrics JSONB,
    target_metrics JSONB,
    status VARCHAR(50) DEFAULT 'pending',
    success_criteria JSONB,
    evaluation_result JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    evaluated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: ml_training_logs
CREATE TABLE IF NOT EXISTS ml_training_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_type VARCHAR(100) NOT NULL, -- success_predictor, portfolio_optimizer, etc.
    training_data_points INTEGER NOT NULL,
    accuracy_score DECIMAL(5,4),
    hyperparameters JSONB,
    features_used TEXT[],
    training_duration INTEGER, -- in seconds
    model_version VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ab_tests_status ON ab_tests(status);
CREATE INDEX IF NOT EXISTS idx_agent_bundles_category ON agent_bundles(category);
CREATE INDEX IF NOT EXISTS idx_white_label_instances_industry ON white_label_instances(industry);
CREATE INDEX IF NOT EXISTS idx_pivot_attempts_status ON pivot_attempts(status);
CREATE INDEX IF NOT EXISTS idx_ml_training_logs_model_type ON ml_training_logs(model_type);

-- Enable RLS (Row Level Security)
ALTER TABLE ab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE white_label_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE pivot_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_training_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Public read access" ON ab_tests FOR SELECT USING (true);
CREATE POLICY "Public read access" ON agent_bundles FOR SELECT USING (true);
CREATE POLICY "Public read access" ON white_label_instances FOR SELECT USING (true);
CREATE POLICY "Public read access" ON pivot_attempts FOR SELECT USING (true);
CREATE POLICY "Public read access" ON ml_training_logs FOR SELECT USING (true);

-- Add foreign key constraints
ALTER TABLE white_label_instances ADD CONSTRAINT fk_white_label_original_agent 
    FOREIGN KEY (original_agent_id) REFERENCES agents(id);

ALTER TABLE pivot_attempts ADD CONSTRAINT fk_pivot_attempts_agent 
    FOREIGN KEY (agent_id) REFERENCES agents(id);
