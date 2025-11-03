CREATE TABLE project_onboarding (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 10,
    project_name VARCHAR(255) NOT NULL,
    application_status VARCHAR(50) DEFAULT 'PENDING',
    due_diligence_data JSONB,
    approval_score INTEGER DEFAULT 0,
    onboarding_stage VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);