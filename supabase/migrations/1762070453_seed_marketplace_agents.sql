-- Migration: seed_marketplace_agents
-- Created at: 1762070453

-- Seed Marketplace Agents (14 core agents representing the ecosystem)

INSERT INTO marketplace_agents (
    id, agent_name, agent_type, category, description, capabilities, use_cases, 
    target_personas, pricing_model, token_price, rating, usage_count, is_featured
) VALUES
-- Business & Strategy Agents
(1, 'AI Project Validator', 'VALIDATION', 'BUSINESS', 'Comprehensive AI-powered project validation with multi-criteria scoring', 
 ARRAY['Project Validation', 'Market Analysis', 'Success Prediction'], 
 ARRAY['Startup Validation', 'Idea Assessment', 'Business Planning'], 
 ARRAY['FOUNDER'], 'TOKEN_BASED', 15.50, 4.8, 1250, true),

(2, 'Business Model Architect', 'STRATEGY', 'BUSINESS', 'AI-powered business model design and validation engine', 
 ARRAY['Business Model Canvas', 'Market Analysis', 'Revenue Strategy'], 
 ARRAY['Startup Validation', 'Business Planning', 'Market Entry'], 
 ARRAY['FOUNDER'], 'TOKEN_BASED', 18.25, 4.7, 980, false),

(3, 'Growth Strategy Optimizer', 'MARKETING', 'BUSINESS', 'Data-driven growth strategies and performance optimization', 
 ARRAY['Growth Hacking', 'Performance Analytics', 'Customer Acquisition'], 
 ARRAY['Scaling Startups', 'Marketing Automation', 'Growth Planning'], 
 ARRAY['FOUNDER'], 'TOKEN_BASED', 12.75, 4.6, 2100, false),

-- Financial Agents
(4, 'Smart Contract Custodian', 'FINANCE', 'FINANCIAL', 'Automated smart contract deployment and revenue distribution system', 
 ARRAY['Smart Contracts', 'Payment Processing', 'Revenue Distribution'], 
 ARRAY['Investment Management', 'Escrow Services', 'Financial Automation'], 
 ARRAY['INVESTOR', 'FOUNDER'], 'TOKEN_BASED', 25.00, 4.9, 890, true),

(5, 'Risk Assessment Analyst', 'FINANCE', 'FINANCIAL', 'Comprehensive risk analysis and mitigation strategies', 
 ARRAY['Risk Modeling', 'Financial Analysis', 'Mitigation Planning'], 
 ARRAY['Investment Analysis', 'Risk Management', 'Due Diligence'], 
 ARRAY['INVESTOR', 'FOUNDER'], 'TOKEN_BASED', 22.00, 4.8, 950, true),

(6, 'Risk Score Calculator', 'FINANCE', 'FINANCIAL', 'Automated risk assessment with keyword-based scoring algorithms', 
 ARRAY['Risk Scoring', 'Pattern Recognition', 'Risk Modeling'], 
 ARRAY['Risk Assessment', 'Investment Analysis', 'Risk Management'], 
 ARRAY['INVESTOR', 'FOUNDER'], 'TOKEN_BASED', 21.75, 4.7, 890, false),

-- Technical Development Agents
(7, 'Full Stack Developer', 'DEVELOPMENT', 'TECHNICAL', 'End-to-end web application development with modern frameworks', 
 ARRAY['Frontend Development', 'Backend Development', 'Database Design'], 
 ARRAY['Web Applications', 'API Development', 'Full Stack Projects'], 
 ARRAY['DEVELOPER', 'FOUNDER'], 'TOKEN_BASED', 35.00, 4.7, 3200, true),

(8, 'API Integration Specialist', 'DEVELOPMENT', 'TECHNICAL', 'Seamless integration of third-party APIs and services', 
 ARRAY['API Design', 'Service Integration', 'Data Processing'], 
 ARRAY['API Development', 'Service Integration', 'Data Architecture'], 
 ARRAY['DEVELOPER'], 'TOKEN_BASED', 28.50, 4.6, 1800, false),

(9, 'Cloud Infrastructure Manager', 'INFRASTRUCTURE', 'TECHNICAL', 'Scalable cloud architecture and DevOps management', 
 ARRAY['Cloud Architecture', 'DevOps', 'Infrastructure Automation'], 
 ARRAY['Cloud Deployment', 'Scalability Planning', 'DevOps Automation'], 
 ARRAY['DEVELOPER', 'FOUNDER'], 'TOKEN_BASED', 42.00, 4.9, 1100, true),

-- Marketing & Content Agents
(10, 'Content Marketing Strategist', 'MARKETING', 'MARKETING', 'AI-powered content strategy and campaign management', 
 ARRAY['Content Strategy', 'Campaign Management', 'SEO Optimization'], 
 ARRAY['Content Marketing', 'SEO Strategy', 'Brand Building'], 
 ARRAY['FOUNDER'], 'TOKEN_BASED', 16.25, 4.5, 1600, false),

(11, 'Social Media Growth Hacker', 'MARKETING', 'MARKETING', 'Automated social media growth and engagement strategies', 
 ARRAY['Social Strategy', 'Engagement Optimization', 'Viral Content Creation'], 
 ARRAY['Social Media Growth', 'Brand Awareness', 'Community Building'], 
 ARRAY['FOUNDER'], 'TOKEN_BASED', 14.75, 4.6, 2200, false),

-- Data & Analytics Agents
(12, 'Data Science Analyst', 'DATA', 'TECHNICAL', 'Advanced data analysis and machine learning insights', 
 ARRAY['Data Analysis', 'Machine Learning', 'Predictive Analytics'], 
 ARRAY['Data Science', 'Predictive Modeling', 'Business Intelligence'], 
 ARRAY['FOUNDER', 'INVESTOR'], 'TOKEN_BASED', 38.50, 4.8, 780, true),

(13, 'Performance Metrics Tracker', 'ANALYTICS', 'TECHNICAL', 'Real-time performance monitoring and KPI tracking', 
 ARRAY['Performance Monitoring', 'KPI Tracking', 'Reporting Automation'], 
 ARRAY['Performance Analytics', 'KPI Management', 'Business Intelligence'], 
 ARRAY['FOUNDER', 'DEVELOPER'], 'TOKEN_BASED', 19.50, 4.4, 1450, false),

-- Discovery & Recommendation
(14, 'Marketplace Manager', 'DISCOVERY', 'BUSINESS', 'AI-powered agent discovery and personalized recommendation engine', 
 ARRAY['Agent Discovery', 'Personalization', 'Recommendation Engine'], 
 ARRAY['Agent Marketplace', 'Personalized Discovery', 'Matching'], 
 ARRAY['FOUNDER', 'DEVELOPER', 'INVESTOR', 'EXPLORER'], 'TOKEN_BASED', 29.00, 4.9, 3400, true)
ON CONFLICT (id) DO NOTHING;;