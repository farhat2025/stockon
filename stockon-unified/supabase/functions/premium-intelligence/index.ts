// ============================================================================
// IMPROVEMENT #20: PREMIUM INTELLIGENCE TIERS - EDGE FUNCTION
// ============================================================================
// Purpose: Subscription tier management, feature access control, usage tracking,
//          billing integration, and premium AI model access
// Created: 2025-10-30
// ============================================================================

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

// ============================================================================
// CORS HEADERS
// ============================================================================
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Credentials': 'false'
};

// ============================================================================
// TYPES
// ============================================================================

interface ActionRequest {
  action: string;
  data?: any;
}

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
  // ... other fields
}

interface UserSubscription {
  id: string;
  user_id: string;
  tier_id: string;
  subscription_status: string;
  billing_cycle: string;
  current_period_start: string;
  current_period_end: string;
  // ... other fields
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Create Supabase client
 */
function createSupabaseClient(authHeader: string | null): any {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = authHeader?.replace('Bearer ', '') || Deno.env.get('SUPABASE_ANON_KEY')!;
  
  return {
    url: supabaseUrl,
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json'
    }
  };
}

/**
 * Execute SQL query
 */
async function executeQuery(client: any, query: string, params: any[] = []): Promise<any> {
  const response = await fetch(`${client.url}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: client.headers,
    body: JSON.stringify({ query, params })
  });
  
  if (!response.ok) {
    throw new Error(`Query failed: ${response.statusText}`);
  }
  
  return await response.json();
}

/**
 * Fetch from table
 */
async function fetchFromTable(client: any, table: string, filters: any = {}, select: string = '*'): Promise<any[]> {
  let url = `${client.url}/rest/v1/${table}?select=${select}`;
  
  Object.entries(filters).forEach(([key, value]) => {
    url += `&${key}=eq.${value}`;
  });
  
  const response = await fetch(url, {
    method: 'GET',
    headers: client.headers
  });
  
  if (!response.ok) {
    throw new Error(`Fetch failed: ${response.statusText}`);
  }
  
  return await response.json();
}

/**
 * Insert into table
 */
async function insertIntoTable(client: any, table: string, data: any): Promise<any> {
  const response = await fetch(`${client.url}/rest/v1/${table}`, {
    method: 'POST',
    headers: { ...client.headers, 'Prefer': 'return=representation' },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Insert failed: ${error}`);
  }
  
  return await response.json();
}

/**
 * Update table
 */
async function updateTable(client: any, table: string, filters: any, data: any): Promise<any> {
  let url = `${client.url}/rest/v1/${table}?`;
  
  Object.entries(filters).forEach(([key, value], index) => {
    if (index > 0) url += '&';
    url += `${key}=eq.${value}`;
  });
  
  const response = await fetch(url, {
    method: 'PATCH',
    headers: { ...client.headers, 'Prefer': 'return=representation' },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Update failed: ${error}`);
  }
  
  return await response.json();
}

// ============================================================================
// ACTION HANDLERS
// ============================================================================

/**
 * Get all available subscription tiers
 */
async function getTiers(client: any): Promise<any> {
  const tiers = await fetchFromTable(client, 'subscription_tiers', { is_active: true });
  
  return {
    success: true,
    tiers: tiers.sort((a: any, b: any) => a.display_order - b.display_order),
    count: tiers.length
  };
}

/**
 * Get specific tier details
 */
async function getTierDetails(client: any, tierSlug: string): Promise<any> {
  const tiers = await fetchFromTable(client, 'subscription_tiers', { tier_slug: tierSlug });
  
  if (tiers.length === 0) {
    throw new Error('Tier not found');
  }
  
  // Get all premium features for this tier
  const features = await fetchFromTable(client, 'premium_features', { is_enabled: true });
  
  const tierFeatures = features.filter((f: any) => {
    const tierOrder = ['free', 'pro', 'business', 'enterprise'];
    const tierIndex = tierOrder.indexOf(tierSlug);
    const minTierIndex = tierOrder.indexOf(f.minimum_tier_required);
    return tierIndex >= minTierIndex;
  });
  
  return {
    success: true,
    tier: tiers[0],
    features: tierFeatures,
    feature_count: tierFeatures.length
  };
}

/**
 * Get user's current subscription
 */
async function getUserSubscription(client: any, userId: string): Promise<any> {
  const subscriptions = await fetchFromTable(client, 'user_subscriptions', { 
    user_id: userId,
    subscription_status: 'active'
  });
  
  if (subscriptions.length === 0) {
    // User has no subscription, assign free tier
    const freeTier = await fetchFromTable(client, 'subscription_tiers', { tier_slug: 'free' });
    
    if (freeTier.length > 0) {
      const newSub = await insertIntoTable(client, 'user_subscriptions', {
        user_id: userId,
        tier_id: freeTier[0].id,
        subscription_status: 'active',
        billing_cycle: 'monthly',
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
      
      return {
        success: true,
        subscription: newSub[0],
        tier: freeTier[0],
        is_new: true
      };
    }
  }
  
  // Get tier details
  const tier = await fetchFromTable(client, 'subscription_tiers', { id: subscriptions[0].tier_id });
  
  // Get usage stats
  const usageQuery = `
    SELECT 
      feature_key,
      SUM(usage_count) as total_usage,
      COUNT(*) as request_count
    FROM usage_tracking
    WHERE user_id = '${userId}'
      AND tracked_at >= '${subscriptions[0].current_period_start}'
    GROUP BY feature_key
  `;
  
  let usage = [];
  try {
    const result = await fetch(`${client.url}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: client.headers,
      body: JSON.stringify({ query: usageQuery })
    });
    
    if (result.ok) {
      usage = await result.json();
    }
  } catch (e) {
    console.error('Failed to fetch usage:', e);
  }
  
  return {
    success: true,
    subscription: subscriptions[0],
    tier: tier[0],
    usage: usage,
    is_new: false
  };
}

/**
 * Create or upgrade subscription
 */
async function createSubscription(client: any, data: any): Promise<any> {
  const { user_id, tier_slug, billing_cycle = 'monthly', payment_method_id } = data;
  
  // Get target tier
  const targetTier = await fetchFromTable(client, 'subscription_tiers', { tier_slug });
  
  if (targetTier.length === 0) {
    throw new Error('Invalid tier');
  }
  
  // Check for existing subscription
  const existing = await fetchFromTable(client, 'user_subscriptions', { 
    user_id,
    subscription_status: 'active'
  });
  
  const tier = targetTier[0];
  const amount = billing_cycle === 'yearly' ? tier.price_yearly : tier.price_monthly;
  
  // Create Stripe customer and subscription (simulated)
  const stripeCustomerId = `cus_${Math.random().toString(36).substr(2, 14)}`;
  const stripeSubscriptionId = `sub_${Math.random().toString(36).substr(2, 14)}`;
  
  let subscription;
  
  if (existing.length > 0) {
    // Update existing subscription
    subscription = await updateTable(client, 'user_subscriptions', 
      { id: existing[0].id },
      {
        tier_id: tier.id,
        billing_cycle,
        stripe_customer_id: stripeCustomerId,
        stripe_subscription_id: stripeSubscriptionId,
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + (billing_cycle === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString()
      }
    );
  } else {
    // Create new subscription
    subscription = await insertIntoTable(client, 'user_subscriptions', {
      user_id,
      tier_id: tier.id,
      subscription_status: 'active',
      billing_cycle,
      stripe_customer_id: stripeCustomerId,
      stripe_subscription_id: stripeSubscriptionId,
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + (billing_cycle === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString()
    });
  }
  
  // Create billing record
  const billing = await insertIntoTable(client, 'billing_history', {
    user_id,
    subscription_id: subscription[0].id,
    transaction_type: existing.length > 0 ? 'upgrade' : 'charge',
    amount,
    currency: 'USD',
    stripe_invoice_id: `in_${Math.random().toString(36).substr(2, 24)}`,
    stripe_charge_id: `ch_${Math.random().toString(36).substr(2, 24)}`,
    payment_status: 'succeeded',
    billing_period_start: new Date().toISOString(),
    billing_period_end: new Date(Date.now() + (billing_cycle === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString(),
    invoice_number: `INV-${new Date().toISOString().slice(0,7).replace('-','')}-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
    description: `Subscription ${existing.length > 0 ? 'upgrade' : 'payment'} for ${tier.display_name}`,
    paid_at: new Date().toISOString()
  });
  
  return {
    success: true,
    subscription: subscription[0],
    tier,
    billing: billing[0],
    message: existing.length > 0 ? 'Subscription upgraded successfully' : 'Subscription created successfully'
  };
}

/**
 * Cancel subscription
 */
async function cancelSubscription(client: any, data: any): Promise<any> {
  const { user_id, cancel_immediately = false } = data;
  
  const subscriptions = await fetchFromTable(client, 'user_subscriptions', { 
    user_id,
    subscription_status: 'active'
  });
  
  if (subscriptions.length === 0) {
    throw new Error('No active subscription found');
  }
  
  const subscription = subscriptions[0];
  
  // Update subscription
  const updated = await updateTable(client, 'user_subscriptions',
    { id: subscription.id },
    {
      subscription_status: cancel_immediately ? 'canceled' : 'active',
      canceled_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  );
  
  // If canceling immediately, downgrade to free
  if (cancel_immediately) {
    const freeTier = await fetchFromTable(client, 'subscription_tiers', { tier_slug: 'free' });
    
    if (freeTier.length > 0) {
      await insertIntoTable(client, 'user_subscriptions', {
        user_id,
        tier_id: freeTier[0].id,
        subscription_status: 'active',
        billing_cycle: 'monthly',
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
    }
  }
  
  return {
    success: true,
    message: cancel_immediately 
      ? 'Subscription canceled and downgraded to free tier' 
      : 'Subscription will be canceled at period end',
    subscription: updated[0]
  };
}

/**
 * Track feature usage
 */
async function trackUsage(client: any, data: any): Promise<any> {
  const { 
    user_id, 
    feature_key, 
    usage_type, 
    usage_count = 1,
    ai_model_used = null,
    tokens_consumed = null,
    resource_id = null,
    resource_type = null
  } = data;
  
  // Get user subscription
  const subscriptions = await fetchFromTable(client, 'user_subscriptions', { 
    user_id,
    subscription_status: 'active'
  });
  
  if (subscriptions.length === 0) {
    throw new Error('No active subscription');
  }
  
  const subscription = subscriptions[0];
  
  // Get tier limits
  const tier = await fetchFromTable(client, 'subscription_tiers', { id: subscription.tier_id });
  
  if (tier.length === 0) {
    throw new Error('Tier not found');
  }
  
  // Check if usage is within limits
  let withinLimit = true;
  let exceededLimit = false;
  
  // Update current usage counters
  const updateData: any = { updated_at: new Date().toISOString() };
  
  if (usage_type === 'api_request') {
    const newCount = subscription.current_ai_requests + usage_count;
    updateData.current_ai_requests = newCount;
    withinLimit = newCount <= tier[0].monthly_ai_requests;
    exceededLimit = newCount > tier[0].monthly_ai_requests;
  } else if (usage_type === 'deployment') {
    const newCount = subscription.current_agent_deployments + usage_count;
    updateData.current_agent_deployments = newCount;
    withinLimit = newCount <= tier[0].monthly_agent_deployments;
    exceededLimit = newCount > tier[0].monthly_agent_deployments;
  } else if (usage_type === 'marketplace_listing') {
    const newCount = subscription.current_marketplace_listings + usage_count;
    updateData.current_marketplace_listings = newCount;
    withinLimit = newCount <= tier[0].monthly_marketplace_listings;
    exceededLimit = newCount > tier[0].monthly_marketplace_listings;
  } else if (usage_type === 'validation') {
    const newCount = subscription.current_validations + usage_count;
    updateData.current_validations = newCount;
    withinLimit = newCount <= tier[0].max_concurrent_validations;
    exceededLimit = newCount > tier[0].max_concurrent_validations;
  }
  
  // Update subscription counters
  await updateTable(client, 'user_subscriptions', { id: subscription.id }, updateData);
  
  // Track usage
  const usage = await insertIntoTable(client, 'usage_tracking', {
    user_id,
    subscription_id: subscription.id,
    feature_key,
    usage_type,
    usage_count,
    ai_model_used,
    tokens_consumed,
    resource_id,
    resource_type,
    was_within_limit: withinLimit,
    exceeded_limit: exceededLimit,
    tracked_at: new Date().toISOString()
  });
  
  return {
    success: true,
    usage: usage[0],
    within_limit: withinLimit,
    exceeded_limit: exceededLimit,
    tier: tier[0],
    current_usage: updateData
  };
}

/**
 * Check feature access
 */
async function checkFeatureAccess(client: any, data: any): Promise<any> {
  const { user_id, feature_key } = data;
  
  // Get user subscription
  const subscriptions = await fetchFromTable(client, 'user_subscriptions', { 
    user_id,
    subscription_status: 'active'
  });
  
  if (subscriptions.length === 0) {
    return { success: true, has_access: false, reason: 'No active subscription' };
  }
  
  // Get tier
  const tier = await fetchFromTable(client, 'subscription_tiers', { id: subscriptions[0].tier_id });
  
  if (tier.length === 0) {
    return { success: true, has_access: false, reason: 'Tier not found' };
  }
  
  // Get feature
  const features = await fetchFromTable(client, 'premium_features', { feature_key });
  
  if (features.length === 0) {
    return { success: true, has_access: false, reason: 'Feature not found' };
  }
  
  const feature = features[0];
  const tierSlug = tier[0].tier_slug;
  
  // Check tier hierarchy
  const tierOrder = ['free', 'pro', 'business', 'enterprise'];
  const tierIndex = tierOrder.indexOf(tierSlug);
  const minTierIndex = tierOrder.indexOf(feature.minimum_tier_required);
  
  const hasAccess = tierIndex >= minTierIndex && feature.is_enabled;
  
  return {
    success: true,
    has_access: hasAccess,
    feature,
    tier: tier[0],
    reason: hasAccess ? 'Access granted' : `Requires ${feature.minimum_tier_required} tier or higher`
  };
}

/**
 * Get usage statistics
 */
async function getUsageStats(client: any, userId: string): Promise<any> {
  const subscriptions = await fetchFromTable(client, 'user_subscriptions', { 
    user_id: userId,
    subscription_status: 'active'
  });
  
  if (subscriptions.length === 0) {
    return { success: true, usage: [], message: 'No active subscription' };
  }
  
  const subscription = subscriptions[0];
  
  // Get tier limits
  const tier = await fetchFromTable(client, 'subscription_tiers', { id: subscription.tier_id });
  
  // Get usage breakdown
  const usage = await fetchFromTable(client, 'usage_tracking', { 
    subscription_id: subscription.id 
  });
  
  // Calculate usage by type
  const usageByType: any = {};
  usage.forEach((u: any) => {
    if (!usageByType[u.usage_type]) {
      usageByType[u.usage_type] = {
        total_count: 0,
        total_tokens: 0,
        requests: 0
      };
    }
    usageByType[u.usage_type].total_count += u.usage_count;
    usageByType[u.usage_type].total_tokens += u.tokens_consumed || 0;
    usageByType[u.usage_type].requests += 1;
  });
  
  // Calculate AI model usage
  const modelUsage: any = {};
  usage.forEach((u: any) => {
    if (u.ai_model_used) {
      if (!modelUsage[u.ai_model_used]) {
        modelUsage[u.ai_model_used] = {
          requests: 0,
          tokens: 0
        };
      }
      modelUsage[u.ai_model_used].requests += 1;
      modelUsage[u.ai_model_used].tokens += u.tokens_consumed || 0;
    }
  });
  
  return {
    success: true,
    subscription,
    tier: tier[0],
    current_usage: {
      ai_requests: subscription.current_ai_requests,
      agent_deployments: subscription.current_agent_deployments,
      marketplace_listings: subscription.current_marketplace_listings,
      validations: subscription.current_validations
    },
    limits: {
      ai_requests: tier[0].monthly_ai_requests,
      agent_deployments: tier[0].monthly_agent_deployments,
      marketplace_listings: tier[0].monthly_marketplace_listings,
      validations: tier[0].max_concurrent_validations
    },
    usage_by_type: usageByType,
    model_usage: modelUsage,
    period: {
      start: subscription.current_period_start,
      end: subscription.current_period_end
    }
  };
}

/**
 * Get billing history
 */
async function getBillingHistory(client: any, userId: string): Promise<any> {
  const billing = await fetchFromTable(client, 'billing_history', { user_id: userId });
  
  // Sort by date descending
  billing.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  
  // Calculate totals
  const totalPaid = billing
    .filter((b: any) => b.payment_status === 'succeeded')
    .reduce((sum: number, b: any) => sum + parseFloat(b.amount), 0);
  
  const totalRefunded = billing
    .filter((b: any) => b.payment_status === 'refunded')
    .reduce((sum: number, b: any) => sum + parseFloat(b.amount), 0);
  
  return {
    success: true,
    billing_history: billing,
    total_records: billing.length,
    total_paid: totalPaid,
    total_refunded: totalRefunded,
    net_paid: totalPaid - totalRefunded
  };
}

/**
 * Get all premium features
 */
async function getAllFeatures(client: any, data: any = {}): Promise<any> {
  const { category = null } = data;
  
  let filters: any = { is_enabled: true };
  if (category) {
    filters.feature_category = category;
  }
  
  const features = await fetchFromTable(client, 'premium_features', filters);
  
  // Group by category
  const byCategory: any = {};
  features.forEach((f: any) => {
    if (!byCategory[f.feature_category]) {
      byCategory[f.feature_category] = [];
    }
    byCategory[f.feature_category].push(f);
  });
  
  return {
    success: true,
    features,
    total: features.length,
    by_category: byCategory,
    categories: Object.keys(byCategory)
  };
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    // Parse request
    const { action, data }: ActionRequest = await req.json();
    
    // Create Supabase client
    const authHeader = req.headers.get('Authorization');
    const client = createSupabaseClient(authHeader);
    
    // Route to appropriate handler
    let result;
    
    switch (action) {
      case 'get_tiers':
        result = await getTiers(client);
        break;
      
      case 'get_tier_details':
        result = await getTierDetails(client, data.tier_slug);
        break;
      
      case 'get_user_subscription':
        result = await getUserSubscription(client, data.user_id);
        break;
      
      case 'create_subscription':
        result = await createSubscription(client, data);
        break;
      
      case 'cancel_subscription':
        result = await cancelSubscription(client, data);
        break;
      
      case 'track_usage':
        result = await trackUsage(client, data);
        break;
      
      case 'check_feature_access':
        result = await checkFeatureAccess(client, data);
        break;
      
      case 'get_usage_stats':
        result = await getUsageStats(client, data.user_id);
        break;
      
      case 'get_billing_history':
        result = await getBillingHistory(client, data.user_id);
        break;
      
      case 'get_all_features':
        result = await getAllFeatures(client, data);
        break;
      
      default:
        throw new Error(`Unknown action: ${action}`);
    }
    
    // Return success response
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
    
  } catch (error: any) {
    console.error('Error:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Internal server error'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
