// =====================================================
// Agent-as-a-Service (AaaS) API Marketplace
// =====================================================
// Comprehensive API marketplace for agent monetization
// Features:
// - API key generation and management
// - Usage tracking and billing
// - Rate limiting and quota management
// - Agent API discovery and documentation
// - Revenue sharing calculation
// =====================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

interface APIKey {
  id: string;
  developer_id: string;
  key_hash: string;
  monthly_quota: number;
  current_month_usage: number;
  is_active: boolean;
  allowed_endpoints: string[] | null;
}

interface RateLimitCheck {
  allowed: boolean;
  remaining: number;
  resetAt: string;
  message?: string;
}

// =====================================================
// Helper Functions
// =====================================================

/**
 * Generate a secure API key
 */
function generateAPIKey(prefix: string = 'sk_live_'): { key: string; hash: string; prefix: string } {
  const randomPart = crypto.randomUUID().replace(/-/g, '');
  const key = `${prefix}${randomPart}`;
  
  // Hash the key for storage (in production, use stronger hashing)
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  
  // Simple hash for demo (in production use crypto.subtle.digest)
  const hash = Array.from(data)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  
  return {
    key,
    hash: hash.substring(0, 64), // Truncate to 64 chars
    prefix: key.substring(0, 12)
  };
}

/**
 * Validate API key and check rate limits
 */
async function validateAPIKey(
  supabase: any,
  apiKey: string,
  endpointId?: string
): Promise<{ valid: boolean; apiKeyData?: APIKey; error?: string }> {
  // Hash the provided key
  const encoder = new TextEncoder();
  const data = encoder.encode(apiKey);
  const hash = Array.from(data)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .substring(0, 64);

  // Look up the key
  const { data: keyData, error } = await supabase
    .from('api_keys')
    .select('*')
    .eq('key_hash', hash)
    .eq('is_active', true)
    .single();

  if (error || !keyData) {
    return { valid: false, error: 'Invalid or inactive API key' };
  }

  // Check if key has expired
  if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
    return { valid: false, error: 'API key has expired' };
  }

  // Check monthly quota
  if (keyData.current_month_usage >= keyData.monthly_quota) {
    return { valid: false, error: 'Monthly quota exceeded' };
  }

  // Check endpoint permissions
  if (endpointId && keyData.allowed_endpoints) {
    if (!keyData.allowed_endpoints.includes(endpointId)) {
      return { valid: false, error: 'Access denied for this endpoint' };
    }
  }

  return { valid: true, apiKeyData: keyData };
}

/**
 * Check rate limits for an API key
 */
async function checkRateLimit(
  supabase: any,
  apiKeyId: string,
  endpointId: string
): Promise<RateLimitCheck> {
  // Get endpoint rate limits
  const { data: endpoint } = await supabase
    .from('api_endpoints')
    .select('rate_limit_per_minute, rate_limit_per_hour, rate_limit_per_day')
    .eq('id', endpointId)
    .single();

  if (!endpoint) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date().toISOString(),
      message: 'Endpoint not found'
    };
  }

  // Check usage in the last minute
  const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
  const { count: minuteCount } = await supabase
    .from('api_usage_logs')
    .select('*', { count: 'exact', head: true })
    .eq('api_key_id', apiKeyId)
    .eq('endpoint_id', endpointId)
    .gte('created_at', oneMinuteAgo);

  if ((minuteCount || 0) >= endpoint.rate_limit_per_minute) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(Date.now() + 60 * 1000).toISOString(),
      message: 'Rate limit exceeded (per minute)'
    };
  }

  return {
    allowed: true,
    remaining: endpoint.rate_limit_per_minute - (minuteCount || 0),
    resetAt: new Date(Date.now() + 60 * 1000).toISOString()
  };
}

/**
 * Log API usage for billing and analytics
 */
async function logAPIUsage(
  supabase: any,
  params: {
    apiKeyId: string;
    endpointId: string;
    developerId: string;
    requestMethod: string;
    requestPath: string;
    responseStatus: number;
    responseTimeMs: number;
    cost: number;
    ipAddress?: string;
    userAgent?: string;
  }
) {
  await supabase.from('api_usage_logs').insert({
    api_key_id: params.apiKeyId,
    endpoint_id: params.endpointId,
    developer_id: params.developerId,
    request_method: params.requestMethod,
    request_path: params.requestPath,
    response_status: params.responseStatus,
    response_time_ms: params.responseTimeMs,
    cost: params.cost,
    ip_address: params.ipAddress,
    user_agent: params.userAgent,
    is_billable: true
  });

  // Update API key usage counter
  await supabase
    .from('api_keys')
    .update({
      current_month_usage: supabase.raw('current_month_usage + 1'),
      last_used_at: new Date().toISOString()
    })
    .eq('id', params.apiKeyId);

  // Update endpoint stats
  await supabase
    .from('api_endpoints')
    .update({
      total_calls: supabase.raw('total_calls + 1'),
      total_revenue: supabase.raw(`total_revenue + ${params.cost}`)
    })
    .eq('id', params.endpointId);
}

// =====================================================
// Main Handler
// =====================================================

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    // =====================================================
    // ROUTE: Browse API Marketplace
    // =====================================================
    if (path.endsWith('/browse') && method === 'GET') {
      const category = url.searchParams.get('category');
      const search = url.searchParams.get('search');
      const sortBy = url.searchParams.get('sort') || 'popularity';

      let query = supabase
        .from('api_endpoints')
        .select('*, api_reviews(rating)')
        .eq('status', 'published');

      if (category) {
        query = query.eq('category', category);
      }

      if (search) {
        query = query.or(`api_name.ilike.%${search}%,description.ilike.%${search}%`);
      }

      // Sort
      if (sortBy === 'popularity') {
        query = query.order('total_calls', { ascending: false });
      } else if (sortBy === 'newest') {
        query = query.order('published_at', { ascending: false });
      } else if (sortBy === 'price_low') {
        query = query.order('price_per_call', { ascending: true });
      }

      const { data, error } = await query.limit(50);

      if (error) throw error;

      // Calculate average ratings
      const enrichedData = data.map((endpoint: any) => {
        const reviews = endpoint.api_reviews || [];
        const avgRating = reviews.length > 0
          ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
          : 0;
        
        return {
          ...endpoint,
          avg_rating: avgRating.toFixed(1),
          review_count: reviews.length
        };
      });

      return new Response(
        JSON.stringify({ data: enrichedData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: Get API Endpoint Details
    // =====================================================
    if (path.match(/\/endpoint\/[^/]+$/) && method === 'GET') {
      const endpointId = path.split('/').pop();

      const { data, error } = await supabase
        .from('api_endpoints')
        .select(`
          *,
          api_reviews(
            id,
            rating,
            title,
            review_text,
            helpful_count,
            created_at,
            developer_accounts(company_name)
          )
        `)
        .eq('id', endpointId)
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({ data }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: Generate API Key
    // =====================================================
    if (path.endsWith('/keys/generate') && method === 'POST') {
      const { developer_id, key_name, monthly_quota = 10000, allowed_endpoints } = await req.json();

      const { key, hash, prefix } = generateAPIKey();

      const { data, error } = await supabase
        .from('api_keys')
        .insert({
          developer_id,
          key_hash: hash,
          key_prefix: prefix,
          key_name,
          monthly_quota,
          allowed_endpoints,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({
          data: {
            ...data,
            api_key: key // Only returned once!
          },
          message: 'API key generated successfully. Please save it securely as it will not be shown again.'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: List Developer's API Keys
    // =====================================================
    if (path.endsWith('/keys') && method === 'GET') {
      const developerId = url.searchParams.get('developer_id');

      const { data, error } = await supabase
        .from('api_keys')
        .select('id, key_prefix, key_name, monthly_quota, current_month_usage, is_active, last_used_at, created_at')
        .eq('developer_id', developerId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return new Response(
        JSON.stringify({ data }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: Revoke API Key
    // =====================================================
    if (path.match(/\/keys\/[^/]+\/revoke$/) && method === 'POST') {
      const keyId = path.split('/')[path.split('/').length - 2];

      const { error } = await supabase
        .from('api_keys')
        .update({ is_active: false })
        .eq('id', keyId);

      if (error) throw error;

      return new Response(
        JSON.stringify({ message: 'API key revoked successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: Get Usage Analytics
    // =====================================================
    if (path.endsWith('/analytics/usage') && method === 'GET') {
      const developerId = url.searchParams.get('developer_id');
      const days = parseInt(url.searchParams.get('days') || '30');

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data, error } = await supabase
        .from('api_usage_logs')
        .select('endpoint_id, created_at, cost, response_status')
        .eq('developer_id', developerId)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Aggregate by day
      const dailyStats: { [key: string]: any } = {};
      data.forEach((log: any) => {
        const date = log.created_at.split('T')[0];
        if (!dailyStats[date]) {
          dailyStats[date] = { calls: 0, cost: 0, errors: 0 };
        }
        dailyStats[date].calls += 1;
        dailyStats[date].cost += parseFloat(log.cost || 0);
        if (log.response_status >= 400) {
          dailyStats[date].errors += 1;
        }
      });

      return new Response(
        JSON.stringify({
          data: {
            total_calls: data.length,
            total_cost: data.reduce((sum: number, log: any) => sum + parseFloat(log.cost || 0), 0),
            daily_stats: dailyStats
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: Get Revenue Shares (for API owners)
    // =====================================================
    if (path.endsWith('/revenue/shares') && method === 'GET') {
      const ownerId = url.searchParams.get('owner_id');

      const { data, error } = await supabase
        .from('revenue_shares')
        .select(`
          *,
          api_endpoints(api_name, endpoint_slug)
        `)
        .eq('owner_id', ownerId)
        .order('period_end', { ascending: false })
        .limit(12);

      if (error) throw error;

      const totalEarnings = data.reduce((sum: number, share: any) => 
        sum + parseFloat(share.owner_share_amount || 0), 0
      );

      return new Response(
        JSON.stringify({
          data: {
            shares: data,
            total_earnings: totalEarnings,
            pending_payout: data
              .filter((s: any) => s.payout_status === 'pending')
              .reduce((sum: number, s: any) => sum + parseFloat(s.owner_share_amount || 0), 0)
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: Calculate Revenue Shares (CRON job)
    // =====================================================
    if (path.endsWith('/revenue/calculate') && method === 'POST') {
      const { period_start, period_end } = await req.json();

      // Get all active endpoints
      const { data: endpoints } = await supabase
        .from('api_endpoints')
        .select('id, owner_id')
        .eq('status', 'published');

      for (const endpoint of endpoints || []) {
        // Calculate usage in period
        const { data: logs } = await supabase
          .from('api_usage_logs')
          .select('cost')
          .eq('endpoint_id', endpoint.id)
          .gte('created_at', period_start)
          .lte('created_at', period_end)
          .eq('is_billable', true);

        const grossRevenue = logs?.reduce((sum: number, log: any) => 
          sum + parseFloat(log.cost || 0), 0
        ) || 0;

        const totalCalls = logs?.length || 0;

        if (grossRevenue > 0) {
          // Create revenue share record
          await supabase.from('revenue_shares').insert({
            endpoint_id: endpoint.id,
            owner_id: endpoint.owner_id,
            period_start,
            period_end,
            total_calls: totalCalls,
            gross_revenue: grossRevenue,
            platform_fee_percentage: 30.00,
            payout_status: 'pending'
          });
        }
      }

      return new Response(
        JSON.stringify({ message: 'Revenue shares calculated successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // ROUTE: Publish Agent as API
    // =====================================================
    if (path.endsWith('/publish') && method === 'POST') {
      const body = await req.json();
      const {
        agent_id,
        owner_id,
        api_name,
        description,
        category,
        documentation,
        pricing_model,
        price_per_call
      } = body;

      // Generate endpoint slug
      const slug = api_name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      const { data, error } = await supabase
        .from('api_endpoints')
        .insert({
          agent_id,
          owner_id,
          endpoint_slug: slug,
          api_name,
          description,
          category,
          documentation,
          pricing_model,
          price_per_call,
          status: 'published',
          published_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({
          data,
          message: 'Agent published as API successfully'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =====================================================
    // Default: Return API info
    // =====================================================
    return new Response(
      JSON.stringify({
        service: 'Agent Marketplace API',
        version: '1.0.0',
        endpoints: {
          'GET /browse': 'Browse available APIs',
          'GET /endpoint/:id': 'Get API endpoint details',
          'POST /keys/generate': 'Generate API key',
          'GET /keys': 'List API keys',
          'POST /keys/:id/revoke': 'Revoke API key',
          'GET /analytics/usage': 'Get usage analytics',
          'GET /revenue/shares': 'Get revenue shares',
          'POST /revenue/calculate': 'Calculate revenue shares (CRON)',
          'POST /publish': 'Publish agent as API'
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({
        error: {
          code: 'MARKETPLACE_ERROR',
          message: error.message || 'An unexpected error occurred'
        }
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
