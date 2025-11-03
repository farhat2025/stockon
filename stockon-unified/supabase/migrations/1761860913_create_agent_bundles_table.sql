-- Migration: create_agent_bundles_table
-- Created at: 1761860913

CREATE TABLE IF NOT EXISTS agent_bundles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    agent_ids JSONB NOT NULL,
    pricing_model JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);;