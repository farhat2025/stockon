-- Migration: rename_marketplace_preferences_table
-- Created at: 1762070502

-- Rename user_preferences to marketplace_user_preferences to avoid conflict
ALTER TABLE IF EXISTS user_preferences RENAME TO marketplace_user_preferences_old;

-- Create new marketplace_user_preferences table
CREATE TABLE IF NOT EXISTS marketplace_user_preferences (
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

-- Create index
CREATE INDEX IF NOT EXISTS idx_marketplace_user_preferences_user ON marketplace_user_preferences(user_id);

-- Drop the old table if it exists and was renamed
DROP TABLE IF EXISTS marketplace_user_preferences_old;;