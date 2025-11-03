-- Migration: seed_marketplace_data
-- Created at: 1762070484

-- Seed User Preferences and Analytics

-- Sample user preferences for demo users
INSERT INTO user_preferences (user_id, preferred_categories, persona_type, search_history, budget_range_min, budget_range_max) VALUES
('11111111-1111-1111-1111-111111111111', ARRAY['BUSINESS', 'FINANCIAL'], 'FOUNDER', '["business model", "investment", "risk analysis"]'::jsonb, 10.00, 30.00),
('22222222-2222-2222-2222-222222222222', ARRAY['TECHNICAL', 'BUSINESS'], 'DEVELOPER', '["full stack", "API integration", "cloud architecture"]'::jsonb, 25.00, 50.00),
('33333333-3333-3333-3333-333333333333', ARRAY['FINANCIAL', 'BUSINESS'], 'INVESTOR', '["investment", "risk assessment", "smart contracts"]'::jsonb, 20.00, 40.00),
('44444444-4444-4444-4444-444444444444', ARRAY['BUSINESS', 'TECHNICAL'], 'EXPLORER', '["AI tools", "automation", "productivity"]'::jsonb, 10.00, 25.00),
('55555555-5555-5555-5555-555555555555', ARRAY['MARKETING', 'BUSINESS'], 'FOUNDER', '["marketing", "growth", "social media"]'::jsonb, 12.00, 20.00)
ON CONFLICT DO NOTHING;

-- Sample marketplace analytics (current date data)
INSERT INTO marketplace_analytics (agent_id, date, views, searches, recommendations_shown, recommendations_clicked, conversions, revenue_generated) VALUES
(1, CURRENT_DATE, 250, 180, 320, 96, 12, 186.00),
(4, CURRENT_DATE, 190, 140, 240, 72, 18, 450.00),
(5, CURRENT_DATE, 210, 160, 280, 84, 14, 308.00),
(7, CURRENT_DATE, 420, 350, 580, 174, 28, 980.00),
(9, CURRENT_DATE, 310, 270, 410, 123, 20, 840.00),
(12, CURRENT_DATE, 320, 280, 420, 126, 15, 577.50),
(14, CURRENT_DATE, 680, 520, 890, 267, 35, 1015.00),
(10, CURRENT_DATE, 180, 150, 240, 72, 9, 146.25),
(11, CURRENT_DATE, 220, 190, 300, 90, 11, 162.25),
(13, CURRENT_DATE, 160, 130, 210, 63, 8, 156.00),
-- Previous week data for trending
(1, CURRENT_DATE - INTERVAL '1 day', 230, 170, 290, 87, 10, 155.00),
(7, CURRENT_DATE - INTERVAL '1 day', 400, 330, 550, 165, 25, 875.00),
(14, CURRENT_DATE - INTERVAL '1 day', 650, 500, 850, 255, 32, 928.00),
(4, CURRENT_DATE - INTERVAL '1 day', 175, 130, 220, 66, 16, 400.00),
(12, CURRENT_DATE - INTERVAL '1 day', 300, 260, 390, 117, 13, 500.50)
ON CONFLICT (agent_id, date) DO NOTHING;

-- Sample agent reviews
INSERT INTO agent_reviews (agent_id, user_id, rating, title, review_text, use_case, helpful_votes, is_verified) VALUES
(1, '11111111-1111-1111-1111-111111111111', 5, 'Excellent validation tool', 'Helped me validate my startup idea with comprehensive insights. The multi-criteria scoring was very detailed.', 'Startup idea validation', 15, true),
(4, '33333333-3333-3333-3333-333333333333', 5, 'Best investment automation', 'Smart contracts work flawlessly. Revenue distribution is automated and transparent.', 'Investment management', 22, true),
(7, '22222222-2222-2222-2222-222222222222', 5, 'Incredible development speed', 'Built my entire web app in record time. The code quality is production-ready.', 'Web application development', 18, true),
(14, '44444444-4444-4444-4444-444444444444', 5, 'Perfect agent discovery', 'Found exactly the agents I needed for my project. Recommendations were spot-on.', 'Agent discovery', 25, true),
(12, '33333333-3333-3333-3333-333333333333', 4, 'Great data insights', 'Powerful analytics engine. Helped me make data-driven investment decisions.', 'Investment analytics', 12, true),
(9, '22222222-2222-2222-2222-222222222222', 5, 'Scalability made easy', 'Cloud infrastructure setup was seamless. My app scales effortlessly now.', 'Cloud deployment', 16, true),
(5, '11111111-1111-1111-1111-111111111111', 4, 'Comprehensive risk analysis', 'Detailed risk assessment helped me understand potential pitfalls in my business model.', 'Risk assessment', 10, true),
(10, '55555555-5555-5555-5555-555555555555', 4, 'Solid marketing strategy', 'Content strategy recommendations were actionable and effective.', 'Content marketing', 8, true)
ON CONFLICT DO NOTHING;;