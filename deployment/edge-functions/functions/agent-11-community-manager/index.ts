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
        const { announcement_type, title, content, audience, engagement_metrics } = await req.json();

        if (!announcement_type || !title || !content) {
            throw new Error('announcement_type, title, and content are required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        // Process content and generate engagement predictions
        let feedback_data = {};
        let moderation_actions = [];
        let reputation_score = 75;

        // Simulate engagement metrics
        const predicted_engagement = {
            views: Math.floor(Math.random() * 1000) + 500,
            likes: Math.floor(Math.random() * 100) + 50,
            comments: Math.floor(Math.random() * 50) + 10,
            shares: Math.floor(Math.random() * 30) + 5,
            sentiment_score: Math.floor(Math.random() * 40) + 60 // 60-100 range
        };

        // Content moderation check
        const contentWords = content.toLowerCase().split(' ');
        const flagged_words = ['spam', 'fake', 'scam', 'hack', 'exploit'];
        const hasFlaggedContent = flagged_words.some(word => contentWords.some(contentWord => contentWord.includes(word)));

        if (hasFlaggedContent) {
            moderation_actions.push({
                action: 'CONTENT_FLAGGED',
                reason: 'Potentially inappropriate content detected',
                timestamp: new Date().toISOString(),
                severity: 'MEDIUM'
            });
            reputation_score -= 10;
        }

        // Audience targeting optimization
        let optimal_timing = '2:00 PM UTC'; // Default
        if (audience === 'global') {
            optimal_timing = '2:00 PM UTC'; // Optimized for global audience
        } else if (audience === 'europe') {
            optimal_timing = '6:00 PM CET';
        } else if (audience === 'asia') {
            optimal_timing = '8:00 PM CST';
        }

        // Community sentiment analysis
        const sentiment_analysis = {
            overall_sentiment: predicted_engagement.sentiment_score > 75 ? 'POSITIVE' : 
                              predicted_engagement.sentiment_score > 60 ? 'NEUTRAL' : 'NEGATIVE',
            confidence_level: Math.floor(Math.random() * 20) + 80,
            key_emotions: predicted_engagement.sentiment_score > 80 ? ['excitement', 'trust', 'optimism'] :
                         predicted_engagement.sentiment_score > 60 ? ['curiosity', 'interest'] :
                         ['concern', 'uncertainty']
        };

        // Generate feedback insights
        feedback_data = {
            engagement_predictions: predicted_engagement,
            audience_reach: {
                primary_audience: audience || 'general',
                geographic_distribution: {
                    north_america: 0.4,
                    europe: 0.3,
                    asia: 0.2,
                    other: 0.1
                },
                demographic_breakdown: {
                    investors: 0.4,
                    developers: 0.3,
                    enthusiasts: 0.2,
                    newcomers: 0.1
                }
            },
            content_performance: {
                optimal_timing,
                expected_peak_engagement: '2-4 hours after posting',
                content_category: announcement_type,
                viral_potential: Math.floor(Math.random() * 50) + 30
            },
            sentiment_analysis,
            community_health: {
                engagement_rate: ((predicted_engagement.likes + predicted_engagement.comments + predicted_engagement.shares) / predicted_engagement.views * 100).toFixed(2),
                comment_quality_score: Math.floor(Math.random() * 30) + 70,
                response_time_to_comments: Math.floor(Math.random() * 120) + 30
            }
        };

        // Store community manager data
        const communityData = {
            agent_id: 11,
            announcement_type,
            title,
            content,
            feedback_data: JSON.stringify(feedback_data),
            moderation_actions: JSON.stringify(moderation_actions),
            reputation_score: Math.max(0, reputation_score)
        };

        const response = await fetch(`${supabaseUrl}/rest/v1/community_manager`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(communityData)
        });

        if (!response.ok) {
            throw new Error('Failed to store community manager data');
        }

        const community = await response.json();

        // Generate recommendations
        const recommendations = [];
        
        if (predicted_engagement.sentiment_score > 80) {
            recommendations.push('Content resonates well with community - consider similar messaging');
        }
        
        if (predicted_engagement.shares < 10) {
            recommendations.push('Increase shareability with more compelling visuals or calls-to-action');
        }
        
        if (moderation_actions.length > 0) {
            recommendations.push('Review content for potential policy violations');
        }
        
        if (reputation_score < 70) {
            recommendations.push('Focus on transparent, helpful communication to rebuild trust');
        }

        const result = {
            community_id: community[0].id,
            announcement_type,
            title,
            status: hasFlaggedContent ? 'FLAGGED_FOR_REVIEW' : 'APPROVED_FOR_POSTING',
            reputation_impact: reputation_score > 80 ? 'POSITIVE' : reputation_score > 60 ? 'NEUTRAL' : 'NEGATIVE',
            engagement_predictions: predicted_engagement,
            feedback_insights: feedback_data,
            moderation_alerts: moderation_actions.length,
            recommendations,
            optimal_posting_time: optimal_timing,
            community_health_score: Math.round((predicted_engagement.sentiment_score + reputation_score) / 2),
            follow_up_actions: [
                'Monitor engagement for 24 hours',
                'Respond to comments within 2 hours',
                'Track sentiment changes',
                'Prepare follow-up content if needed'
            ],
            success: true
        };

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent #11 Community Manager error:', error);

        const errorResponse = {
            error: {
                code: 'COMMUNITY_MANAGER_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});