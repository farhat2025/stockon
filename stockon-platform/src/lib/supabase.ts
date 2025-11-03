import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Database types for better TypeScript support
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          username: string | null
          avatar_url: string | null
          role: 'founder' | 'developer' | 'investor' | 'admin'
          bio: string | null
          location: string | null
          linkedin_url: string | null
          twitter_url: string | null
          website_url: string | null
          verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          username?: string | null
          avatar_url?: string | null
          role?: 'founder' | 'developer' | 'investor' | 'admin'
          bio?: string | null
          location?: string | null
          linkedin_url?: string | null
          twitter_url?: string | null
          website_url?: string | null
          verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          username?: string | null
          avatar_url?: string | null
          role?: 'founder' | 'developer' | 'investor' | 'admin'
          bio?: string | null
          location?: string | null
          linkedin_url?: string | null
          twitter_url?: string | null
          website_url?: string | null
          verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      agents: {
        Row: {
          id: number
          name: string
          category: string
          status: 'development' | 'beta' | 'live' | 'paused'
          creator_id: string | null
          description: string | null
          features: any | null
          tech_stack: any | null
          launch_date: string | null
          version: string | null
          rating: number
          review_count: number
          active_users: number
          monthly_revenue: number
          revenue_change: number
          user_growth: number
          token_price: number
          price_change: number
          market_cap: number
          performance_score: number
          risk_level: 'low' | 'medium' | 'high'
          risk_factors: any | null
          total_supply: number
          circulating_supply: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          name: string
          category: string
          status?: 'development' | 'beta' | 'live' | 'paused'
          creator_id?: string | null
          description?: string | null
          features?: any | null
          tech_stack?: any | null
          launch_date?: string | null
          version?: string | null
          rating?: number
          review_count?: number
          active_users?: number
          monthly_revenue?: number
          revenue_change?: number
          user_growth?: number
          token_price?: number
          price_change?: number
          market_cap?: number
          performance_score?: number
          risk_level?: 'low' | 'medium' | 'high'
          risk_factors?: any | null
          total_supply?: number
          circulating_supply?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          name?: string
          category?: string
          status?: 'development' | 'beta' | 'live' | 'paused'
          creator_id?: string | null
          description?: string | null
          features?: any | null
          tech_stack?: any | null
          launch_date?: string | null
          version?: string | null
          rating?: number
          review_count?: number
          active_users?: number
          monthly_revenue?: number
          revenue_change?: number
          user_growth?: number
          token_price?: number
          price_change?: number
          market_cap?: number
          performance_score?: number
          risk_level?: 'low' | 'medium' | 'high'
          risk_factors?: any | null
          total_supply?: number
          circulating_supply?: number
          created_at?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: number
          founder_id: string | null
          agent_id: number | null
          title: string
          description: string | null
          funding_goal: number | null
          funding_raised: number
          status: 'planning' | 'funding' | 'development' | 'launched' | 'completed'
          start_date: string | null
          end_date: string | null
          team_size: number
          milestones: any | null
          requirements: any | null
          skills_needed: any | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          founder_id?: string | null
          agent_id?: number | null
          title: string
          description?: string | null
          funding_goal?: number | null
          funding_raised?: number
          status?: 'planning' | 'funding' | 'development' | 'launched' | 'completed'
          start_date?: string | null
          end_date?: string | null
          team_size?: number
          milestones?: any | null
          requirements?: any | null
          skills_needed?: any | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          founder_id?: string | null
          agent_id?: number | null
          title?: string
          description?: string | null
          funding_goal?: number | null
          funding_raised?: number
          status?: 'planning' | 'funding' | 'development' | 'launched' | 'completed'
          start_date?: string | null
          end_date?: string | null
          team_size?: number
          milestones?: any | null
          requirements?: any | null
          skills_needed?: any | null
          created_at?: string
          updated_at?: string
        }
      }
      investments: {
        Row: {
          id: number
          investor_id: string | null
          agent_id: number | null
          amount: number
          tokens_received: number | null
          ownership_percentage: number | null
          investment_date: string
          status: 'active' | 'sold' | 'partial_sold'
          transaction_hash: string | null
          monthly_income: number
          total_returns: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          investor_id?: string | null
          agent_id?: number | null
          amount: number
          tokens_received?: number | null
          ownership_percentage?: number | null
          investment_date?: string
          status?: 'active' | 'sold' | 'partial_sold'
          transaction_hash?: string | null
          monthly_income?: number
          total_returns?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          investor_id?: string | null
          agent_id?: number | null
          amount?: number
          tokens_received?: number | null
          ownership_percentage?: number | null
          investment_date?: string
          status?: 'active' | 'sold' | 'partial_sold'
          transaction_hash?: string | null
          monthly_income?: number
          total_returns?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}