CREATE TABLE security_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 18,
    alert_type VARCHAR(100) NOT NULL,
    severity_level VARCHAR(50) DEFAULT 'LOW',
    incident_data JSONB,
    audit_results JSONB,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);