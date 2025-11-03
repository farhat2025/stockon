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
        const { order_type, pair_symbol, amount, price, user_id } = await req.json();

        if (!order_type || !pair_symbol || !amount || !price) {
            throw new Error('order_type, pair_symbol, amount, and price are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Create market maker order
        const orderData = {
            order_id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            agent_id: 5,
            order_type: order_type.toUpperCase(),
            pair_symbol: pair_symbol.toUpperCase(),
            amount: parseFloat(amount),
            price: parseFloat(price),
            status: 'PENDING',
            liquidity_provider_id: user_id || null
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/market_maker_orders`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(orderData)
        });

        if (!response.ok) {
            throw new Error('Failed to create market maker order');
        }

        const order = await response.json();

        // Calculate market impact and liquidity metrics
        const marketImpact = order_type === 'BUY' ? 
            (amount / 1000000) * 0.1 : // Small impact for buy orders
            (amount / 1000000) * 0.15; // Slightly higher for sell orders

        const liquidityScore = Math.max(0, 100 - (marketImpact * 100));

        const result = {
            order_id: order[0].order_id,
            order_status: order[0].status,
            market_impact: parseFloat(marketImpact.toFixed(6)),
            liquidity_score: parseFloat(liquidityScore.toFixed(2)),
            estimated_fill_time: marketImpact < 0.05 ? '1-2 minutes' : '3-5 minutes',
            slippage_estimate: parseFloat((marketImpact * 100).toFixed(3)),
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #5 Market Maker error:', error);

        const errorResponse = {
            error: {
                code: 'MARKET_MAKER_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});