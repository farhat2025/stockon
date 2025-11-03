import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://uarsjurrcchaxxrvqgcm.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface AgentIdea {
  id: string;
  name: string;
  category: string;
  description: string;
  target_market: string;
  pricing_model: any;
  status: string;
  score: number;
  created_at: string;
  created_by: string;
  source: string;
}

export interface PortfolioAgent {
  id: string;
  agent_idea_id: string;
  name: string;
  deployment_url: string;
  investment_amount: number;
  current_valuation: number;
  status: string;
  metrics: any;
  deployed_at: string;
  killed_at?: string;
  cohort: number;
  tier: string;
}

export interface AgentRevenue {
  id: string;
  portfolio_agent_id: string;
  date: string;
  customers: number;
  mrr: number;
  costs: number;
  profit: number;
  growth_rate: number;
}

export interface PortfolioAction {
  id: string;
  portfolio_agent_id: string;
  action_type: string;
  reason: string;
  budget_allocated: number;
  executed_at: string;
  automated: boolean;
}

export interface MarketplaceSubmission {
  id: string;
  submitter_id: string;
  agent_idea_id: string;
  revenue_share_pct: number;
  status: string;
  submitted_at: string;
}
