CREATE TABLE creators (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    total_earnings DECIMAL(10,2) DEFAULT 0,
    agent_count INTEGER DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 0,
    joined_at TIMESTAMP DEFAULT NOW(),
    stripe_account_id VARCHAR(255),
    payout_method VARCHAR(50) DEFAULT 'stripe'
);