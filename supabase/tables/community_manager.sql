CREATE TABLE community_manager (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 11,
    announcement_type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    feedback_data JSONB,
    moderation_actions JSONB,
    reputation_score INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);