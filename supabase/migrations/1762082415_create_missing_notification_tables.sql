-- Migration: create_missing_notification_tables
-- Created at: 1762082415

-- Create missing notification system tables for Agent #5
-- User notification preferences (using existing user_id reference)
CREATE TABLE IF NOT EXISTS user_notification_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    -- Notification types
    investment_alerts_enabled BOOLEAN DEFAULT true,
    governance_notifications_enabled BOOLEAN DEFAULT true,
    system_updates_enabled BOOLEAN DEFAULT true,
    price_alerts_enabled BOOLEAN DEFAULT true,
    agent_updates_enabled BOOLEAN DEFAULT true,
    -- Delivery preferences
    email_notifications BOOLEAN DEFAULT false,
    push_notifications BOOLEAN DEFAULT true,
    in_app_notifications BOOLEAN DEFAULT true,
    webhook_notifications BOOLEAN DEFAULT false,
    -- Timing preferences
    quiet_hours_start TIME DEFAULT '22:00:00',
    quiet_hours_end TIME DEFAULT '08:00:00',
    max_daily_notifications INTEGER DEFAULT 50,
    -- Risk-based preferences
    high_risk_alerts_enabled BOOLEAN DEFAULT true,
    low_risk_notifications_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Notification delivery logs (for tracking delivery status)
CREATE TABLE IF NOT EXISTS notification_delivery_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    notification_id VARCHAR(255) NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    delivery_method VARCHAR(50) NOT NULL,
    delivery_status VARCHAR(50) NOT NULL,
    response_code INTEGER,
    error_message TEXT,
    delivery_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB
);

-- Notification templates
CREATE TABLE IF NOT EXISTS notification_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id VARCHAR(255) UNIQUE NOT NULL,
    template_name VARCHAR(255) NOT NULL,
    notification_type VARCHAR(100) NOT NULL,
    title_template TEXT NOT NULL,
    message_template TEXT NOT NULL,
    variables JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notification analytics
CREATE TABLE IF NOT EXISTS notification_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    notification_type VARCHAR(100) NOT NULL,
    delivery_method VARCHAR(50) NOT NULL,
    opened BOOLEAN DEFAULT false,
    clicked BOOLEAN DEFAULT false,
    acted_upon BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    opened_at TIMESTAMP WITH TIME ZONE,
    acted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for performance
CREATE INDEX idx_user_preferences_user_id ON user_notification_preferences(user_id);
CREATE INDEX idx_delivery_logs_notification ON notification_delivery_logs(notification_id);
CREATE INDEX idx_delivery_logs_user ON notification_delivery_logs(user_id);
CREATE INDEX idx_analytics_user ON notification_analytics(user_id);
CREATE INDEX idx_analytics_type ON notification_analytics(notification_type);

-- Enable RLS
ALTER TABLE user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for public access
CREATE POLICY "Enable read access for all users" ON user_notification_preferences FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON notification_delivery_logs FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON notification_templates FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON notification_analytics FOR SELECT USING (true);;