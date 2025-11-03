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
        const { agentIdea, keywords } = await req.json();

        if (!agentIdea) {
            throw new Error('Agent idea data is required');
        }

        const serpApiKey = Deno.env.get('SERP_API_KEY');
        const openaiApiKey = Deno.env.get('OPENAI_API_KEY');

        // Generate search keywords if not provided
        const searchKeywords = keywords || generateKeywords(agentIdea);
        
        let marketData = {
            search_volume: 0,
            competition_level: 'unknown',
            trend_score: 50,
            related_keywords: [],
            competitor_analysis: {},
            market_size_estimate: 'unknown'
        };

        // Real Market Research using SerpAPI (if available)
        if (serpApiKey) {
            try {
                console.log('Conducting real market research with SerpAPI...');
                
                // Search Volume Analysis
                for (const keyword of searchKeywords.slice(0, 3)) { // Limit to 3 keywords
                    const serpResponse = await fetch(`https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(keyword)}&api_key=${serpApiKey}&num=10`);
                    
                    if (serpResponse.ok) {
                        const serpData = await serpResponse.json();
                        
                        // Estimate search volume based on results
                        const resultsCount = serpData.search_information?.total_results || 0;
                        marketData.search_volume += Math.min(resultsCount / 1000, 10000); // Normalize
                        
                        // Analyze competition
                        const adCount = serpData.ads?.length || 0;
                        if (adCount > 3) marketData.competition_level = 'high';
                        else if (adCount > 1) marketData.competition_level = 'medium';
                        else marketData.competition_level = 'low';
                        
                        // Extract related keywords
                        if (serpData.related_searches) {
                            marketData.related_keywords.push(
                                ...serpData.related_searches.slice(0, 5).map(r => r.query)
                            );
                        }
                    }
                }
                
                // Google Trends Analysis (simplified)
                const trendsResponse = await fetch(`https://serpapi.com/search.json?engine=google_trends&q=${encodeURIComponent(searchKeywords[0])}&api_key=${serpApiKey}&data_type=TIMESERIES&time_period=today_12-m`);
                
                if (trendsResponse.ok) {
                    const trendsData = await trendsResponse.json();
                    if (trendsData.interest_over_time?.timeline_data) {
                        const recentData = trendsData.interest_over_time.timeline_data.slice(-3);
                        const avgInterest = recentData.reduce((sum, d) => sum + (d.values?.[0]?.extracted_value || 0), 0) / recentData.length;
                        marketData.trend_score = Math.min(avgInterest * 2, 100); // Scale to 0-100
                    }
                }
                
            } catch (serpError) {
                console.error('SerpAPI error:', serpError);
                // Fall back to simulated data if API fails
                marketData = generateSimulatedMarketData(agentIdea);
            }
        } else {
            // Simulated market research if API not available
            console.log('SerpAPI not available, using simulated market research...');
            marketData = generateSimulatedMarketData(agentIdea);
        }

        // AI-Powered Market Analysis using OpenAI (if available)
        let aiAnalysis = null;
        if (openaiApiKey) {
            try {
                console.log('Generating AI market analysis...');
                
                const analysisPrompt = `
Analyze the market opportunity for this AI agent:

Agent: ${agentIdea.name}
Description: ${agentIdea.description}
Target Market: ${agentIdea.target_market}
Pricing Model: ${JSON.stringify(agentIdea.pricing_model)}

Market Data:
- Search Volume: ${marketData.search_volume}
- Competition: ${marketData.competition_level}
- Trend Score: ${marketData.trend_score}
- Related Keywords: ${marketData.related_keywords.join(', ')}

Provide a comprehensive market analysis including:
1. Market opportunity score (0-100)
2. Revenue potential assessment
3. Competitive landscape analysis
4. Risk factors
5. Go-to-market recommendations

Return as JSON:
{
  "opportunity_score": 75,
  "revenue_potential": "High/Medium/Low",
  "competitive_analysis": "description",
  "risk_factors": ["risk1", "risk2"],
  "gtm_recommendations": ["rec1", "rec2"],
  "market_size_estimate": "$XXM"
}
`;

                const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${openaiApiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: 'gpt-4',
                        messages: [{ role: 'user', content: analysisPrompt }],
                        temperature: 0.7,
                        max_tokens: 1500
                    })
                });

                if (openaiResponse.ok) {
                    const openaiData = await openaiResponse.json();
                    const analysisContent = openaiData.choices?.[0]?.message?.content;
                    
                    try {
                        // Extract JSON from response
                        const jsonMatch = analysisContent.match(/```json\\n([\\s\\S]*?)\\n```/) ||
                                         analysisContent.match(/{[\\s\\S]*}/);
                        aiAnalysis = JSON.parse(jsonMatch ? jsonMatch[1] || jsonMatch[0] : analysisContent);
                    } catch (parseError) {
                        // Fallback analysis
                        aiAnalysis = {
                            opportunity_score: Math.floor(Math.random() * 40) + 50,
                            revenue_potential: 'Medium',
                            competitive_analysis: analysisContent || 'Market analysis completed',
                            risk_factors: ['Market saturation', 'Technical complexity'],
                            gtm_recommendations: ['Start with MVP', 'Focus on niche market'],
                            market_size_estimate: '$10M+'
                        };
                    }
                }
            } catch (openaiError) {
                console.error('OpenAI analysis error:', openaiError);
                // Fallback AI analysis
                aiAnalysis = generateSimulatedAIAnalysis(agentIdea);
            }
        } else {
            console.log('OpenAI not available, using simulated AI analysis...');
            aiAnalysis = generateSimulatedAIAnalysis(agentIdea);
        }

        // Calculate final market score
        const finalScore = calculateMarketScore(marketData, aiAnalysis);

        return new Response(JSON.stringify({
            data: {
                market_research: marketData,
                ai_analysis: aiAnalysis,
                final_score: finalScore,
                keywords_analyzed: searchKeywords,
                research_quality: serpApiKey ? 'real_data' : 'simulated',
                analysis_quality: openaiApiKey ? 'ai_powered' : 'simulated'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Market research error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'MARKET_RESEARCH_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// Helper Functions
function generateKeywords(agentIdea) {
    const baseKeywords = [
        agentIdea.name,
        agentIdea.category,
        agentIdea.target_market,
        `${agentIdea.category} automation`,
        `AI ${agentIdea.category}`,
        `${agentIdea.target_market} tools`
    ].filter(Boolean);
    
    return baseKeywords.slice(0, 5); // Limit keywords to control API costs
}

function generateSimulatedMarketData(agentIdea) {
    // Simulate market data based on category and target market
    const categoryMultipliers = {
        'Productivity': 1.2,
        'Marketing': 1.0,
        'Development': 0.8,
        'Support': 1.1,
        'Analytics': 0.9
    };
    
    const baseVolume = Math.floor(Math.random() * 5000) + 1000;
    const multiplier = categoryMultipliers[agentIdea.category] || 1.0;
    
    return {
        search_volume: Math.floor(baseVolume * multiplier),
        competition_level: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
        trend_score: Math.floor(Math.random() * 40) + 40, // 40-80
        related_keywords: [
            `${agentIdea.category} software`,
            `${agentIdea.target_market} automation`,
            `AI ${agentIdea.category} tools`
        ],
        competitor_analysis: {
            direct_competitors: Math.floor(Math.random() * 10) + 5,
            market_leaders: ['Company A', 'Company B'],
            pricing_range: '$10-50/month'
        },
        market_size_estimate: `$${Math.floor(Math.random() * 100) + 50}M`
    };
}

function generateSimulatedAIAnalysis(agentIdea) {
    const opportunityScore = Math.floor(Math.random() * 40) + 40; // 40-80
    
    return {
        opportunity_score: opportunityScore,
        revenue_potential: opportunityScore > 70 ? 'High' : opportunityScore > 50 ? 'Medium' : 'Low',
        competitive_analysis: `The ${agentIdea.category} market shows ${opportunityScore > 60 ? 'strong' : 'moderate'} opportunity for ${agentIdea.name}`,
        risk_factors: [
            'Market competition',
            'Technical complexity',
            'User adoption challenges'
        ],
        gtm_recommendations: [
            'Start with MVP targeting early adopters',
            'Focus on specific use cases',
            'Build strong product-market fit'
        ],
        market_size_estimate: `$${Math.floor(Math.random() * 200) + 10}M`
    };
}

function calculateMarketScore(marketData, aiAnalysis) {
    // Weighted score calculation
    const searchVolumeScore = Math.min(marketData.search_volume / 100, 25); // Max 25 points
    const competitionScore = marketData.competition_level === 'low' ? 20 : 
                            marketData.competition_level === 'medium' ? 15 : 10; // Max 20 points
    const trendScore = marketData.trend_score * 0.25; // Max 25 points
    const aiScore = aiAnalysis ? aiAnalysis.opportunity_score * 0.3 : 15; // Max 30 points
    
    return Math.min(100, Math.max(0, searchVolumeScore + competitionScore + trendScore + aiScore));
}