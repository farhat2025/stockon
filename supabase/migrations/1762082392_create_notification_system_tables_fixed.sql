-- Migration: create_notification_system_tables_fixed
-- Created at: 1762082392

-- Create Notification System Tables for Agent #5
-- Table for user notification preferences
CREATE TABLE IF NOT EXISTS user_notification_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_address VARCHAR(255) UNIQUE NOT NULL,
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
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for notification queue
CREATE TABLE IF NOT EXISTS notification_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    notification_id VARCHAR(255) UNIQUE NOT NULL,
    user_address VARCHAR(255) NOT NULL,
    notification_type VARCHAR(100) NOT NULL, -- 'investment', 'governance', 'system', 'agent', 'price'
    priority VARCHAR(20) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
    title VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional structured data
    scheduled_for TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    sent_at TIMESTAMP WITH TIME ZONE,
    delivery_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'sent', 'failed', 'delivered'
    delivery_method VARCHAR(50) DEFAULT 'in_app', -- 'email', 'push', 'in_app', 'webhook'
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for notification delivery logs
CREATE TABLE IF NOT EXISTS notification_delivery_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    notification_id VARCHAR(255) NOT NULL,
    user_address VARCHAR(255) NOT NULL,
    delivery_method VARCHAR(50) NOT NULL,
    delivery_status VARCHAR(50) NOT NULL, -- 'attempted', 'delivered', 'failed', 'bounced'
    response_code INTEGER,
    error_message TEXT,
    delivery_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB -- Additional delivery metadata
);

-- Table for notification templates
CREATE TABLE IF NOT EXISTS notification_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id VARCHAR(255) UNIQUE NOT NULL,
    template_name VARCHAR(255) NOT NULL,
    notification_type VARCHAR(100) NOT NULL,
    title_template TEXT NOT NULL,
    message_template TEXT NOT NULL,
    variables JSONB, -- Available template variables
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for notification analytics
CREATE TABLE IF NOT EXISTS notification_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_address VARCHAR(255) NOT NULL,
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
CREATE INDEX idx_user_preferences_address ON user_notification_preferences(user_address);
CREATE INDEX idx_notification_queue_user ON notification_queue(user_address);
CREATE INDEX idx_notification_queue_scheduled ON notification_queue(scheduled_for);
CREATE INDEX idx_notification_queue_status ON notification_queue(delivery_status);
CREATE INDEX idx_delivery_logs_notification ON notification_delivery_logs(notification_id);
CREATE INDEX idx_delivery_logs_user ON notification_delivery_logs(user_address);
CREATE INDEX idx_analytics_user ON notification_analytics(user_address);
CREATE INDEX idx_analytics_type ON notification_analytics(notification_type);

-- Enable RLS
ALTER TABLE user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for public access (will be refined based on authentication)
CREATE POLICY "Enable read access for all users" ON user_notification_preferences FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON notification_queue FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON notification_delivery_logs FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON notification_templates FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON notification_analytics FOR SELECT USING (true);;