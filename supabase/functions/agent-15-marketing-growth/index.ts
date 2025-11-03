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
        const { campaign_name, campaign_type, target_audience, budget, content_strategy } = await req.json();

        if (!campaign_name || !campaign_type) {
            throw new Error('campaign_name and campaign_type are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Generate campaign performance metrics
        const performance_metrics = {};
        const referral_data = {};
        const content_assets = {};

        // Campaign performance simulation
        if (campaign_type === 'user_acquisition') {
            performance_metrics.estimated_reach = Math.floor(Math.random() * 50000) + 10000;
            performance_metrics.conversion_rate = (Math.random() * 5 + 2).toFixed(2); // 2-7%
            performance_metrics.cost_per_acquisition = Math.floor(Math.random() * 50) + 25;
            performance_metrics.organic_vs_paid_ratio = '30:70';
        } else if (campaign_type === 'brand_awareness') {
            performance_metrics.estimated_impressions = Math.floor(Math.random() * 200000) + 50000;
            performance_metrics.brand_lift = Math.floor(Math.random() * 15) + 5; // %
            performance_metrics.engagement_rate = (Math.random() * 8 + 2).toFixed(2); // 2-10%
            performance_metrics.share_of_voice = (Math.random() * 20 + 5).toFixed(1); // %
        } else if (campaign_type === 'retention') {
            performance_metrics.reactivation_rate = (Math.random() * 20 + 10).toFixed(2); // %
            performance_metrics.engagement_increase = Math.floor(Math.random() * 40) + 20; // %
            performance_metrics.churn_reduction = Math.floor(Math.random() * 15) + 5; // %
        }

        // Referral program data
        referral_data.program_structure = {
            referrer_reward: campaign_type === 'user_acquisition' ? '50 tokens' : '30 tokens',
            referee_bonus: campaign_type === 'user_acquisition' ? '25 tokens' : '15 tokens',
            max_referrals_per_user: 50,
            payout_frequency: 'weekly'
        };
        referral_data.expected_performance = {
            referral_conversion_rate: (Math.random() * 25 + 15).toFixed(1), // 15-40%
            viral_coefficient: (Math.random() * 0.8 + 0.6).toFixed(2), // 0.6-1.4
            organic_growth_multiplier: Math.floor(Math.random() * 3) + 2 // 2-4x
        };

        // Content assets optimization
        content_assets.strategy = content_strategy || 'mixed';
        content_assets.asset_breakdown = {
            blog_posts: Math.floor(Math.random() * 5) + 3,
            social_media_posts: Math.floor(Math.random() * 20) + 10,
            video_content: Math.floor(Math.random() * 8) + 4,
            infographics: Math.floor(Math.random() * 4) + 2,
            email_campaigns: Math.floor(Math.random() * 6) + 3
        };
        content_assets.seo_performance = {
            keyword_rankings: Math.floor(Math.random() * 30) + 15,
            organic_traffic_increase: Math.floor(Math.random() * 50) + 25, // %
            backlink_opportunities: Math.floor(Math.random() * 100) + 50
        };

        // Calculate ROI
        const estimated_budget = budget || 10000;
        const estimated_conversions = campaign_type === 'user_acquisition' ? 
            Math.floor(estimated_budget / (performance_metrics.cost_per_acquisition || 100)) : 
            Math.floor(estimated_budget * 0.001 * (performance_metrics.engagement_increase || 20));
        
        const estimated_ltv = 250; // Average customer lifetime value
        const roi = ((estimated_conversions * estimated_ltv - estimated_budget) / estimated_budget * 100).toFixed(1);

        // Store marketing data
        const marketingData = {
            agent_id: 15,
            campaign_name,
            campaign_type,
            performance_metrics: JSON.stringify(performance_metrics),
            referral_data: JSON.stringify(referral_data),
            content_assets: JSON.stringify(content_assets),
            roi_score: parseFloat(roi)
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/marketing_growth`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(marketingData)
        });

        if (!response.ok) {
            throw new Error('Failed to store marketing data');
        }

        const marketing = await response.json();

        // Generate A/B testing recommendations
        const ab_test_recommendations = [
            {
                test_name: 'CTA Button Optimization',
                hypothesis: 'Green CTA buttons will outperform blue ones',
                metrics: 'Click-through rate, Conversion rate',
                duration: '2 weeks',
                sample_size: Math.floor(performance_metrics.estimated_reach * 0.3 || 5000)
            },
            {
                test_name: 'Landing Page Layout',
                hypothesis: 'Single-column layout will improve conversions',
                metrics: 'Bounce rate, Time on page, Conversion rate',
                duration: '3 weeks',
                sample_size: Math.floor((performance_metrics.estimated_reach || 10000) * 0.4)
            }
        ];

        // Growth optimization strategies
        const growth_strategies = [];
        if (campaign_type === 'user_acquisition') {
            growth_strategies.push(
                'Implement viral referral program',
                'Partner with crypto influencers',
                'Optimize social media channels',
                'Leverage SEO for organic growth'
            );
        } else if (campaign_type === 'brand_awareness') {
            growth_strategies.push(
                'Increase content publishing frequency',
                'Engage with crypto communities',
                'Sponsor relevant podcasts and events',
                'Create educational content series'
            );
        } else {
            growth_strategies.push(
                'Personalized email campaigns',
                'Loyalty program implementation',
                'Exclusive member benefits',
                'Community engagement initiatives'
            );
        }

        const result = {
            marketing_id: marketing[0].id,
            campaign_name,
            campaign_type,
            performance_forecast: {
                estimated_reach: performance_metrics.estimated_reach || performance_metrics.estimated_impressions,
                conversion_rate: performance_metrics.conversion_rate || performance_metrics.engagement_rate,
                cost_per_acquisition: performance_metrics.cost_per_acquisition || 'Variable',
                roi_estimate: roi + '%'
            },
            referral_program: referral_data,
            content_strategy: content_assets,
            growth_optimization: {
                strategies: growth_strategies,
                expected_growth_rate: Math.floor(Math.random() * 30) + 15, // % monthly
                timeline_to_results: campaign_type === 'user_acquisition' ? '4-6 weeks' : '8-12 weeks'
            },
            ab_testing_plan: ab_test_recommendations,
            channel_performance: {
                social_media: { allocation: '40%', expected_roi: parseFloat(roi) * 1.2 },
                content_marketing: { allocation: '25%', expected_roi: parseFloat(roi) * 1.1 },
                paid_advertising: { allocation: '20%', expected_roi: parseFloat(roi) * 0.9 },
                email_marketing: { allocation: '15%', expected_roi: parseFloat(roi) * 1.5 }
            },
            kpis_to_track: [
                'Customer Acquisition Cost (CAC)',
                'Customer Lifetime Value (CLV)',
                'Monthly Recurring Revenue (MRR)',
                'Conversion Rate by Channel',
                'Return on Ad Spend (ROAS)'
            ],
            next_actions: [
                'Set up analytics tracking',
                'Create campaign materials',
                'Launch A/B tests',
                'Monitor performance daily',
                'Optimize based on early results'
            ],
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #15 Marketing & Growth error:', error);

        const errorResponse = {
            error: {
                code: 'MARKETING_GROWTH_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});