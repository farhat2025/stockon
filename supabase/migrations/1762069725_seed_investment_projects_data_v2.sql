-- Migration: seed_investment_projects_data_v2
-- Created at: 1762069725

-- Seed Demo Projects for Investment System

INSERT INTO investment_projects (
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
    'AI Trading Platform',
    'Automated cryptocurrency trading platform using machine learning algorithms',
    '33333333-3333-3333-3333-333333333333', -- founder1
    107, -- CryptoAI Trading Bot
    100000.00,
    25000.00,
    10000,
    2500,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '90 days'
),
(
    'DeFi Yield Optimizer',
    'Smart contract system that automatically optimizes yield farming across multiple protocols',
    '33333333-3333-3333-3333-333333333333', -- founder1
    108, -- DeFi Yield Optimizer
    75000.00,
    15000.00,
    5000,
    968,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '60 days'
),
(
    'NFT Marketplace Analytics',
    'Real-time analytics and valuation tools for NFT collectors and traders',
    '33333333-3333-3333-3333-333333333333', -- founder1
    109, -- NFT Marketplace Analytics
    50000.00,
    12000.00,
    2000,
    480,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '45 days'
),
(
    'Blockchain Gaming Platform',
    'Play-to-earn gaming ecosystem with integrated NFT rewards',
    '33333333-3333-3333-3333-333333333333', -- founder1
    110, -- Blockchain Security Scanner
    150000.00,
    30000.00,
    15000,
    1500,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '120 days'
),
(
    'Smart Contract Security Auditor',
    'AI-powered smart contract vulnerability detection and auditing service',
    '33333333-3333-3333-3333-333333333333', -- founder1
    111, -- Smart Contract Auditor
    80000.00,
    20000.00,
    8000,
    1000,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '75 days'
),
(
    'Cross-Chain Bridge Protocol',
    'Secure asset transfer protocol between different blockchain networks',
    '33333333-3333-3333-3333-333333333333', -- founder1
    112, -- Cross-Chain Bridge Monitor
    200000.00,
    40000.00,
    20000,
    2666,
    'ACTIVE',
    CURRENT_TIMESTAMP + INTERVAL '150 days'
);;