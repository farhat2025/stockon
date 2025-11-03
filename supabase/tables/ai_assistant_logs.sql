CREATE TABLE ai_assistant_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 20,
    user_id UUID,
    session_id VARCHAR(255),
    query_text TEXT NOT NULL,
    response_data JSONB,
    intent_classification VARCHAR(100),
    confidence_score DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT NOW()
);