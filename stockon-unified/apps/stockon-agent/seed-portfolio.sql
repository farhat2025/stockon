-- Get the first agent idea ID for reference
DO $$
DECLARE
    idea1_id UUID;
    idea2_id UUID;
    agent1_id UUID;
    agent2_id UUID;
    agent3_id UUID;
BEGIN
    -- Get idea IDs
    SELECT id INTO idea1_id FROM agent_ideas WHERE name = 'AI Email Assistant' LIMIT 1;
    SELECT id INTO idea2_id FROM agent_ideas WHERE name = 'Social Media Scheduler' LIMIT 1;
    
    -- Insert portfolio agents
    INSERT INTO portfolio_agents (agent_idea_id, name, deployment_url, investment_amount, current_valuation, status, metrics, cohort, tier)
    VALUES 
        (idea1_id, 'EmailBot Pro', 'https://emailbot.example.com', 500, 12000, 'active', 
         '{"customers": 42, "mrr": 1218, "costs": 120, "profit": 1098, "growth_rate": 18.5}', 1, 'tier2')
    RETURNING id INTO agent1_id;
    
    INSERT INTO portfolio_agents (agent_idea_id, name, deployment_url, investment_amount, current_valuation, status, metrics, cohort, tier)
    VALUES
        (idea2_id, 'SocialAI', 'https://socialai.example.com', 300, 4500, 'active',
         '{"customers": 15, "mrr": 285, "costs": 50, "profit": 235, "growth_rate": 12.3}', 1, 'tier1')
    RETURNING id INTO agent2_id;
    
    INSERT INTO portfolio_agents (agent_idea_id, name, deployment_url, investment_amount, current_valuation, status, metrics, cohort, tier)
    VALUES
        (idea1_id, 'Quick Responder', 'https://quickresponder.example.com', 200, 0, 'killed',
         '{"customers": 2, "mrr": 58, "costs": 30, "profit": 28, "growth_rate": -5.2}', 1, 'tier3')
    RETURNING id INTO agent3_id;
    
    -- Insert revenue data for active agents
    INSERT INTO agent_revenue (portfolio_agent_id, date, customers, mrr, costs, profit, growth_rate)
    SELECT agent1_id, DATE(NOW() - interval '1 day' * n), 
           40 + FLOOR(RANDOM() * 5), 
           1100 + FLOOR(RANDOM() * 200),
           110 + FLOOR(RANDOM() * 20),
           990 + FLOOR(RANDOM() * 180),
           10 + RANDOM() * 15
    FROM generate_series(0, 29) AS n;
    
    INSERT INTO agent_revenue (portfolio_agent_id, date, customers, mrr, costs, profit, growth_rate)
    SELECT agent2_id, DATE(NOW() - interval '1 day' * n),
           12 + FLOOR(RANDOM() * 5),
           250 + FLOOR(RANDOM() * 50),
           45 + FLOOR(RANDOM() * 10),
           205 + FLOOR(RANDOM() * 40),
           8 + RANDOM() * 10
    FROM generate_series(0, 29) AS n;
    
    -- Insert portfolio actions
    INSERT INTO portfolio_actions (portfolio_agent_id, action_type, reason, budget_allocated, automated)
    VALUES
        (agent1_id, 'scale_tier2', 'Proven growth: 42 customers, $1218 MRR, 18.5% growth', 1000, true),
        (agent2_id, 'scale_tier1', 'Early traction: 15 customers, $285 MRR, 12.3% growth', 500, true),
        (agent3_id, 'kill', 'Week 8: Low traction (2 customers, $58 MRR) (85% confidence)', 0, true);
END $$;
