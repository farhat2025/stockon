// @ts-nocheck
/**
 * ============================================================================
 * IMPROVEMENT #20: PREMIUM INTELLIGENCE TIERS (FREEMIUM MODEL)
 * ============================================================================
 * Purpose: Comprehensive subscription system with multiple tiers offering
 *          different levels of AI intelligence and platform features
 * Created: 2025-10-30
 * Components: Tier comparison, usage dashboard, upgrade/downgrade,
 *             billing history, feature showcase
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles, Crown, Building2, Rocket, TrendingUp, Check, X,
  CreditCard, Calendar, Bell, Settings, Download, ChevronRight,
  Zap, Star, Users, Shield, BarChart3, Package, Award, DollarSign
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// ============================================================================
// TYPES
// ============================================================================

interface SubscriptionTier {
  id: string;
  tier_name: string;
  tier_slug: string;
  display_name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  ai_model_access: string[];
  monthly_ai_requests: number;
  monthly_agent_deployments: number;
  monthly_marketplace_listings: number;
  max_portfolio_agents: number;
  has_portfolio_rebalancing: boolean;
  has_market_intelligence: boolean;
  has_creator_studio: boolean;
  has_investment_pods: boolean;
  has_advanced_analytics: boolean;
  has_white_label: boolean;
  has_api_access: boolean;
  can_use_gpt4: boolean;
  can_use_claude3: boolean;
  can_use_gemini_pro: boolean;
  ai_intelligence_level: string;
  is_popular: boolean;
  badge_text: string | null;
  display_order: number;
}

interface UserSubscription {
  id: string;
  user_id: string;
  tier_id: string;
  subscription_status: string;
  billing_cycle: string;
  current_period_start: string;
  current_period_end: string;
  current_ai_requests: number;
  current_agent_deployments: number;
  current_marketplace_listings: number;
  current_validations: number;
}

interface UsageStats {
  subscription: UserSubscription;
  tier: SubscriptionTier;
  current_usage: {
    ai_requests: number;
    agent_deployments: number;
    marketplace_listings: number;
    validations: number;
  };
  limits: {
    ai_requests: number;
    agent_deployments: number;
    marketplace_listings: number;
    validations: number;
  };
  usage_by_type: any;
  model_usage: any;
}

interface BillingRecord {
  id: string;
  transaction_type: string;
  amount: number;
  currency: string;
  payment_status: string;
  invoice_number: string;
  description: string;
  created_at: string;
  paid_at: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const SUPABASE_URL = 'https://uarsjurrcchaxxrvqgcm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI';

const EDGE_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/premium-intelligence`;

const COLORS = {
  primary: '#6366f1',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6'
};

// Mock user ID (in production, get from auth)
const MOCK_USER_ID = '550e8400-e29b-41d4-a716-446655440000';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function PremiumIntelligenceTiers() {
  const [activeTab, setActiveTab] = useState<'tiers' | 'usage' | 'billing' | 'features' | 'settings'>('tiers');
  const [tiers, setTiers] = useState<SubscriptionTier[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<any>(null);
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [billingHistory, setBillingHistory] = useState<BillingRecord[]>([]);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  // ============================================================================
  // API CALLS
  // ============================================================================

  const callEdgeFunction = async (action: string, data: any = {}) => {
    try {
      const response = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, data })
      });

      if (!response.ok) {
        throw new Error('API call failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Edge function error:', error);
      throw error;
    }
  };

  const loadTiers = async () => {
    try {
      const result = await callEdgeFunction('get_tiers');
      if (result.success) {
        setTiers(result.tiers);
      }
    } catch (error) {
      console.error('Failed to load tiers:', error);
    }
  };

  const loadCurrentSubscription = async () => {
    try {
      const result = await callEdgeFunction('get_user_subscription', { user_id: MOCK_USER_ID });
      if (result.success) {
        setCurrentSubscription(result);
      }
    } catch (error) {
      console.error('Failed to load subscription:', error);
    }
  };

  const loadUsageStats = async () => {
    try {
      const result = await callEdgeFunction('get_usage_stats', { user_id: MOCK_USER_ID });
      if (result.success) {
        setUsageStats(result);
      }
    } catch (error) {
      console.error('Failed to load usage stats:', error);
    }
  };

  const loadBillingHistory = async () => {
    try {
      const result = await callEdgeFunction('get_billing_history', { user_id: MOCK_USER_ID });
      if (result.success) {
        setBillingHistory(result.billing_history);
      }
    } catch (error) {
      console.error('Failed to load billing history:', error);
    }
  };

  const handleUpgrade = async (tierSlug: string) => {
    try {
      setLoading(true);
      const result = await callEdgeFunction('create_subscription', {
        user_id: MOCK_USER_ID,
        tier_slug: tierSlug,
        billing_cycle: billingCycle
      });

      if (result.success) {
        alert('Subscription upgraded successfully!');
        await loadCurrentSubscription();
        await loadBillingHistory();
      }
    } catch (error) {
      console.error('Upgrade failed:', error);
      alert('Upgrade failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        loadTiers(),
        loadCurrentSubscription(),
        loadUsageStats(),
        loadBillingHistory()
      ]);
      setLoading(false);
    };

    loadData();
  }, []);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const getTierIcon = (tierSlug: string) => {
    switch (tierSlug) {
      case 'free':
        return <Sparkles className="w-8 h-8 text-gray-400" />;
      case 'pro':
        return <Rocket className="w-8 h-8 text-indigo-500" />;
      case 'business':
        return <Building2 className="w-8 h-8 text-purple-500" />;
      case 'enterprise':
        return <Crown className="w-8 h-8 text-yellow-500" />;
      default:
        return <Package className="w-8 h-8 text-gray-400" />;
    }
  };

  const getUsagePercentage = (current: number, limit: number) => {
    if (limit === 999999) return 0; // Unlimited
    return Math.min((current / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  // ============================================================================
  // TAB: SUBSCRIPTION TIERS
  // ============================================================================

  const renderTiersTab = () => (
    <div className="space-y-6">
      {/* Billing Cycle Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-lg border border-gray-700 bg-gray-800 p-1">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              billingCycle === 'monthly'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              billingCycle === 'yearly'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            Yearly
            <span className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {tiers.map((tier) => {
          const isCurrentTier = currentSubscription?.tier?.tier_slug === tier.tier_slug;
          const price = billingCycle === 'monthly' ? tier.price_monthly : tier.price_yearly;
          const priceDisplay = billingCycle === 'yearly' ? (price / 12).toFixed(2) : price.toFixed(2);

          return (
            <div
              key={tier.id}
              className={`relative bg-gray-800 rounded-lg border-2 ${
                isCurrentTier ? 'border-indigo-500' : 'border-gray-700'
              } p-6 hover:border-indigo-400 transition-all ${
                tier.is_popular ? 'ring-2 ring-indigo-500' : ''
              }`}
            >
              {/* Badge */}
              {tier.badge_text && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-1 rounded-full text-xs font-bold">
                    {tier.badge_text}
                  </span>
                </div>
              )}

              {/* Current Badge */}
              {isCurrentTier && (
                <div className="absolute -top-3 right-4">
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    Current Plan
                  </span>
                </div>
              )}

              {/* Icon & Name */}
              <div className="flex flex-col items-center text-center mb-4">
                <div className="mb-2">
                  {getTierIcon(tier.tier_slug)}
                </div>
                <h3 className="text-xl font-bold text-white">{tier.display_name}</h3>
                <p className="text-gray-400 text-sm mt-1">{tier.description}</p>
              </div>

              {/* Price */}
              <div className="text-center mb-6">
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-white">${priceDisplay}</span>
                  <span className="text-gray-400 ml-1">/mo</span>
                </div>
                {billingCycle === 'yearly' && price > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Billed ${price.toFixed(2)} yearly
                  </p>
                )}
              </div>

              {/* Features */}
              <div className="space-y-2 mb-6">
                <div className="flex items-center text-sm text-gray-300">
                  <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>{tier.monthly_ai_requests.toLocaleString()} AI requests/mo</span>
                </div>
                <div className="flex items-center text-sm text-gray-300">
                  <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>{tier.monthly_agent_deployments} agent deployments/mo</span>
                </div>
                <div className="flex items-center text-sm text-gray-300">
                  {tier.has_portfolio_rebalancing ? (
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  ) : (
                    <X className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
                  )}
                  <span>Portfolio rebalancing</span>
                </div>
                <div className="flex items-center text-sm text-gray-300">
                  {tier.has_market_intelligence ? (
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  ) : (
                    <X className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
                  )}
                  <span>Market intelligence</span>
                </div>
                <div className="flex items-center text-sm text-gray-300">
                  {tier.can_use_gpt4 ? (
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  ) : (
                    <X className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
                  )}
                  <span>GPT-4 access</span>
                </div>
                <div className="flex items-center text-sm text-gray-300">
                  {tier.can_use_claude3 ? (
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  ) : (
                    <X className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
                  )}
                  <span>Claude 3 access</span>
                </div>
              </div>

              {/* CTA Button */}
              <button
                onClick={() => !isCurrentTier && handleUpgrade(tier.tier_slug)}
                disabled={isCurrentTier || loading}
                className={`w-full py-3 rounded-lg font-medium transition-all ${
                  isCurrentTier
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {isCurrentTier ? 'Current Plan' : 'Upgrade Now'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison Table */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 mt-8">
        <h3 className="text-xl font-bold text-white mb-4">Detailed Feature Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left text-gray-400 font-medium py-3 px-4">Feature</th>
                {tiers.map((tier) => (
                  <th key={tier.id} className="text-center text-gray-400 font-medium py-3 px-4">
                    {tier.display_name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              <tr>
                <td className="py-3 px-4 text-gray-300">AI Models</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="py-3 px-4 text-center text-gray-400 text-xs">
                    {tier.ai_model_access.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-300">Monthly AI Requests</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="py-3 px-4 text-center text-white font-medium">
                    {tier.monthly_ai_requests === 999999 ? 'Unlimited' : tier.monthly_ai_requests.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-300">Agent Deployments</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="py-3 px-4 text-center text-white font-medium">
                    {tier.monthly_agent_deployments === 999999 ? 'Unlimited' : tier.monthly_agent_deployments}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-300">White Label</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="py-3 px-4 text-center">
                    {tier.has_white_label ? (
                      <Check className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-gray-600 mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-300">API Access</td>
                {tiers.map((tier) => (
                  <td key={tier.id} className="py-3 px-4 text-center">
                    {tier.has_api_access ? (
                      <Check className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-gray-600 mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // TAB: USAGE DASHBOARD
  // ============================================================================

  const renderUsageTab = () => {
    if (!usageStats) {
      return <div className="text-gray-400">Loading usage statistics...</div>;
    }

    const { current_usage, limits, tier } = usageStats;

    const usageData = [
      {
        name: 'AI Requests',
        current: current_usage.ai_requests,
        limit: limits.ai_requests,
        percentage: getUsagePercentage(current_usage.ai_requests, limits.ai_requests)
      },
      {
        name: 'Deployments',
        current: current_usage.agent_deployments,
        limit: limits.agent_deployments,
        percentage: getUsagePercentage(current_usage.agent_deployments, limits.agent_deployments)
      },
      {
        name: 'Listings',
        current: current_usage.marketplace_listings,
        limit: limits.marketplace_listings,
        percentage: getUsagePercentage(current_usage.marketplace_listings, limits.marketplace_listings)
      },
      {
        name: 'Validations',
        current: current_usage.validations,
        limit: limits.validations,
        percentage: getUsagePercentage(current_usage.validations, limits.validations)
      }
    ];

    return (
      <div className="space-y-6">
        {/* Current Plan Overview */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-white">{tier.display_name}</h3>
              <p className="text-indigo-100 mt-1">Your current subscription plan</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-white">
                ${tier.price_monthly.toFixed(2)}<span className="text-lg font-normal">/mo</span>
              </div>
              <p className="text-indigo-100 text-sm mt-1">
                Renews on {new Date(usageStats.subscription.current_period_end).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Usage Meters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {usageData.map((item) => (
            <div key={item.name} className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-lg font-semibold text-white">{item.name}</h4>
                <span className="text-sm text-gray-400">
                  {item.limit === 999999 ? 'Unlimited' : `${item.current} / ${item.limit}`}
                </span>
              </div>
              
              {item.limit !== 999999 && (
                <>
                  <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
                    <div
                      className={`${getUsageColor(item.percentage)} h-3 rounded-full transition-all`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>{item.percentage.toFixed(1)}% used</span>
                    <span>{item.limit - item.current} remaining</span>
                  </div>
                </>
              )}
              
              {item.limit === 999999 && (
                <div className="text-center py-4">
                  <Zap className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">Unlimited usage</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Usage Chart */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">Usage Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={usageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Legend />
              <Bar dataKey="current" fill="#6366f1" name="Current Usage" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recommendations */}
        <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-6">
          <div className="flex items-start">
            <TrendingUp className="w-6 h-6 text-blue-400 mr-3 flex-shrink-0 mt-1" />
            <div>
              <h4 className="text-lg font-semibold text-white mb-2">Usage Recommendations</h4>
              <p className="text-gray-300 mb-3">
                {usageData.some(item => item.percentage > 80)
                  ? 'You are approaching your usage limits. Consider upgrading to a higher tier to avoid service interruption.'
                  : 'Your usage is within healthy limits. Keep building great AI agents!'}
              </p>
              {usageData.some(item => item.percentage > 80) && (
                <button
                  onClick={() => setActiveTab('tiers')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Upgrade Options
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // TAB: BILLING HISTORY
  // ============================================================================

  const renderBillingTab = () => (
    <div className="space-y-6">
      {/* Billing Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Spent</p>
              <p className="text-2xl font-bold text-white mt-1">
                $
                {billingHistory
                  .filter((b) => b.payment_status === 'succeeded')
                  .reduce((sum, b) => sum + b.amount, 0)
                  .toFixed(2)}
              </p>
            </div>
            <DollarSign className="w-10 h-10 text-green-500" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Transactions</p>
              <p className="text-2xl font-bold text-white mt-1">{billingHistory.length}</p>
            </div>
            <CreditCard className="w-10 h-10 text-blue-500" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Next Billing</p>
              <p className="text-lg font-bold text-white mt-1">
                {currentSubscription?.subscription
                  ? new Date(currentSubscription.subscription.current_period_end).toLocaleDateString()
                  : 'N/A'}
              </p>
            </div>
            <Calendar className="w-10 h-10 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Billing History Table */}
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-xl font-bold text-white">Billing History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-750">
              <tr>
                <th className="text-left text-gray-400 font-medium py-3 px-6">Date</th>
                <th className="text-left text-gray-400 font-medium py-3 px-6">Description</th>
                <th className="text-left text-gray-400 font-medium py-3 px-6">Invoice</th>
                <th className="text-left text-gray-400 font-medium py-3 px-6">Amount</th>
                <th className="text-left text-gray-400 font-medium py-3 px-6">Status</th>
                <th className="text-right text-gray-400 font-medium py-3 px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {billingHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    No billing history yet
                  </td>
                </tr>
              ) : (
                billingHistory.slice(0, 10).map((record) => (
                  <tr key={record.id} className="hover:bg-gray-750">
                    <td className="py-4 px-6 text-gray-300">
                      {new Date(record.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-gray-300">{record.description}</td>
                    <td className="py-4 px-6 text-gray-400 text-sm font-mono">
                      {record.invoice_number}
                    </td>
                    <td className="py-4 px-6 text-white font-medium">
                      ${record.amount.toFixed(2)}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          record.payment_status === 'succeeded'
                            ? 'bg-green-900/30 text-green-400'
                            : record.payment_status === 'pending'
                            ? 'bg-yellow-900/30 text-yellow-400'
                            : 'bg-red-900/30 text-red-400'
                        }`}
                      >
                        {record.payment_status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button className="text-indigo-400 hover:text-indigo-300 text-sm">
                        <Download className="w-4 h-4 inline mr-1" />
                        Invoice
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // TAB: FEATURES
  // ============================================================================

  const renderFeaturesTab = () => {
    const featureCategories = [
      {
        name: 'AI Models',
        icon: <Sparkles className="w-6 h-6" />,
        features: [
          { name: 'GPT-3.5 Turbo', description: 'Fast and efficient for most tasks', tier: 'free' },
          { name: 'GPT-4', description: 'Advanced reasoning and complex tasks', tier: 'pro' },
          { name: 'Claude 3 Opus', description: 'Superior context understanding', tier: 'business' },
          { name: 'Gemini Pro', description: 'Google next-gen AI model', tier: 'enterprise' }
        ]
      },
      {
        name: 'Platform Features',
        icon: <Package className="w-6 h-6" />,
        features: [
          { name: 'Portfolio Rebalancing', description: 'Automated optimization with MPT', tier: 'pro' },
          { name: 'Market Intelligence', description: 'AI-powered market analysis', tier: 'pro' },
          { name: 'Agent Builder Studio', description: 'No-code visual builder', tier: 'pro' },
          { name: 'Investment Pods', description: 'Social investment features', tier: 'pro' },
          { name: 'White Label', description: 'Custom branding options', tier: 'business' }
        ]
      },
      {
        name: 'Analytics',
        icon: <BarChart3 className="w-6 h-6" />,
        features: [
          { name: 'Basic Analytics', description: 'Standard performance metrics', tier: 'free' },
          { name: 'Advanced Analytics', description: 'Deep insights and predictions', tier: 'pro' },
          { name: 'Custom Reports', description: 'Build custom analytics reports', tier: 'business' },
          { name: 'Data Export', description: 'Export in multiple formats', tier: 'business' }
        ]
      },
      {
        name: 'Support',
        icon: <Shield className="w-6 h-6" />,
        features: [
          { name: 'Community Support', description: 'Access to community forums', tier: 'free' },
          { name: 'Email Support', description: '24-48 hour response time', tier: 'pro' },
          { name: 'Priority Support', description: '24/7 with faster response', tier: 'business' },
          { name: 'Dedicated Manager', description: 'Personal account manager', tier: 'enterprise' }
        ]
      }
    ];

    return (
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">Platform Features</h2>
          <p className="text-gray-400">Explore all the powerful features available across our tiers</p>
        </div>

        {featureCategories.map((category, idx) => (
          <div key={idx} className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center mb-4">
              <div className="text-indigo-400 mr-3">{category.icon}</div>
              <h3 className="text-xl font-bold text-white">{category.name}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {category.features.map((feature, fidx) => (
                <div key={fidx} className="bg-gray-750 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-semibold mb-1">{feature.name}</h4>
                      <p className="text-gray-400 text-sm">{feature.description}</p>
                    </div>
                    <span
                      className={`ml-2 px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                        feature.tier === 'free'
                          ? 'bg-gray-700 text-gray-300'
                          : feature.tier === 'pro'
                          ? 'bg-indigo-900/30 text-indigo-400'
                          : feature.tier === 'business'
                          ? 'bg-purple-900/30 text-purple-400'
                          : 'bg-yellow-900/30 text-yellow-400'
                      }`}
                    >
                      {feature.tier}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ============================================================================
  // TAB: SETTINGS
  // ============================================================================

  const renderSettingsTab = () => (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <h3 className="text-xl font-bold text-white mb-4">Subscription Settings</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Auto-Renewal
            </label>
            <div className="flex items-center">
              <input type="checkbox" defaultChecked className="mr-2" />
              <span className="text-gray-400 text-sm">
                Automatically renew my subscription at the end of each billing period
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Usage Alerts
            </label>
            <div className="space-y-2">
              <div className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-gray-400 text-sm">
                  Notify me when I reach 80% of my usage limit
                </span>
              </div>
              <div className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-gray-400 text-sm">
                  Notify me 7 days before renewal
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-700">
            <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
              Save Settings
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
        <h3 className="text-xl font-bold text-red-400 mb-4">Danger Zone</h3>
        <p className="text-gray-300 mb-4">
          Cancel your subscription and return to the free tier. Your data will be preserved.
        </p>
        <button
          onClick={async () => {
            if (confirm('Are you sure you want to cancel your subscription?')) {
              try {
                await callEdgeFunction('cancel_subscription', {
                  user_id: MOCK_USER_ID,
                  cancel_immediately: false
                });
                alert('Subscription will be canceled at the end of your billing period');
                await loadCurrentSubscription();
              } catch (error) {
                alert('Failed to cancel subscription');
              }
            }
          }}
          className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          Cancel Subscription
        </button>
      </div>
    </div>
  );

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading premium tiers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Premium Intelligence Tiers
            </h1>
            <p className="text-gray-400 mt-2">
              Unlock advanced AI models and platform features with our subscription tiers
            </p>
          </div>
          <Crown className="w-12 h-12 text-yellow-500" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-700 pb-4">
        {[
          { id: 'tiers', label: 'Subscription Tiers', icon: <Crown className="w-4 h-4" /> },
          { id: 'usage', label: 'Usage Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'billing', label: 'Billing History', icon: <CreditCard className="w-4 h-4" /> },
          { id: 'features', label: 'Features', icon: <Star className="w-4 h-4" /> },
          { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-750'
            }`}
          >
            {tab.icon}
            <span className="ml-2">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'tiers' && renderTiersTab()}
        {activeTab === 'usage' && renderUsageTab()}
        {activeTab === 'billing' && renderBillingTab()}
        {activeTab === 'features' && renderFeaturesTab()}
        {activeTab === 'settings' && renderSettingsTab()}
      </div>
    </div>
  );
}
