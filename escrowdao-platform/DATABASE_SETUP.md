# EscrowDAO Platform - Database Setup

## Database Tables

This script creates all required tables for the EscrowDAO platform.

```sql
-- =====================================================
-- ESCROW DAO PLATFORM DATABASE SCHEMA
-- =====================================================

-- 1. USERS TABLE
-- Stores user profiles with wallet-based authentication
CREATE TABLE IF NOT EXISTS escrow_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address VARCHAR(42) UNIQUE NOT NULL,
  email VARCHAR(255),
  username VARCHAR(100),
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. ESCROWS TABLE
-- Main escrow transactions with blockchain integration
CREATE TABLE IF NOT EXISTS escrows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL,
  receiver_id UUID,
  receiver_address VARCHAR(42) NOT NULL,
  amount DECIMAL(20, 8) NOT NULL,
  token VARCHAR(20) DEFAULT 'USDT',
  status VARCHAR(20) DEFAULT 'pending',
  description TEXT,
  duration_days INTEGER DEFAULT 7,
  expires_at TIMESTAMP,
  require_dao_approval BOOLEAN DEFAULT FALSE,
  risk_score INTEGER,
  blockchain_tx_hash VARCHAR(66),
  blockchain_status VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  cancelled_at TIMESTAMP
);

-- 3. ESCROW CONDITIONS TABLE
-- Custom conditions for each escrow
CREATE TABLE IF NOT EXISTS escrow_conditions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_id UUID NOT NULL,
  condition_text TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  verified_by UUID,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. ESCROW APPROVALS TABLE
-- Multi-signature approval tracking (sender, receiver, agent, dao)
CREATE TABLE IF NOT EXISTS escrow_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_id UUID NOT NULL,
  approver_role VARCHAR(20) NOT NULL,
  approver_id UUID,
  approved BOOLEAN DEFAULT FALSE,
  signature VARCHAR(132),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. ESCROW AUDIT LOG TABLE
-- Comprehensive audit trail for all escrow events
CREATE TABLE IF NOT EXISTS escrow_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_id UUID NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  event_data JSONB,
  actor_id UUID,
  blockchain_tx_hash VARCHAR(66),
  created_at TIMESTAMP DEFAULT NOW()
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_escrow_users_wallet ON escrow_users(wallet_address);
CREATE INDEX IF NOT EXISTS idx_escrows_sender ON escrows(sender_id);
CREATE INDEX IF NOT EXISTS idx_escrows_receiver ON escrows(receiver_id);
CREATE INDEX IF NOT EXISTS idx_escrows_receiver_address ON escrows(receiver_address);
CREATE INDEX IF NOT EXISTS idx_escrows_status ON escrows(status);
CREATE INDEX IF NOT EXISTS idx_escrows_created_at ON escrows(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_escrow_conditions_escrow ON escrow_conditions(escrow_id);
CREATE INDEX IF NOT EXISTS idx_escrow_approvals_escrow ON escrow_approvals(escrow_id);
CREATE INDEX IF NOT EXISTS idx_escrow_audit_log_escrow ON escrow_audit_log(escrow_id);
CREATE INDEX IF NOT EXISTS idx_escrow_audit_log_created_at ON escrow_audit_log(created_at DESC);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE escrow_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrows ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrow_conditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrow_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrow_audit_log ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access to escrow_users" ON escrow_users;
DROP POLICY IF EXISTS "Allow public insert access to escrow_users" ON escrow_users;
DROP POLICY IF EXISTS "Allow public update access to escrow_users" ON escrow_users;
DROP POLICY IF EXISTS "Allow public read access to escrows" ON escrows;
DROP POLICY IF EXISTS "Allow public insert access to escrows" ON escrows;
DROP POLICY IF EXISTS "Allow public update access to escrows" ON escrows;
DROP POLICY IF EXISTS "Allow public read access to escrow_conditions" ON escrow_conditions;
DROP POLICY IF EXISTS "Allow public insert access to escrow_conditions" ON escrow_conditions;
DROP POLICY IF EXISTS "Allow public read access to escrow_approvals" ON escrow_approvals;
DROP POLICY IF EXISTS "Allow public insert access to escrow_approvals" ON escrow_approvals;
DROP POLICY IF EXISTS "Allow public read access to escrow_audit_log" ON escrow_audit_log;
DROP POLICY IF EXISTS "Allow public insert access to escrow_audit_log" ON escrow_audit_log;

-- Create RLS policies for public access (for demo/testing purposes)
-- In production, these should be more restrictive

-- Escrow Users Policies
CREATE POLICY "Allow public read access to escrow_users" ON escrow_users 
  FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to escrow_users" ON escrow_users 
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to escrow_users" ON escrow_users 
  FOR UPDATE USING (true);

-- Escrows Policies
CREATE POLICY "Allow public read access to escrows" ON escrows 
  FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to escrows" ON escrows 
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to escrows" ON escrows 
  FOR UPDATE USING (true);

-- Escrow Conditions Policies
CREATE POLICY "Allow public read access to escrow_conditions" ON escrow_conditions 
  FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to escrow_conditions" ON escrow_conditions 
  FOR INSERT WITH CHECK (true);

-- Escrow Approvals Policies
CREATE POLICY "Allow public read access to escrow_approvals" ON escrow_approvals 
  FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to escrow_approvals" ON escrow_approvals 
  FOR INSERT WITH CHECK (true);

-- Escrow Audit Log Policies
CREATE POLICY "Allow public read access to escrow_audit_log" ON escrow_audit_log 
  FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to escrow_audit_log" ON escrow_audit_log 
  FOR INSERT WITH CHECK (true);

-- =====================================================
-- SAMPLE DATA FOR TESTING
-- =====================================================

-- Insert sample users
INSERT INTO escrow_users (wallet_address, username, email) VALUES
  ('0x742d35cc6634c0532925a3b844bc9e7595f0beb1', 'Alice', 'alice@example.com'),
  ('0x5aeda56215b167893e80b4fe645ba6d5bab767de', 'Bob', 'bob@example.com'),
  ('0x1234567890123456789012345678901234567890', 'Charlie', 'charlie@example.com')
ON CONFLICT (wallet_address) DO NOTHING;

-- Insert sample escrow
INSERT INTO escrows (
  sender_id, 
  receiver_address, 
  amount, 
  token, 
  description, 
  duration_days,
  status,
  require_dao_approval
)
SELECT 
  u.id,
  '0x5aeda56215b167893e80b4fe645ba6d5bab767de',
  1000.00,
  'USDT',
  'Payment for web development services',
  14,
  'pending',
  false
FROM escrow_users u
WHERE u.wallet_address = '0x742d35cc6634c0532925a3b844bc9e7595f0beb1'
ON CONFLICT DO NOTHING;
```

## How to Apply

### Method 1: Supabase Dashboard (Recommended)
1. Go to https://app.supabase.com
2. Select your project (uarsjurrcchaxxrvqgcm)
3. Navigate to SQL Editor
4. Copy and paste the entire SQL script above
5. Click "Run" to execute

### Method 2: Using Supabase CLI
```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref uarsjurrcchaxxrvqgcm

# Run the migration
supabase db push
```

### Method 3: Wait for Agent Authorization
The agent can automatically create these tables once Supabase authorization is provided.

## Verification

After running the script, verify the tables were created:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'escrow%'
ORDER BY table_name;
```

You should see:
- escrow_approval
- escrow_audit_log
- escrow_conditions
- escrow_users
- escrows

## Next Steps

Once the database is set up:
1. The EscrowDAO platform will be fully functional
2. Users can connect their MetaMask wallets
3. Create and manage escrow transactions
4. Track approvals and audit logs
5. Dispute resolution available

## Important Notes

- The RLS policies are currently set to public access for demo purposes
- In production, implement user-specific policies based on wallet authentication
- The sample data includes 3 test users and 1 sample escrow
- All timestamps use UTC timezone
