-- Migration: create_marketplace_tables
-- Created at: 1762070416

-- Agent #14: Marketplace Manager - Complete Marketplace Schema

-- Table 1: Agent Marketplace Catalog
CREATE TABLE IF NOT EXISTS marketplace_agents (
    id SERIAL PRIMARY KEY,
    agent_name VARCHAR(255) NOT NULL,
    agent_type VARCHAR(100),
    category VARCHAR(50),
    description TEXT,
    capabilities TEXT[],
    use_cases TEXT[],
    target_personas VARCHAR(50)[] DEFAULT '{}',
    pricing_model VARCHAR(50) DEFAULT 'TOKEN_BASED',
    token_price DECIMAL(10, 2),
    rating DECIMAL(3, 2) DEFAULT 4.5,
    review_count INTEGER DEFAULT 0,
    usage_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 2: User Preferences and History
CREATE TABLE IF NOT EXISTS user_preferences (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    preferred_categories VARCHAR(50)[] DEFAULT '{}',
    excluded_categories VARCHAR(50)[] DEFAULT '{}',
    budget_range_min DECIMAL(10, 2),
    budget_range_max DECIMAL(10, 2),
    persona_type VARCHAR(50),
    search_history JSONB DEFAULT '[]',
    interaction_history JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 3: Agent Recommendations
CREATE TABLE IF NOT EXISTS agent_recommendations (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    agent_id INTEGER REFERENCES marketplace_agents(id),
    recommendation_score DECIMAL(5, 4),
    reason TEXT,
    context VARCHAR(50),
    viewed BOOLEAN DEFAULT FALSE,
    clicked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 days')
);

-- Table 4: Agent Reviews and Ratings
CREATE TABLE IF NOT EXISTS agent_reviews (
    id SERIAL PRIMARY KEY,
    agent_id INTEGER REFERENCES marketplace_agents(id),
    user_id UUID NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    review_text TEXT,
    use_case TEXT,
    helpful_votes INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 5: Marketplace Analytics
CREATE TABLE IF NOT EXISTS marketplace_analytics (
    id SERIAL PRIMARY KEY,
    agent_id INTEGER REFERENCES marketplace_agents(id),
    date DATE,
    views INTEGER DEFAULT 0,
    searches INTEGER DEFAULT 0,
    recommendations_shown INTEGER DEFAULT 0,
    recommendations_clicked INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    revenue_generated DECIMAL(20, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(agent_id, date)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_marketplace_agents_category ON marketplace_agents(category);
CREATE INDEX IF NOT EXISTS idx_marketplace_agents_rating ON marketplace_agents(rating DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_agents_active ON marketplace_agents(is_active);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_recommendations_user ON agent_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_recommendations_agent ON agent_recommendations(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_reviews_agent ON agent_reviews(agent_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_analytics_date ON marketplace_analytics(date DESC);;