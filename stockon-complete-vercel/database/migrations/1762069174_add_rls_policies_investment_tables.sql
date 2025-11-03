-- Migration: add_rls_policies_investment_tables
-- Created at: 1762069174

-- Enable RLS on all investment tables

-- investment_users
ALTER TABLE investment_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read investment users" ON investment_users
  FOR SELECT USING (true);
CREATE POLICY "Allow edge function writes to investment users" ON investment_users
  FOR ALL USING (auth.role() IN ('anon', 'service_role'));

-- investment_wallets
ALTER TABLE investment_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own wallets" ON investment_wallets
  FOR SELECT USING (auth.uid() = user_id OR auth.role() = 'service_role');
CREATE POLICY "Allow edge function writes to wallets" ON investment_wallets
  FOR ALL USING (auth.role() IN ('anon', 'service_role'));

-- investment_agents
ALTER TABLE investment_agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read investment agents" ON investment_agents
  FOR SELECT USING (true);
CREATE POLICY "Allow edge function writes to investment agents" ON investment_agents
  FOR ALL USING (auth.role() IN ('anon', 'service_role'));

-- investments
ALTER TABLE investments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own investments" ON investments
  FOR SELECT USING (auth.uid() = investor_user_id OR auth.role() = 'service_role');
CREATE POLICY "Allow edge function writes to investments" ON investments
  FOR ALL USING (auth.role() IN ('anon', 'service_role'));

-- blockchain_transactions
ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read blockchain transactions" ON blockchain_transactions
  FOR SELECT USING (true);
CREATE POLICY "Allow edge function writes to blockchain tx" ON blockchain_transactions
  FOR ALL USING (auth.role() IN ('anon', 'service_role'));

-- investment_audit_log
ALTER TABLE investment_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read audit log" ON investment_audit_log
  FOR SELECT USING (true);
CREATE POLICY "Allow edge function writes to audit log" ON investment_audit_log
  FOR ALL USING (auth.role() IN ('anon', 'service_role'));;