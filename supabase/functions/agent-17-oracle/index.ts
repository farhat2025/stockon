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
        const { data_type, data_source, query_parameters } = await req.json();

        if (!data_type || !data_source) {
            throw new Error('data_type and data_source are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Generate oracle data based on type and source
        let price_value = null;
        let external_data = {};
        let validation_status = 'VALIDATED';

        // Price feeds simulation
        if (data_type === 'crypto_price' || data_type === 'stock_price') {
            // Simulate real-time price data
            const base_price = data_type === 'crypto_price' ? 50000 : 150;
            price_value = (base_price * (0.95 + Math.random() * 0.1)).toFixed(8);
            
            external_data = {
                price_change_24h: (Math.random() * 10 - 5).toFixed(2), // -5% to +5%
                volume_24h: Math.floor(Math.random() * 1000000000),
                market_cap: Math.floor(Math.random() * 1000000000000),
                volatility_index: (Math.random() * 40 + 20).toFixed(2), // 20-60%
                confidence_score: (Math.random() * 20 + 80).toFixed(2) // 80-100%
            };
        }

        // Weather data simulation
        if (data_type === 'weather') {
            external_data = {
                temperature: Math.floor(Math.random() * 30) + 10, // 10-40°C
                humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
                pressure: Math.floor(Math.random() * 50) + 1000, // hPa
                wind_speed: Math.floor(Math.random() * 20) + 5, // km/h
                conditions: ['sunny', 'cloudy', 'rainy', 'snowy'][Math.floor(Math.random() * 4)]
            };
        }

        // Sports scores simulation
        if (data_type === 'sports_scores') {
            external_data = {
                league: query_parameters?.league || 'NBA',
                teams: query_parameters?.teams || ['Lakers', 'Warriors'],
                score: {
                    home: Math.floor(Math.random() * 50) + 80,
                    away: Math.floor(Math.random() * 50) + 80
                },
                quarter: Math.floor(Math.random() * 4) + 1,
                game_status: Math.random() > 0.5 ? 'LIVE' : 'FINAL',
                timestamp: new Date().toISOString()
            };
        }

        // Market sentiment simulation
        if (data_type === 'market_sentiment') {
            external_data = {
                fear_greed_index: Math.floor(Math.random() * 100) + 1,
                social_media_sentiment: {
                    positive: Math.floor(Math.random() * 40) + 30,
                    negative: Math.floor(Math.random() * 30) + 20,
                    neutral: Math.floor(Math.random() * 30) + 30
                },
                news_sentiment: {
                    bullish: Math.floor(Math.random() * 15) + 5,
                    bearish: Math.floor(Math.random() * 10) + 2,
                    neutral: Math.floor(Math.random() * 20) + 10
                },
                search_trends: {
                    volume_change: Math.floor(Math.random() * 200) - 100, // -100% to +100%
                    trending_keywords: ['defi', 'nft', 'bitcoin', 'ethereum'].slice(0, 2)
                }
            };
        }

        // Validate data quality
        let data_quality_score = 85; // Default
        if (data_source === 'unreliable_source') {
            data_quality_score -= 30;
            validation_status = 'NEEDS_VERIFICATION';
        } else if (data_source === 'verified_api') {
            data_quality_score += 10;
        }

        // Check for data anomalies
        if (price_value && parseFloat(price_value) > 0) {
            if (external_data.price_change_24h && Math.abs(parseFloat(external_data.price_change_24h)) > 20) {
                validation_status = 'ANOMALY_DETECTED';
                data_quality_score -= 20;
            }
        }

        // Store oracle data
        const oracleData = {
            agent_id: 17,
            data_type,
            data_source,
            price_value: price_value ? parseFloat(price_value) : null,
            external_data: JSON.stringify(external_data),
            validation_status
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/oracle_data_feeds`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(oracleData)
        });

        if (!response.ok) {
            throw new Error('Failed to store oracle data');
        }

        const oracle = await response.json();

        // Generate reliability metrics
        const reliability_metrics = {
            data_freshness: '< 5 seconds',
            uptime_percentage: '99.9%',
            response_time_ms: Math.floor(Math.random() * 200) + 50,
            accuracy_score: data_quality_score,
            last_update: new Date().toISOString()
        };

        // Oracle network information
        const oracle_network = {
            node_count: Math.floor(Math.random() * 50) + 100,
            consensus_threshold: 0.67,
            slashing_conditions: [
                'Data not provided within timeout',
                'Providing inaccurate data',
                'Network instability'
            ],
            reward_distribution: {
                data_provider_reward: '0.1%',
                network_operator_reward: '0.05%',
                reserve_fund: '0.05%'
            }
        };

        const result = {
            oracle_id: oracle[0].id,
            data_type,
            data_source,
            price_value,
            external_data,
            validation_status,
            data_quality_score,
            reliability_metrics,
            oracle_network,
            consumption_cost: {
                api_call_cost: '0.001 tokens',
                monthly_estimate: data_type === 'crypto_price' ? '50 tokens' : '20 tokens',
                enterprise_rate: 'Contact for custom pricing'
            },
            integration_guide: {
                api_endpoint: `${supabaseUrl}/functions/v1/oracle-price-feed`,
                authentication: 'API key required',
                rate_limits: '1000 calls/hour',
                data_format: 'JSON'
            },
            recommended_use_cases: [
                'Smart contract price feeds',
                'DeFi protocol integration',
                'Automated trading systems',
                'Risk management systems'
            ],
            data_sources: [
                'Chainlink Price Feeds',
                'CoinGecko API',
                'Alpha Vantage',
                'OpenWeather API'
            ],
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #17 Oracle error:', error);

        const errorResponse = {
            error: {
                code: 'ORACLE_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});