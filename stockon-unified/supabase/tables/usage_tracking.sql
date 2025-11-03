CREATE TABLE usage_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_id UUID,
    feature_key VARCHAR(100) NOT NULL,
    usage_type VARCHAR(50) NOT NULL,
    usage_count INTEGER DEFAULT 1,
    resource_id UUID,
    resource_type VARCHAR(50),
    ai_model_used VARCHAR(50),
    tokens_consumed INTEGER,
    metadata JSONB DEFAULT '{}',
    was_within_limit BOOLEAN DEFAULT true,
    exceeded_limit BOOLEAN DEFAULT false,
    tracked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);