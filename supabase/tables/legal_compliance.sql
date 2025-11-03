CREATE TABLE legal_compliance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER NOT NULL,
    contract_type VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    document_hash VARCHAR(255),
    review_notes TEXT,
    approved_by UUID,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);