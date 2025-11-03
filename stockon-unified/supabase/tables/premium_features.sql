CREATE TABLE premium_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_key VARCHAR(100) NOT NULL UNIQUE,
    feature_name VARCHAR(200) NOT NULL,
    feature_description TEXT,
    feature_category VARCHAR(50),
    minimum_tier_required VARCHAR(50) NOT NULL,
    requires_addon BOOLEAN DEFAULT false,
    addon_price_monthly DECIMAL(10,
    2),
    has_usage_limit BOOLEAN DEFAULT false,
    usage_limit_type VARCHAR(50),
    is_enabled BOOLEAN DEFAULT true,
    is_beta BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);