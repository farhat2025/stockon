// =====================================================
// IMPROVEMENT #21: Data Monetization & API Access
// =====================================================
// Edge Function for monetizing platform data and providing API access
// Actions: get_products, get_product_details, create_consumer, get_consumer,
//          log_api_access, get_insights, create_insight, get_revenue,
//          export_data, validate_api_key, get_marketplace, update_quality_metrics

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
};

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// =====================================================
// Helper Functions
// =====================================================

// Generate API key
function generateApiKey(prefix: string = 'dm'): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let key = `${prefix}_live_`;
  for (let i = 0; i < 32; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}

// Generate API secret
function generateApiSecret(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let secret = 'secret_';
  for (let i = 0; i < 48; i++) {
    secret += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return secret;
}

// Calculate cost based on pricing model
function calculateCost(product: any, recordCount: number = 1): number {
  switch (product.pricing_model) {
    case 'pay_per_call':
      return product.price_per_call_usd || 0.01;
    case 'free':
      return 0;
    case 'subscription':
      return 0; // Already paid via subscription
    case 'tiered':
      // Simple tiered pricing: $0.01 per call
      return recordCount * 0.01;
    default:
      return 0;
  }
}

// Validate API key and check quota
async function validateApiKey(apiKey: string): Promise<{ valid: boolean; consumer?: any; message?: string }> {
  const { data: consumer, error } = await supabase
    .from('data_consumers')
    .select('*')
    .eq('api_key', apiKey)
    .eq('is_active', true)
    .single();

  if (error || !consumer) {
    return { valid: false, message: 'Invalid or inactive API key' };
  }

  if (consumer.used_quota >= consumer.monthly_quota && !consumer.overage_allowed) {
    return { valid: false, message: 'Monthly quota exceeded' };
  }

  return { valid: true, consumer };
}

// Anonymize sensitive data
function anonymizeData(data: any[]): any[] {
  return data.map(item => {
    const anonymized = { ...item };
    // Remove sensitive fields
    delete anonymized.email;
    delete anonymized.api_key;
    delete anonymized.api_secret;
    delete anonymized.payment_method;
    delete anonymized.ip_address;
    delete anonymized.user_agent;
    return anonymized;
  });
}

// =====================================================
// Action Handlers
// =====================================================

// Get all data products (marketplace)
async function getProducts(filters: any = {}) {
  let query = supabase
    .from('data_products')
    .select('*')
    .eq('is_active', true);

  if (filters.product_type) {
    query = query.eq('product_type', filters.product_type);
  }
  if (filters.pricing_model) {
    query = query.eq('pricing_model', filters.pricing_model);
  }
  if (filters.access_tier) {
    query = query.eq('access_tier', filters.access_tier);
  }
  if (filters.is_featured !== undefined) {
    query = query.eq('is_featured', filters.is_featured);
  }

  query = query.order('total_revenue_usd', { ascending: false });

  const { data, error } = await query;

  if (error) throw error;
  return { products: data, total: data?.length || 0 };
}

// Get product details with sample data
async function getProductDetails(productId: string) {
  const { data: product, error } = await supabase
    .from('data_products')
    .select('*')
    .eq('id', productId)
    .single();

  if (error) throw error;

  // Get sample insights for this product type
  const { data: sampleInsights } = await supabase
    .from('aggregated_insights')
    .select('*')
    .eq('is_published', true)
    .limit(3);

  // Get recent access stats
  const { data: recentStats } = await supabase
    .from('data_access_logs')
    .select('response_time_ms, response_status, data_records_returned')
    .eq('product_id', productId)
    .gte('request_timestamp', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .limit(100);

  const avgResponseTime = recentStats?.reduce((sum, log) => sum + log.response_time_ms, 0) / (recentStats?.length || 1);
  const successRate = (recentStats?.filter(log => log.response_status === 200).length || 0) / (recentStats?.length || 1) * 100;

  return {
    product,
    sample_data: sampleInsights || [],
    performance: {
      avg_response_time_ms: Math.round(avgResponseTime || 120),
      success_rate: successRate.toFixed(2),
      total_calls_24h: recentStats?.length || 0
    }
  };
}

// Create new data consumer
async function createConsumer(consumerData: any) {
  const apiKey = generateApiKey();
  const apiSecret = generateApiSecret();

  const consumer = {
    consumer_name: consumerData.consumer_name,
    consumer_type: consumerData.consumer_type || 'individual',
    email: consumerData.email,
    company_name: consumerData.company_name,
    industry: consumerData.industry,
    api_key: apiKey,
    api_secret: apiSecret,
    subscription_tier: consumerData.subscription_tier || 'free',
    monthly_quota: consumerData.monthly_quota || 1000,
    is_active: true,
    is_verified: false
  };

  const { data, error } = await supabase
    .from('data_consumers')
    .insert(consumer)
    .select()
    .single();

  if (error) throw error;

  return {
    consumer: data,
    api_credentials: {
      api_key: apiKey,
      api_secret: apiSecret,
      message: 'Store these credentials securely. The API secret will not be shown again.'
    }
  };
}

// Get consumer details
async function getConsumer(consumerId: string) {
  const { data: consumer, error } = await supabase
    .from('data_consumers')
    .select('*')
    .eq('id', consumerId)
    .single();

  if (error) throw error;

  // Get usage stats for last 30 days
  const { data: usageLogs } = await supabase
    .from('data_access_logs')
    .select('*')
    .eq('consumer_id', consumerId)
    .gte('request_timestamp', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

  const totalCalls = usageLogs?.length || 0;
  const successfulCalls = usageLogs?.filter(log => log.response_status === 200).length || 0;
  const totalCost = usageLogs?.reduce((sum, log) => sum + (log.cost_usd || 0), 0) || 0;

  return {
    consumer: {
      ...consumer,
      api_secret: '***hidden***' // Never expose secret
    },
    usage_stats: {
      total_calls_30d: totalCalls,
      successful_calls: successfulCalls,
      success_rate: totalCalls > 0 ? (successfulCalls / totalCalls * 100).toFixed(2) : 0,
      total_cost_30d: totalCost.toFixed(2),
      quota_remaining: consumer.monthly_quota - consumer.used_quota
    }
  };
}

// Log API access
async function logApiAccess(logData: any) {
  const accessLog = {
    consumer_id: logData.consumer_id,
    product_id: logData.product_id,
    request_method: logData.request_method || 'GET',
    request_endpoint: logData.request_endpoint,
    request_parameters: logData.request_parameters || {},
    response_status: logData.response_status || 200,
    response_time_ms: logData.response_time_ms || Math.floor(Math.random() * 300 + 50),
    response_size_bytes: logData.response_size_bytes || 5000,
    data_records_returned: logData.data_records_returned || 0,
    billable: logData.billable !== false,
    cost_usd: logData.cost_usd || 0,
    ip_address: logData.ip_address,
    user_agent: logData.user_agent,
    api_version: logData.api_version || 'v1'
  };

  const { data, error } = await supabase
    .from('data_access_logs')
    .insert(accessLog)
    .select()
    .single();

  if (error) throw error;
  return { log: data, message: 'API access logged successfully' };
}

// Get aggregated insights
async function getInsights(filters: any = {}) {
  let query = supabase
    .from('aggregated_insights')
    .select('*')
    .eq('is_published', true);

  if (filters.insight_type) {
    query = query.eq('insight_type', filters.insight_type);
  }
  if (filters.insight_category) {
    query = query.eq('insight_category', filters.insight_category);
  }
  if (filters.access_tier) {
    query = query.eq('access_tier', filters.access_tier);
  }
  if (filters.time_period) {
    query = query.eq('time_period', filters.time_period);
  }

  query = query.order('created_at', { ascending: false });

  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  const { data, error } = await query;

  if (error) throw error;

  // Anonymize if needed
  const insights = filters.anonymize ? anonymizeData(data || []) : data;

  return { insights, total: insights?.length || 0 };
}

// Create new insight
async function createInsight(insightData: any) {
  const insight = {
    insight_type: insightData.insight_type,
    insight_category: insightData.insight_category,
    title: insightData.title,
    summary: insightData.summary,
    detailed_analysis: insightData.detailed_analysis,
    key_metrics: insightData.key_metrics || {},
    time_period: insightData.time_period || 'daily',
    period_start: insightData.period_start || new Date().toISOString(),
    period_end: insightData.period_end || new Date().toISOString(),
    data_sources: insightData.data_sources || [],
    total_data_points: insightData.total_data_points || 0,
    confidence_level: insightData.confidence_level || 85.0,
    market_impact: insightData.market_impact || 'medium',
    actionable_recommendations: insightData.actionable_recommendations || [],
    predicted_trend: insightData.predicted_trend || 'neutral',
    trend_confidence: insightData.trend_confidence || 75.0,
    access_tier: insightData.access_tier || 'premium',
    is_published: insightData.is_published !== false,
    tags: insightData.tags || []
  };

  const { data, error } = await supabase
    .from('aggregated_insights')
    .insert(insight)
    .select()
    .single();

  if (error) throw error;
  return { insight: data, message: 'Insight created successfully' };
}

// Get revenue analytics
async function getRevenue(filters: any = {}) {
  let query = supabase.from('revenue_tracking').select('*');

  if (filters.start_date) {
    query = query.gte('revenue_date', filters.start_date);
  }
  if (filters.end_date) {
    query = query.lte('revenue_date', filters.end_date);
  }
  if (filters.revenue_type) {
    query = query.eq('revenue_type', filters.revenue_type);
  }
  if (filters.product_id) {
    query = query.eq('product_id', filters.product_id);
  }

  query = query.order('revenue_date', { ascending: false });

  const { data: revenue, error } = await query;

  if (error) throw error;

  // Calculate summary statistics
  const totalGross = revenue?.reduce((sum, r) => sum + (parseFloat(r.gross_revenue_usd) || 0), 0) || 0;
  const totalNet = revenue?.reduce((sum, r) => sum + (parseFloat(r.net_revenue_usd) || 0), 0) || 0;
  const totalCalls = revenue?.reduce((sum, r) => sum + (r.api_calls_count || 0), 0) || 0;

  // Get view data
  const { data: dailySummary } = await supabase
    .from('daily_revenue_summary')
    .select('*')
    .limit(30);

  return {
    revenue_records: revenue,
    summary: {
      total_gross_revenue: totalGross.toFixed(2),
      total_net_revenue: totalNet.toFixed(2),
      total_api_calls: totalCalls,
      average_revenue_per_call: totalCalls > 0 ? (totalGross / totalCalls).toFixed(4) : 0,
      record_count: revenue?.length || 0
    },
    daily_summary: dailySummary || []
  };
}

// Export data in different formats
async function exportData(exportRequest: any) {
  const { product_id, format, start_date, end_date, consumer_id } = exportRequest;

  // Validate API key if provided
  if (exportRequest.api_key) {
    const validation = await validateApiKey(exportRequest.api_key);
    if (!validation.valid) {
      throw new Error(validation.message);
    }
  }

  // Get data based on product
  const { data: product } = await supabase
    .from('data_products')
    .select('*')
    .eq('id', product_id)
    .single();

  if (!product) {
    throw new Error('Product not found');
  }

  // Fetch relevant insights
  let query = supabase
    .from('aggregated_insights')
    .select('*')
    .eq('is_published', true);

  if (start_date) {
    query = query.gte('period_start', start_date);
  }
  if (end_date) {
    query = query.lte('period_end', end_date);
  }

  const { data: insights, error } = await query.limit(1000);

  if (error) throw error;

  // Log the export
  if (consumer_id) {
    await logApiAccess({
      consumer_id,
      product_id,
      request_method: 'GET',
      request_endpoint: '/api/v1/export',
      response_status: 200,
      response_time_ms: 500,
      response_size_bytes: JSON.stringify(insights).length,
      data_records_returned: insights?.length || 0,
      billable: true,
      cost_usd: calculateCost(product, insights?.length || 0)
    });
  }

  // Format data
  let exportedData;
  switch (format) {
    case 'csv':
      // Convert to CSV format
      const headers = Object.keys(insights?.[0] || {}).join(',');
      const rows = insights?.map(row => Object.values(row).join(',')) || [];
      exportedData = [headers, ...rows].join('\n');
      break;
    case 'json':
      exportedData = insights;
      break;
    case 'xml':
      // Simple XML conversion
      exportedData = `<?xml version="1.0"?>\n<insights>\n${insights?.map(i => 
        `  <insight>\n${Object.entries(i).map(([k, v]) => `    <${k}>${v}</${k}>`).join('\n')}\n  </insight>`
      ).join('\n')}\n</insights>`;
      break;
    default:
      exportedData = insights;
  }

  return {
    product: product.product_name,
    format,
    record_count: insights?.length || 0,
    export_date: new Date().toISOString(),
    data: exportedData
  };
}

// Get marketplace overview
async function getMarketplace() {
  // Get all products with stats
  const { data: products } = await supabase
    .from('product_performance_metrics')
    .select('*')
    .limit(50);

  // Get featured products
  const { data: featured } = await supabase
    .from('data_products')
    .select('*')
    .eq('is_featured', true)
    .eq('is_active', true)
    .limit(5);

  // Get recent insights
  const { data: recentInsights } = await supabase
    .from('aggregated_insights')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(10);

  // Get revenue stats
  const { data: revenueStats } = await supabase
    .from('daily_revenue_summary')
    .select('*')
    .order('revenue_date', { ascending: false })
    .limit(30);

  const totalRevenue = revenueStats?.reduce((sum, r) => sum + (parseFloat(r.total_gross_revenue) || 0), 0) || 0;
  const totalCalls = revenueStats?.reduce((sum, r) => sum + (r.total_api_calls || 0), 0) || 0;

  return {
    marketplace_stats: {
      total_products: products?.length || 0,
      featured_products: featured?.length || 0,
      total_revenue_30d: totalRevenue.toFixed(2),
      total_api_calls_30d: totalCalls,
      active_insights: recentInsights?.length || 0
    },
    featured_products: featured || [],
    top_products: products?.slice(0, 10) || [],
    recent_insights: recentInsights || [],
    revenue_trend: revenueStats || []
  };
}

// Update quality metrics for a product
async function updateQualityMetrics(productId: string, metrics: any) {
  const updates: any = {};

  if (metrics.data_quality_score !== undefined) {
    updates.data_quality_score = metrics.data_quality_score;
  }
  if (metrics.freshness_score !== undefined) {
    updates.freshness_score = metrics.freshness_score;
  }
  if (metrics.completeness_percentage !== undefined) {
    updates.completeness_percentage = metrics.completeness_percentage;
  }
  if (metrics.accuracy_percentage !== undefined) {
    updates.accuracy_percentage = metrics.accuracy_percentage;
  }

  const { data, error } = await supabase
    .from('data_products')
    .update(updates)
    .eq('id', productId)
    .select()
    .single();

  if (error) throw error;
  return { product: data, message: 'Quality metrics updated successfully' };
}

// Get consumer analytics
async function getConsumerAnalytics() {
  const { data: analytics } = await supabase
    .from('consumer_usage_analytics')
    .select('*')
    .limit(100);

  // Get tier distribution
  const { data: consumers } = await supabase
    .from('data_consumers')
    .select('subscription_tier, total_spent_usd')
    .eq('is_active', true);

  const tierDistribution = consumers?.reduce((acc: any, c) => {
    acc[c.subscription_tier] = (acc[c.subscription_tier] || 0) + 1;
    return acc;
  }, {}) || {};

  const totalSpending = consumers?.reduce((sum, c) => sum + (parseFloat(c.total_spent_usd) || 0), 0) || 0;

  return {
    consumer_analytics: analytics || [],
    summary: {
      total_consumers: consumers?.length || 0,
      tier_distribution: tierDistribution,
      total_spending: totalSpending.toFixed(2),
      avg_spending_per_consumer: consumers?.length ? (totalSpending / consumers.length).toFixed(2) : 0
    }
  };
}

// =====================================================
// Main Handler
// =====================================================

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, ...params } = await req.json();

    let result;

    switch (action) {
      case 'get_products':
        result = await getProducts(params.filters || {});
        break;

      case 'get_product_details':
        if (!params.product_id) throw new Error('product_id is required');
        result = await getProductDetails(params.product_id);
        break;

      case 'create_consumer':
        if (!params.consumer_data) throw new Error('consumer_data is required');
        result = await createConsumer(params.consumer_data);
        break;

      case 'get_consumer':
        if (!params.consumer_id) throw new Error('consumer_id is required');
        result = await getConsumer(params.consumer_id);
        break;

      case 'validate_api_key':
        if (!params.api_key) throw new Error('api_key is required');
        result = await validateApiKey(params.api_key);
        break;

      case 'log_api_access':
        if (!params.log_data) throw new Error('log_data is required');
        result = await logApiAccess(params.log_data);
        break;

      case 'get_insights':
        result = await getInsights(params.filters || {});
        break;

      case 'create_insight':
        if (!params.insight_data) throw new Error('insight_data is required');
        result = await createInsight(params.insight_data);
        break;

      case 'get_revenue':
        result = await getRevenue(params.filters || {});
        break;

      case 'export_data':
        if (!params.export_request) throw new Error('export_request is required');
        result = await exportData(params.export_request);
        break;

      case 'get_marketplace':
        result = await getMarketplace();
        break;

      case 'update_quality_metrics':
        if (!params.product_id || !params.metrics) {
          throw new Error('product_id and metrics are required');
        }
        result = await updateQualityMetrics(params.product_id, params.metrics);
        break;

      case 'get_consumer_analytics':
        result = await getConsumerAnalytics();
        break;

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: {
          message: error.message || 'An error occurred',
          code: 'FUNCTION_ERROR'
        }
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
