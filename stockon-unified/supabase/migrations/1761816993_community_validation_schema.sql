-- Migration: community_validation_schema
-- Created at: 1761816993

-- Community Validation Layer Schema
-- Tables for crowd voting, expert reviews, bounties, and reputation

-- Community Votes Table
CREATE TABLE IF NOT EXISTS community_votes (
    vote_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    vote_type VARCHAR(10) NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, idea_id)
);

-- Expert Reviews Table
CREATE TABLE IF NOT EXISTS expert_reviews (
    review_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expert_id UUID NOT NULL,
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    review_score INTEGER NOT NULL CHECK (review_score >= 1 AND review_score <= 10),
    review_text TEXT NOT NULL,
    category VARCHAR(100),
    expertise_match_score DECIMAL(5,2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(expert_id, idea_id)
);

-- Validation Bounties Table
CREATE TABLE IF NOT EXISTS validation_bounties (
    bounty_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    bounty_amount DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    claimed_by UUID,
    status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'claimed', 'distributed', 'expired')),
    requirements JSONB DEFAULT '{}',
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    distributed_at TIMESTAMP WITH TIME ZONE
);

-- Validator Reputation Table
CREATE TABLE IF NOT EXISTS validator_reputation (
    validator_id UUID PRIMARY KEY,
    reputation_score DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    total_validations INTEGER NOT NULL DEFAULT 0,
    accuracy_rate DECIMAL(5,2) DEFAULT 0.0,
    upvotes_given INTEGER DEFAULT 0,
    downvotes_given INTEGER DEFAULT 0,
    reviews_submitted INTEGER DEFAULT 0,
    bounties_earned DECIMAL(10,2) DEFAULT 0.0,
    expertise_areas JSONB DEFAULT '[]',
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Validation Comments Table
CREATE TABLE IF NOT EXISTS validation_comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES agent_ideas(idea_id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    parent_comment_id UUID REFERENCES validation_comments(comment_id) ON DELETE CASCADE,
    comment_text TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    is_expert_comment BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_community_votes_idea_id ON community_votes(idea_id);
CREATE INDEX IF NOT EXISTS idx_community_votes_user_id ON community_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_community_votes_created_at ON community_votes(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_expert_reviews_idea_id ON expert_reviews(idea_id);
CREATE INDEX IF NOT EXISTS idx_expert_reviews_expert_id ON expert_reviews(expert_id);
CREATE INDEX IF NOT EXISTS idx_expert_reviews_category ON expert_reviews(category);
CREATE INDEX IF NOT EXISTS idx_expert_reviews_score ON expert_reviews(review_score DESC);

CREATE INDEX IF NOT EXISTS idx_validation_bounties_idea_id ON validation_bounties(idea_id);
CREATE INDEX IF NOT EXISTS idx_validation_bounties_status ON validation_bounties(status);
CREATE INDEX IF NOT EXISTS idx_validation_bounties_claimed_by ON validation_bounties(claimed_by);

CREATE INDEX IF NOT EXISTS idx_validator_reputation_score ON validator_reputation(reputation_score DESC);
CREATE INDEX IF NOT EXISTS idx_validator_reputation_accuracy ON validator_reputation(accuracy_rate DESC);

CREATE INDEX IF NOT EXISTS idx_validation_comments_idea_id ON validation_comments(idea_id);
CREATE INDEX IF NOT EXISTS idx_validation_comments_user_id ON validation_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_validation_comments_parent ON validation_comments(parent_comment_id);

-- Enable Row Level Security
ALTER TABLE community_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE expert_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE validation_bounties ENABLE ROW LEVEL SECURITY;
ALTER TABLE validator_reputation ENABLE ROW LEVEL SECURITY;
ALTER TABLE validation_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Public read, authenticated write)
CREATE POLICY "Anyone can view votes" ON community_votes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can vote" ON community_votes FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their votes" ON community_votes FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view reviews" ON expert_reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can review" ON expert_reviews FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Anyone can view bounties" ON validation_bounties FOR SELECT USING (true);
CREATE POLICY "Authenticated users can claim bounties" ON validation_bounties FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Anyone can view reputation" ON validator_reputation FOR SELECT USING (true);
CREATE POLICY "System can update reputation" ON validator_reputation FOR ALL USING (true);

CREATE POLICY "Anyone can view comments" ON validation_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can comment" ON validation_comments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their comments" ON validation_comments FOR UPDATE USING (auth.uid() = user_id);;