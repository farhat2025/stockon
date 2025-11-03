-- Migration: 001_create_extensions_and_base_schema
-- PostgreSQL Extensions and Base Schema Setup
-- Created for Multi-Agent Database System

-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Enable realtime extension for Supabase
CREATE EXTENSION IF NOT EXISTS "supabase_realtime";

-- Create enum types for better data integrity
CREATE TYPE deployment_status_enum AS ENUM ('PENDING', 'DEPLOYING', 'SUCCESS', 'FAILED');
CREATE TYPE order_type_enum AS ENUM ('BUY', 'SELL');
CREATE TYPE order_status_enum AS ENUM ('active', 'completed', 'cancelled', 'partial');
CREATE TYPE verification_status_enum AS ENUM ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'EXPIRED');
CREATE TYPE insight_type_enum AS ENUM ('PERFORMANCE', 'TREND', 'ANOMALY', 'PREDICTION', 'RECOMMENDATION');
CREATE TYPE case_status_enum AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'ESCALATED', 'CLOSED');
CREATE TYPE metric_period_enum AS ENUM ('REAL_TIME', 'HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY');
CREATE TYPE platform_enum AS ENUM ('TELEGRAM', 'DISCORD', 'TWITTER', 'REDDIT', 'FORUM');
CREATE TYPE content_status_enum AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE onboarding_status_enum AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'PAUSED');
CREATE TYPE feed_type_enum AS ENUM ('PRICE', 'WEATHER', 'NEWS', 'ECONOMIC', 'CUSTOM');
CREATE TYPE campaign_platform_enum AS ENUM ('FACEBOOK', 'GOOGLE', 'TWITTER', 'LINKEDIN', 'TIKTOK', 'INSTAGRAM', 'YOUTUBE');
CREATE TYPE campaign_type_enum AS ENUM ('AWARENESS', 'LEADS', 'SALES', 'RETENTION', 'VIRAL');
CREATE TYPE campaign_status_enum AS ENUM ('PLANNING', 'ACTIVE', 'PAUSED', 'COMPLETED', 'ARCHIVED');
CREATE TYPE asset_type_enum AS ENUM ('IMAGE', 'VIDEO', 'DOCUMENT', 'TEMPLATE', 'AD_CREATIVE');
CREATE TYPE event_type_enum AS ENUM ('LOGIN_ATTEMPT', 'SUSPICIOUS_ACTIVITY', 'BREACH_ATTEMPT', 'PERMISSION_CHANGE', 'DATA_ACCESS');
CREATE TYPE severity_enum AS ENUM ('INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE progress_status_enum AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CERTIFIED');
CREATE TYPE notification_type_enum AS ENUM ('info', 'success', 'warning', 'error', 'investment_alert', 'agent_update', 'market_change');
CREATE TYPE priority_enum AS ENUM ('low', 'normal', 'high', 'urgent');
CREATE TYPE risk_tolerance_enum AS ENUM ('conservative', 'moderate', 'aggressive', 'very_aggressive');
CREATE TYPE investment_horizon_enum AS ENUM ('short_term', 'medium_term', 'long_term');
CREATE TYPE portfolio_size_enum AS ENUM ('small', 'medium', 'large', 'institutional');
CREATE TYPE diversification_enum AS ENUM ('conservative', 'balanced', 'aggressive');
CREATE TYPE geographic_enum AS ENUM ('domestic', 'global', 'emerging_markets');
CREATE TYPE recommendation_type_enum AS ENUM ('asset_allocation', 'portfolio_rebalance', 'new_investment', 'risk_adjustment', 'opportunity');
CREATE TYPE verification_type_enum AS ENUM ('IDENTITY', 'ADDRESS', 'FINANCIAL');
CREATE TYPE risk_level_enum AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE case_type_enum AS ENUM ('COMPLIANCE_CHECK', 'REGULATORY_REVIEW', 'AUDIT', 'INVESTIGATION');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;