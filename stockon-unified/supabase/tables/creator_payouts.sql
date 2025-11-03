CREATE TABLE creator_payouts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    creator_id UUID REFERENCES creators(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    revenue_share_percentage DECIMAL(5,2) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('pending',
    'processing',
    'completed',
    'failed')) DEFAULT 'pending',
    stripe_payment_intent VARCHAR(255),
    processed_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);