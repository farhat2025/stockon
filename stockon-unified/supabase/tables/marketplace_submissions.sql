CREATE TABLE marketplace_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submitter_id UUID,
    agent_idea_id UUID,
    revenue_share_pct DECIMAL(5,2) DEFAULT 20.00,
    status VARCHAR(50),
    submitted_at TIMESTAMP DEFAULT NOW()
);