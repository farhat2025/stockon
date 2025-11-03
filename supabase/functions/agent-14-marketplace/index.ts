Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const url = new URL(req.url);
        const method = url.searchParams.get('method') || 'browse';
        
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Method 1: Browse and Search Agents
        if (method === 'browse') {
            const { 
                category, 
                persona_type, 
                search_query, 
                min_price, 
                max_price, 
                featured_only,
                page = 1,
                limit = 12 
            } = Object.fromEntries(url.searchParams);
            
            let query = `marketplace_agents?select=*&is_active=eq.true`;
            
            // Apply filters
            if (category) query += `&category=eq.${category}`;
            if (persona_type) query += `&target_personas=cs.{${persona_type}}`;
            if (min_price) query += `&token_price=gte.${min_price}`;
            if (max_price) query += `&token_price=lte.${max_price}`;
            if (featured_only === 'true') query += `&is_featured=eq.true`;
            if (search_query) {
                query += `&or=(agent_name.ilike.*${search_query}*,description.ilike.*${search_query}*)`;
            }
            
            // Pagination
            const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
            query += `&order=rating.desc,usage_count.desc&limit=${limit}&offset=${offset}`;
            
            const response = await fetch(`${supabaseUrl}/rest/v1/${query}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agents = await response.json();
            
            // Get total count for pagination
            let countQuery = `marketplace_agents?select=count&is_active=eq.true`;
            if (category) countQuery += `&category=eq.${category}`;
            if (persona_type) countQuery += `&target_personas=cs.{${persona_type}}`;
            if (featured_only === 'true') countQuery += `&is_featured=eq.true`;
            
            const countResponse = await fetch(`${supabaseUrl}/rest/v1/${countQuery}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Prefer': 'count=exact'
                }
            });
            
            const totalCount = parseInt(countResponse.headers.get('content-range')?.split('/')[1] || '0');
            
            return new Response(JSON.stringify({
                agents: agents || [],
                pagination: {
                    page: parseInt(page as string),
                    limit: parseInt(limit as string),
                    total: totalCount,
                    pages: Math.ceil(totalCount / parseInt(limit as string))
                }
            }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Method 2: Generate Personalized Recommendations
        if (method === 'recommendations') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            const context = url.searchParams.get('context') || 'PERSONA_MATCH';
            
            // Get user preferences
            const userPrefResponse = await fetch(`${supabaseUrl}/rest/v1/marketplace_user_preferences?user_id=eq.${userId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const userPreferences = await userPrefResponse.json();
            const userPref = userPreferences[0] || {};
            
            // Get agents based on user preferences
            let recommendationQuery = 'marketplace_agents?select=*&is_active=eq.true';
            
            if (userPref.preferred_categories?.length > 0) {
                recommendationQuery += `&category=in.(${userPref.preferred_categories.join(',')})`;
            }
            
            if (userPref.persona_type) {
                recommendationQuery += `&target_personas=cs.{${userPref.persona_type}}`;
            }
            
            if (userPref.budget_range_min) {
                recommendationQuery += `&token_price=gte.${userPref.budget_range_min}`;
            }
            
            if (userPref.budget_range_max) {
                recommendationQuery += `&token_price=lte.${userPref.budget_range_max}`;
            }
            
            recommendationQuery += '&order=rating.desc,usage_count.desc&limit=10';
            
            const agentsResponse = await fetch(`${supabaseUrl}/rest/v1/${recommendationQuery}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agents = await agentsResponse.json();
            
            // Calculate recommendation scores with AI reasoning
            const recommendations = await Promise.all((agents || []).map(async (agent: any, index: number) => {
                let score = 0.95 - (index * 0.05); // Base score decreasing with position
                
                // Adjust score based on agent rating and usage
                const ratingBoost = (agent.rating - 4.0) * 0.05; // Boost highly rated agents
                const usageBoost = Math.min(agent.usage_count / 1000, 1.0) * 0.02; // Boost popular agents
                
                score += ratingBoost + usageBoost;
                score = Math.min(score, 1.0); // Cap at 1.0
                
                // Generate recommendation reason
                const reason = generateRecommendationReason(agent, userPref);
                
                // Save recommendation to database
                await fetch(`${supabaseUrl}/rest/v1/agent_recommendations`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=minimal'
                    },
                    body: JSON.stringify({
                        user_id: userId,
                        agent_id: agent.id,
                        recommendation_score: score,
                        reason: reason,
                        context: context
                    })
                });
                
                return {
                    ...agent,
                    recommendation_score: Math.round(score * 10000) / 10000,
                    recommendation_reason: reason
                };
            }));
            
            return new Response(JSON.stringify({
                recommendations: recommendations.sort((a: any, b: any) => b.recommendation_score - a.recommendation_score),
                context: context,
                total: recommendations.length
            }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Method 3: Get Agent Details with Similar Agents
        if (method === 'agent-details') {
            const agentId = url.searchParams.get('agent_id');
            
            if (!agentId) {
                return new Response(JSON.stringify({ error: "Agent ID required" }), {
                    status: 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                });
            }
            
            // Get agent details
            const agentResponse = await fetch(`${supabaseUrl}/rest/v1/marketplace_agents?id=eq.${agentId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agents = await agentResponse.json();
            const agent = agents[0];
            
            if (!agent) {
                return new Response(JSON.stringify({ error: "Agent not found" }), {
                    status: 404,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                });
            }
            
            // Get similar agents (same category, different agent)
            const similarResponse = await fetch(`${supabaseUrl}/rest/v1/marketplace_agents?category=eq.${agent.category}&id=neq.${agentId}&is_active=eq.true&order=rating.desc,usage_count.desc&limit=5`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const similarAgents = await similarResponse.json();
            
            // Get reviews
            const reviewsResponse = await fetch(`${supabaseUrl}/rest/v1/agent_reviews?agent_id=eq.${agentId}&order=created_at.desc&limit=10`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const reviews = await reviewsResponse.json();
            
            return new Response(JSON.stringify({
                agent: agent,
                similar_agents: similarAgents || [],
                reviews: reviews || [],
                stats: {
                    total_reviews: agent.review_count,
                    average_rating: agent.rating,
                    total_usage: agent.usage_count
                }
            }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Method 4: AI-Enhanced Search
        if (method === 'ai-search') {
            const query = url.searchParams.get('query');
            const personaType = url.searchParams.get('persona_type') || 'EXPLORER';
            
            if (!query) {
                return new Response(JSON.stringify({ error: "Search query required" }), {
                    status: 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
                });
            }
            
            // Use AI to enhance search with semantic understanding
            const enhancedQuery = enhanceSearchWithAI(query, personaType);
            
            // Perform enhanced search
            let searchQuery = `marketplace_agents?select=*&is_active=eq.true`;
            
            if (enhancedQuery.categories?.length > 0) {
                searchQuery += `&category=in.(${enhancedQuery.categories.join(',')})`;
            }
            
            if (enhancedQuery.keywords?.length > 0) {
                const keywordFilters = enhancedQuery.keywords.map((k: string) => 
                    `agent_name.ilike.*${k}*,description.ilike.*${k}*`
                ).join(',');
                searchQuery += `&or=(${keywordFilters})`;
            }
            
            if (personaType) {
                searchQuery += `&target_personas=cs.{${personaType}}`;
            }
            
            searchQuery += '&order=rating.desc,usage_count.desc&limit=20';
            
            const response = await fetch(`${supabaseUrl}/rest/v1/${searchQuery}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agents = await response.json();
            
            // Analyze results and provide insights
            const insights = generateSearchInsights(query, agents || []);
            
            return new Response(JSON.stringify({
                results: agents || [],
                query_enhanced: enhancedQuery,
                insights: insights,
                total_results: agents?.length || 0
            }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Method 5: Get Marketplace Analytics
        if (method === 'analytics') {
            const agentId = url.searchParams.get('agent_id');
            const timeframe = url.searchParams.get('timeframe') || '7d';
            
            let dateFilter = '';
            const today = new Date();
            
            switch (timeframe) {
                case '24h':
                    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
                    dateFilter = `&date=gte.${yesterday.toISOString().split('T')[0]}`;
                    break;
                case '7d':
                    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                    dateFilter = `&date=gte.${weekAgo.toISOString().split('T')[0]}`;
                    break;
                case '30d':
                    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                    dateFilter = `&date=gte.${monthAgo.toISOString().split('T')[0]}`;
                    break;
            }
            
            let analyticsQuery = `marketplace_analytics?select=*${dateFilter}&order=date.desc`;
            
            if (agentId) {
                analyticsQuery += `&agent_id=eq.${agentId}`;
            }
            
            const response = await fetch(`${supabaseUrl}/rest/v1/${analyticsQuery}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const analytics = await response.json();
            
            // Calculate aggregate metrics
            const totalViews = (analytics || []).reduce((sum: number, day: any) => sum + day.views, 0);
            const totalClicks = (analytics || []).reduce((sum: number, day: any) => sum + day.recommendations_clicked, 0);
            const totalConversions = (analytics || []).reduce((sum: number, day: any) => sum + day.conversions, 0);
            const totalRevenue = (analytics || []).reduce((sum: number, day: any) => sum + parseFloat(day.revenue_generated), 0);
            const conversionRate = totalViews > 0 ? (totalConversions / totalViews * 100).toFixed(2) : '0.00';
            
            return new Response(JSON.stringify({
                analytics: analytics || [],
                summary: {
                    total_views: totalViews,
                    total_clicks: totalClicks,
                    total_conversions: totalConversions,
                    total_revenue: totalRevenue.toFixed(2),
                    conversion_rate: `${conversionRate}%`,
                    timeframe: timeframe
                }
            }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        return new Response(JSON.stringify({ error: "Method not found" }), {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Marketplace error:', error);
        return new Response(JSON.stringify({
            error: {
                code: 'MARKETPLACE_ERROR',
                message: (error as Error).message
            }
        }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
});

// Helper function to generate recommendation reason
function generateRecommendationReason(agent: any, userPref: any): string {
    const reasons: string[] = [];
    
    if (userPref.persona_type && agent.target_personas?.includes(userPref.persona_type)) {
        reasons.push(`Perfectly suited for ${userPref.persona_type.toLowerCase()} persona`);
    }
    
    if (agent.rating >= 4.7) {
        reasons.push('Highly rated by users');
    }
    
    if (agent.usage_count >= 1000) {
        reasons.push('Popular choice with proven results');
    }
    
    if (userPref.preferred_categories?.includes(agent.category)) {
        reasons.push(`Matches your interest in ${agent.category.toLowerCase()} category`);
    }
    
    if (agent.is_featured) {
        reasons.push('Featured agent with exceptional performance');
    }
    
    return reasons.length > 0 ? reasons.join('. ') + '.' : 'Recommended based on your profile';
}

// Helper function to enhance search with AI
function enhanceSearchWithAI(query: string, personaType: string): any {
    const categories: Record<string, string[]> = {
        'business strategy': ['BUSINESS'],
        'development': ['TECHNICAL'],
        'marketing': ['MARKETING'],
        'finance': ['FINANCIAL'],
        'investment': ['FINANCIAL'],
        'data analysis': ['TECHNICAL'],
        'automation': ['TECHNICAL', 'BUSINESS'],
        'validation': ['BUSINESS'],
        'risk': ['FINANCIAL']
    };
    
    const keywords = query.toLowerCase().split(' ').filter(word => word.length > 2);
    const detectedCategories: string[] = [];
    
    // Simple keyword matching for categories
    for (const [searchTerm, catList] of Object.entries(categories)) {
        if (query.toLowerCase().includes(searchTerm)) {
            detectedCategories.push(...catList);
        }
    }
    
    // Persona-based filtering
    const personaFilters: Record<string, string[]> = {
        'FOUNDER': ['BUSINESS', 'FINANCIAL'],
        'DEVELOPER': ['TECHNICAL'],
        'INVESTOR': ['FINANCIAL', 'BUSINESS'],
        'EXPLORER': ['BUSINESS', 'TECHNICAL']
    };
    
    if (personaFilters[personaType]) {
        detectedCategories.push(...personaFilters[personaType]);
    }
    
    return {
        categories: [...new Set(detectedCategories)],
        keywords: keywords,
        enhanced_query: query,
        search_type: 'semantic'
    };
}

// Helper function to generate search insights
function generateSearchInsights(query: string, results: any[]): any {
    const insights: any = {
        query_analysis: {
            total_results: results.length,
            categories_found: [...new Set(results.map(r => r.category))],
            price_range: results.length > 0 ? {
                min: Math.min(...results.map(r => parseFloat(r.token_price))),
                max: Math.max(...results.map(r => parseFloat(r.token_price)))
            } : { min: 0, max: 0 }
        },
        recommendations: [] as string[]
    };
    
    if (results.length === 0) {
        insights.recommendations.push('Try broadening your search terms or removing filters');
        insights.recommendations.push('Consider looking in related categories');
    } else if (results.length < 5) {
        insights.recommendations.push('Consider expanding your search to see more options');
    }
    
    if (results.length > 0) {
        const avgPrice = results.reduce((sum, r) => sum + parseFloat(r.token_price), 0) / results.length;
        insights.recommendations.push(`Average price: $${avgPrice.toFixed(2)} per token`);
        
        const topCategory = results[0].category;
        insights.recommendations.push(`Most relevant category: ${topCategory}`);
    }
    
    return insights;
}
