-- Migration: seed_investment_demo_data
-- Created at: 1762069064

-- Seed Demo Data for Investment System

-- Sample Investment Agents
INSERT INTO investment_agents (id, agent_name, agent_type, token_price_usdt, total_tokens_issued, tokens_available, min_investment_usdt, max_investment_usdt, is_active) VALUES
(107, 'CryptoAI Trading Bot', 'TRADING', 10.00, 100000, 10000, 500, 50000, true),
(108, 'DeFi Yield Optimizer', 'DEFI', 15.50, 80000, 8000, 1000, 75000, true),
(109, 'NFT Marketplace Analytics', 'NFT', 25.00, 50000, 5000, 2500, 100000, true),
(110, 'Blockchain Security Scanner', 'SECURITY', 12.00, 120000, 12000, 750, 30000, true),
(111, 'Smart Contract Auditor', 'AUDIT', 20.00, 60000, 6000, 2000, 60000, true),
(112, 'Cross-Chain Bridge Monitor', 'INFRASTRUCTURE', 18.00, 70000, 7000, 1500, 45000, true)
ON CONFLICT (id) DO NOTHING;

-- Sample Investment Users
INSERT INTO investment_users (id, email, full_name, user_type) VALUES
('11111111-1111-1111-1111-111111111111', 'investor1@example.com', 'Alice Investor', 'INVESTOR'),
('22222222-2222-2222-2222-222222222222', 'investor2@example.com', 'Bob Investor', 'INVESTOR'),
('33333333-3333-3333-3333-333333333333', 'founder1@example.com', 'Carol Founder', 'FOUNDER'),
('44444444-4444-4444-4444-444444444444', 'developer1@example.com', 'David Developer', 'AGENT'),
('55555555-5555-5555-5555-555555555555', 'investor3@example.com', 'Eve Investor', 'INVESTOR')
ON CONFLICT (id) DO NOTHING;

-- Sample Wallets with Balances
INSERT INTO investment_wallets (user_id, wallet_address, balance_usdt, balance_platform_token, is_verified) VALUES
('11111111-1111-1111-1111-111111111111', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1', 50000.00, 1000.00, true),
('22222222-2222-2222-2222-222222222222', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb2', 25000.00, 500.00, true),
('33333333-3333-3333-3333-333333333333', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb3', 10000.00, 250.00, true),
('44444444-4444-4444-4444-444444444444', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb4', 15000.00, 300.00, true),
('55555555-5555-5555-5555-555555555555', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5', 75000.00, 1500.00, true)
ON CONFLICT (wallet_address) DO NOTHING;;