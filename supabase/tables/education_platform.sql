CREATE TABLE education_platform (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 19,
    course_name VARCHAR(255) NOT NULL,
    course_type VARCHAR(100),
    tutorial_content TEXT,
    certification_data JSONB,
    progress_tracking JSONB,
    completion_rate DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);