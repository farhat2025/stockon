-- Migration: seed_investment_projects_data
-- Created at: 1762069700

-- Seed Demo Projects for Investment System

INSERT INTO investment_projects (
    id, 
    project_name, 
    project_description, 
    founder_user_id, 
    agent_id, 
    funding_goal_usdt, 
    current_funding_usdt, 
    token_allocation, 
    tokens_sold,
    project_status,
    funding_deadline
) VALUES
(
    1,
    'AI Trading Platform',
    'Automated cryptocurrency trading platform using machine learning algorithms',
    (SELECT id FROM investment_users WHERE email = 'alice.founder@email.com'),
    1, -- CryptoAI Trader
    100000.00,
    25000.00,
    10000,
    2500,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '90 days'
),
(
    2,
    'DeFi Yield Optimizer',
    'Smart contract system that automatically optimizes yield farming across multiple protocols',
    (SELECT id FROM investment_users WHERE email = 'bob.investor@email.com'),
    2, -- DeFi Optimizer
    75000.00,
    15000.00,
    5000,
    968,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '60 days'
),
(
    3,
    'NFT Marketplace Analytics',
    'Real-time analytics and valuation tools for NFT collectors and traders',
    (SELECT id FROM investment_users WHERE email = 'alice.founder@email.com'),
    3, -- NFT Analytics
    50000.00,
    12000.00,
    2000,
    480,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '45 days'
),
(
    4,
    'Blockchain Gaming Platform',
    'Play-to-earn gaming ecosystem with integrated NFT rewards',
    (SELECT id FROM investment_users WHERE email = 'charlie.founder@email.com'),
    4, -- GameFi Agent
    150000.00,
    30000.00,
    15000,
    1500,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '120 days'
),
(
    5,
    'Smart Contract Security Auditor',
    'AI-powered smart contract vulnerability detection and auditing service',
    (SELECT id FROM investment_users WHERE email = 'alice.founder@email.com'),
    5, -- Security Auditor
    80000.00,
    20000.00,
    8000,
    1000,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '75 days'
),
(
    6,
    'Cross-Chain Bridge Protocol',
    'Secure asset transfer protocol between different blockchain networks',
    (SELECT id FROM investment_users WHERE email = 'charlie.founder@email.com'),
    6, -- Bridge Protocol
    200000.00,
    40000.00,
    20000,
    2666,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '150 days'
)
ON CONFLICT (id) DO NOTHING;;