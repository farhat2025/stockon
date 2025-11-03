CREATE TABLE marketplace_votes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES marketplace_submissions(id) ON DELETE CASCADE,
    voter_email VARCHAR(255) NOT NULL,
    vote_type VARCHAR(20) CHECK (vote_type IN ('upvote',
    'downvote',
    'feature_request')) NOT NULL,
    comment TEXT,
    confidence_score INTEGER CHECK (confidence_score BETWEEN 1 AND 10),
    voted_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(submission_id,
    voter_email)
);