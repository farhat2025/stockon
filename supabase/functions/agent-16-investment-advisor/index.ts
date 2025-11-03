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
        const method = url.searchParams.get('method') || 'recommend';
        
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const minimaxApiKey = Deno.env.get('MINIMAX_API_KEY');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Method 1: Generate Personalized Investment Recommendations
        if (method === 'recommend') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            
            // Get user investment profile
            const profileResponse = await fetch(`${supabaseUrl}/rest/v1/investment_advisor_profiles?user_id=eq.${userId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            let userProfile = await profileResponse.json();
            userProfile = userProfile[0] || {
                risk_tolerance: 'moderate',
                investment_horizon: 'medium_term',
                portfolio_size_category: 'medium',
                diversification_preference: 'balanced'
            };
            
            // Get user's current portfolio analytics
            const portfolioResponse = await fetch(`${supabaseUrl}/rest/v1/investment_portfolio_analytics?user_id=eq.${userId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const portfolioData = await portfolioResponse.json();
            const currentPortfolio = portfolioData[0] || {
                total_portfolio_value: 0,
                portfolio_risk_score: 0.5,
                diversification_score: 0.5
            };
            
            // NEW: Get Agent #72 financial performance data
            const agent72Response = await fetch(`${supabaseUrl}/rest/v1/agent_financial_metrics?order=performance_score.desc&limit=20`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agentFinancialData = await agent72Response.json();
            
            // Get portfolio performance data from Agent #72
            const portfolioPerfResponse = await fetch(`${supabaseUrl}/rest/v1/portfolio_performance?date_measured=eq.${new Date().toISOString().split('T')[0]}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const portfolioPerfData = await portfolioPerfResponse.json();
            
            // Get risk assessments from Agent #72
            const riskResponse = await fetch(`${supabaseUrl}/rest/v1/agent_risk_assessments?order=risk_score.asc`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const riskData = await riskResponse.json();
            
            // Get current market intelligence data
            const marketResponse = await fetch(`${supabaseUrl}/rest/v1/market_intelligence_data?order=published_at.desc&limit=50`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const marketDataRaw = await marketResponse.json();
            const marketData = Array.isArray(marketDataRaw) ? marketDataRaw : [];
            
            // Generate AI-powered recommendations using MiniMax LLM with Agent #72 data integration
            const recommendations = await generateAIRecommendations(userProfile, currentPortfolio, marketData, agentFinancialData, portfolioPerfData, riskData, minimaxApiKey);
            
            // Save recommendations to database
            const savedRecommendations = await Promise.all(recommendations.map(async (rec) => {
                const insertResponse = await fetch(`${supabaseUrl}/rest/v1/investment_recommendations`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify({
                        user_id: userId,
                        recommendation_type: rec.type,
                        recommendation_data: rec.data,
                        confidence_score: rec.confidence,
                        reasoning: rec.reasoning,
                        priority_score: rec.priority
                    })
                });
                
                const saved = await insertResponse.json();
                return { ...rec, id: saved[0]?.id };
            }));
            
            return new Response(JSON.stringify({
                recommendations: savedRecommendations,
                profile: userProfile,
                portfolio_summary: currentPortfolio,
                agent_72_integration: {
                    financial_metrics: agentFinancialData.slice(0, 5), // Top 5 performers
                    risk_assessments: riskData.slice(0, 3), // Top 3 lowest risk
                    portfolio_performance: portfolioPerfData.slice(0, 3) // Latest performance data
                },
                market_context: marketData.slice(0, 10) // Top 10 most recent market indicators
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 2: Get Investment Opportunities
        if (method === 'opportunities') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            
            // Get user profile for personalized opportunities
            const profileResponse = await fetch(`${supabaseUrl}/rest/v1/investment_advisor_profiles?user_id=eq.${userId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            let userProfile = await profileResponse.json();
            userProfile = userProfile[0] || getDefaultProfile();
            
            // Get active investment opportunities
            const opportunitiesResponse = await fetch(`${supabaseUrl}/rest/v1/investment_opportunities?user_id=eq.${userId}&is_active=eq.true&order=recommendation_score.desc,created_at.desc&limit=20`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const opportunities = await opportunitiesResponse.json() || [];
            
            // If no opportunities exist, generate some based on profile
            if (opportunities.length === 0) {
                const generatedOpportunities = await generateInvestmentOpportunities(userProfile, minimaxApiKey);
                
                // Save generated opportunities
                const savedOpportunities = await Promise.all(generatedOpportunities.map(async (opp) => {
                    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/investment_opportunities`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=representation'
                        },
                        body: JSON.stringify({
                            user_id: userId,
                            ...opp,
                            is_active: true,
                            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // Expires in 7 days
                        })
                    });
                    
                    const saved = await insertResponse.json();
                    return { ...opp, id: saved[0]?.id };
                }));
                
                return new Response(JSON.stringify({
                    opportunities: savedOpportunities,
                    generated: true,
                    profile: userProfile
                }), { 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                });
            }
            
            return new Response(JSON.stringify({
                opportunities: opportunities,
                generated: false,
                profile: userProfile
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 3: Update Investment Profile
        if (method === 'update-profile') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            const requestData = await req.json();
            
            // Validate and update user investment profile
            const profileData = {
                user_id: userId,
                risk_tolerance: requestData.risk_tolerance,
                investment_horizon: requestData.investment_horizon,
                preferred_assets: requestData.preferred_assets,
                portfolio_size_category: requestData.portfolio_size_category,
                investment_goals: requestData.investment_goals,
                monthly_budget_min: requestData.monthly_budget_min,
                monthly_budget_max: requestData.monthly_budget_max,
                diversification_preference: requestData.diversification_preference,
                sector_preferences: requestData.sector_preferences,
                geographic_preference: requestData.geographic_preference,
                updated_at: new Date().toISOString()
            };
            
            // Upsert profile
            const upsertResponse = await fetch(`${supabaseUrl}/rest/v1/investment_advisor_profiles`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(profileData)
            });
            
            const updatedProfile = await upsertResponse.json();
            
            // Trigger new recommendations based on updated profile
            const recommendationsResponse = await fetch(`${supabaseUrl}/functions/v1/agent-16-investment-advisor?method=recommend&user_id=${userId}`, {
                headers: {
                    'Authorization': req.headers.get('authorization') || ''
                }
            });
            
            return new Response(JSON.stringify({
                profile: updatedProfile[0] || profileData,
                recommendations_triggered: true
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 4: Portfolio Analysis
        if (method === 'analyze-portfolio') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            
            // Get current portfolio data
            const portfolioResponse = await fetch(`${supabaseUrl}/rest/v1/investment_portfolio_analytics?user_id=eq.${userId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            let portfolioData = await portfolioResponse.json();
            portfolioData = portfolioData[0] || {};
            
            // Get user profile for context
            const profileResponse = await fetch(`${supabaseUrl}/rest/v1/investment_advisor_profiles?user_id=eq.${userId}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const userProfile = await profileResponse.json();
            
            // Perform AI-powered portfolio analysis
            const analysis = await performPortfolioAnalysis(portfolioData, userProfile[0], minimaxApiKey);
            
            return new Response(JSON.stringify({
                portfolio_analysis: analysis,
                current_portfolio: portfolioData,
                profile: userProfile[0]
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        // Method 5: Agent #72 Integration - Get Financial Analysis Data
        if (method === 'agent72-analysis') {
            const userId = url.searchParams.get('user_id') || '11111111-1111-1111-1111-111111111111';
            
            // Get Agent #72 financial performance data
            const agent72Response = await fetch(`${supabaseUrl}/rest/v1/agent_financial_metrics?order=performance_score.desc`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const agentFinancialData = await agent72Response.json();
            
            // Get portfolio performance data
            const portfolioPerfResponse = await fetch(`${supabaseUrl}/rest/v1/portfolio_performance?date_measured=eq.${new Date().toISOString().split('T')[0]}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const portfolioPerfData = await portfolioPerfResponse.json();
            
            // Get risk assessments
            const riskResponse = await fetch(`${supabaseUrl}/rest/v1/agent_risk_assessments?order=risk_score.asc`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey
                }
            });
            
            const riskData = await riskResponse.json();
            
            // Calculate portfolio-level insights
            const insights = {
                top_performers: agentFinancialData.slice(0, 3),
                lowest_risk: riskData.slice(0, 3),
                portfolio_summary: {
                    total_agents: agentFinancialData.length,
                    average_roi: agentFinancialData.reduce((sum, a) => sum + a.roi_percentage, 0) / agentFinancialData.length,
                    average_performance_score: agentFinancialData.reduce((sum, a) => sum + a.performance_score, 0) / agentFinancialData.length,
                    total_portfolio_value: agentFinancialData.reduce((sum, a) => sum + a.current_value, 0),
                    risk_distribution: {
                        low_risk: agentFinancialData.filter(a => a.risk_score <= 3).length,
                        moderate_risk: agentFinancialData.filter(a => a.risk_score > 3 && a.risk_score <= 6).length,
                        high_risk: agentFinancialData.filter(a => a.risk_score > 6).length
                    }
                },
                market_trends: portfolioPerfData.map(p => ({
                    agent_id: p.agent_id,
                    daily_return: (p.daily_return * 100).toFixed(2) + '%',
                    monthly_return: (p.monthly_return * 100).toFixed(2) + '%',
                    yearly_return: (p.yearly_return * 100).toFixed(2) + '%'
                })),
                generated_at: new Date().toISOString()
            };
            
            return new Response(JSON.stringify({
                agent_72_analysis: insights,
                integration_status: 'active',
                data_source: 'Agent #72 Financial Performance Analyzer'
            }), { 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            });
        }

        return new Response(JSON.stringify({ error: "Method not found" }), {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Investment Advisor error:', error);
        return new Response(JSON.stringify({
            error: {
                code: 'INVESTMENT_ADVISOR_ERROR',
                message: (error as Error).message
            }
        }), { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        });
    }
});

// Helper function to generate AI recommendations using MiniMax LLM
async function generateAIRecommendations(userProfile: any, portfolio: any, marketData: any[], agentFinancialData: any[], portfolioPerfData: any[], riskData: any[], minimaxApiKey: string) {
    try {
        if (!minimaxApiKey) {
            // Fallback to rule-based recommendations if MiniMax LLM is not available
            return generateRuleBasedRecommendations(userProfile, portfolio);
        }

        const prompt = `As a sophisticated investment advisor with access to quantitative financial analysis (Agent #72 data), analyze the following user profile and current market conditions to provide 3-5 personalized investment recommendations:

USER PROFILE:
- Risk Tolerance: ${userProfile.risk_tolerance}
- Investment Horizon: ${userProfile.investment_horizon}
- Portfolio Size: ${userProfile.portfolio_size_category}
- Diversification Preference: ${userProfile.diversification_preference}
- Geographic Preference: ${userProfile.geographic_preference}

CURRENT PORTFOLIO:
- Total Value: $${portfolio.total_portfolio_value || 0}
- Risk Score: ${portfolio.portfolio_risk_score || 0.5}
- Diversification Score: ${portfolio.diversification_score || 0.5}
- Daily Change: ${portfolio.daily_change_percentage || 0}%

AGENT #72 FINANCIAL PERFORMANCE ANALYSIS:
Top Performing Agents:
${agentFinancialData.slice(0, 5).map(a => `- ${a.agent_name}: ${a.roi_percentage}% ROI, Performance Score: ${a.performance_score}/100, Risk Score: ${a.risk_score}/10`).join('\n')}

Recent Portfolio Performance:
${portfolioPerfData.slice(0, 3).map(p => `- ${p.agent_id}: $${p.value}, Daily Return: ${(p.daily_return * 100).toFixed(2)}%, Monthly Return: ${(p.monthly_return * 100).toFixed(2)}%`).join('\n')}

Lowest Risk Assessments:
${riskData.slice(0, 3).map(r => `- ${r.risk_type}: ${r.risk_score}/10 risk score`).join('\n')}

MARKET CONDITIONS (Recent Data):
${marketData.slice(0, 10).map(m => `- ${m.market_indicator}: ${m.current_value} (${m.change_percentage}%)`).join('\n')}

Please provide recommendations in this JSON format:
{
  "recommendations": [
    {
      "type": "agent_allocation|portfolio_rebalance|new_investment|risk_adjustment|opportunity",
      "confidence": 0.85,
      "priority": 75,
      "reasoning": "Detailed explanation referencing Agent #72 performance data",
      "data": {
        "action": "specific action to take",
        "target_allocation": "percentage or amount",
        "suggested_agents": ["agent_name from Agent #72 data"],
        "expected_outcome": "description of expected result",
        "time_horizon": "time frame",
        "risk_level": "low|medium|high",
        "agent_72_metrics": "reference to specific performance metrics"
      }
    }
  ]
}

Focus on practical, actionable recommendations that:
1. Reference the quantitative performance data from Agent #72
2. Align with the user's risk profile and investment goals
3. Consider the risk-adjusted returns and performance scores
4. Leverage the top-performing agents from the financial analysis`;

        // Call MiniMax LLM API
        const response = await fetch('https://api.minimax.chat/v1/text/chatcompletion_pro', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${minimaxApiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'abab6.5s-chat',
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 2000
            })
        });

        if (!response.ok) {
            console.error('MiniMax API error:', response.status);
            return generateRuleBasedRecommendations(userProfile, portfolio, agentFinancialData, riskData);
        }

        const result = await response.json();
        const aiResponse = result.choices?.[0]?.message?.content;

        if (!aiResponse) {
            return generateRuleBasedRecommendations(userProfile, portfolio, agentFinancialData, riskData);
        }

        try {
            const recommendations = JSON.parse(aiResponse);
            return recommendations.recommendations || generateRuleBasedRecommendations(userProfile, portfolio, agentFinancialData, riskData);
        } catch (parseError) {
            console.error('Error parsing AI response:', parseError);
            return generateRuleBasedRecommendations(userProfile, portfolio);
        }

    } catch (error) {
        console.error('Error generating AI recommendations:', error);
        return generateRuleBasedRecommendations(userProfile, portfolio, agentFinancialData, riskData);
    }
}

// Fallback rule-based recommendations with Agent #72 integration
function generateRuleBasedRecommendations(userProfile: any, portfolio: any, agentFinancialData: any[], riskData: any[]) {
    const recommendations = [];
    
    // Get top performers from Agent #72
    const topAgents = agentFinancialData.filter(a => a.performance_score >= 75).slice(0, 3);
    
    // Risk-based allocation recommendation using Agent #72 data
    if (userProfile.risk_tolerance === 'conservative') {
        const suitableAgents = topAgents.filter(a => a.risk_score <= 4);
        
        recommendations.push({
            type: 'agent_allocation',
            confidence: 0.85,
            priority: 90,
            reasoning: `Conservative allocation using top-performing agents: ${suitableAgents.map(a => a.agent_name).join(', ')} (avg ROI: ${(suitableAgents.reduce((sum, a) => sum + a.roi_percentage, 0) / suitableAgents.length).toFixed(1)}%)`,
            data: {
                action: 'allocate to low-risk, high-performance agents',
                target_allocation: `70% bonds, 20% ${suitableAgents[0]?.agent_name || 'safe ETF'}, 10% cash`,
                suggested_agents: suitableAgents.map(a => a.agent_name),
                expected_outcome: 'Lower volatility with steady growth',
                time_horizon: 'medium-term',
                risk_level: 'low',
                agent_72_metrics: `Performance scores: ${suitableAgents.map(a => `${a.performance_score}/100`).join(', ')}`
            }
        });
    } else if (userProfile.risk_tolerance === 'aggressive') {
        const highGrowthAgents = topAgents.filter(a => a.roi_percentage > 20);
        
        recommendations.push({
            type: 'agent_allocation',
            confidence: 0.8,
            priority: 85,
            reasoning: `Aggressive allocation focusing on high-growth agents: ${highGrowthAgents.map(a => a.agent_name).join(', ')} (avg ROI: ${(highGrowthAgents.reduce((sum, a) => sum + a.roi_percentage, 0) / highGrowthAgents.length).toFixed(1)}%)`,
            data: {
                action: 'allocate to high-growth, performance-driven agents',
                target_allocation: `80% ${highGrowthAgents.map(a => a.agent_name).join(', ')}, 15% alternatives, 5% cash`,
                suggested_agents: highGrowthAgents.map(a => a.agent_name),
                expected_outcome: 'Higher growth potential with managed risk',
                time_horizon: 'long-term',
                risk_level: 'high',
                agent_72_metrics: `ROI range: ${Math.min(...highGrowthAgents.map(a => a.roi_percentage)).toFixed(1)}% - ${Math.max(...highGrowthAgents.map(a => a.roi_percentage)).toFixed(1)}%`
            }
        });
    }
    
    // Moderate risk recommendation
    if (userProfile.risk_tolerance === 'moderate') {
        const balancedAgents = topAgents.filter(a => a.risk_score >= 3 && a.risk_score <= 5);
        
        recommendations.push({
            type: 'agent_allocation',
            confidence: 0.8,
            priority: 85,
            reasoning: `Balanced allocation using proven agents: ${balancedAgents.map(a => a.agent_name).join(', ')} (avg performance: ${(balancedAgents.reduce((sum, a) => sum + a.performance_score, 0) / balancedAgents.length).toFixed(0)}/100)`,
            data: {
                action: 'diversified allocation across balanced performers',
                target_allocation: `60% ${balancedAgents.slice(0, 2).map(a => a.agent_name).join(', ')}, 30% bonds, 10% cash`,
                suggested_agents: balancedAgents.map(a => a.agent_name),
                expected_outcome: 'Balanced growth with moderate risk',
                time_horizon: 'medium-term',
                risk_level: 'medium',
                agent_72_metrics: `Risk scores: ${balancedAgents.map(a => `${a.risk_score}/10`).join(', ')}`
            }
        });
    }
    
    // Diversification recommendation based on Agent #72 analysis
    if (portfolio.diversification_score < 0.6 && topAgents.length >= 3) {
        const diverseAgents = topAgents.slice(0, 3);
        
        recommendations.push({
            type: 'portfolio_rebalance',
            confidence: 0.75,
            priority: 70,
            reasoning: `Improve diversification using top agents from different categories: ${diverseAgents.map(a => `${a.category} (${a.agent_name})`).join(', ')}`,
            data: {
                action: 'rebalance to include top performers from multiple categories',
                target_allocation: `${Math.round(100/diverseAgents.length)}% each across ${diverseAgents.map(a => a.agent_name).join(', ')}`,
                suggested_agents: diverseAgents.map(a => a.agent_name),
                expected_outcome: 'Enhanced diversification with proven performance',
                time_horizon: 'medium-term',
                risk_level: 'medium',
                agent_72_metrics: `Category diversity: ${[...new Set(diverseAgents.map(a => a.category))].length} categories, avg ROI: ${(diverseAgents.reduce((sum, a) => sum + a.roi_percentage, 0) / diverseAgents.length).toFixed(1)}%`
            }
        });
    }
    
    // Performance-driven recommendation using Agent #72 top performer
    if (topAgents.length > 0) {
        const topPerformer = topAgents[0];
        
        recommendations.push({
            type: 'new_investment',
            confidence: 0.7,
            priority: 60,
            reasoning: `High-performance opportunity with Agent #72 top performer: ${topPerformer.agent_name} (${topPerformer.roi_percentage}% ROI, ${topPerformer.performance_score}/100 score)`,
            data: {
                action: `consider increasing allocation to ${topPerformer.agent_name}`,
                target_allocation: '5-15% allocation increase',
                suggested_agents: [topPerformer.agent_name],
                expected_outcome: `Enhanced returns based on proven ${topPerformer.roi_percentage}% historical performance`,
                time_horizon: 'medium-term',
                risk_level: topPerformer.risk_score <= 3 ? 'low' : topPerformer.risk_score <= 5 ? 'medium' : 'high',
                agent_72_metrics: `ROI: ${topPerformer.roi_percentage}%, Risk Score: ${topPerformer.risk_score}/10, Performance: ${topPerformer.performance_score}/100`
            }
        });
    }
    
    // Risk adjustment based on Agent #72 risk assessments
    const lowestRiskAgent = riskData.find(r => r.risk_score <= 3);
    if (lowestRiskAgent && userProfile.risk_tolerance === 'conservative') {
        recommendations.push({
            type: 'risk_adjustment',
            confidence: 0.85,
            priority: 80,
            reasoning: `Reduce portfolio risk using lowest-risk assessed agent: ${lowestRiskAgent.risk_type} (${lowestRiskAgent.risk_score}/10 risk score)`,
            data: {
                action: 'shift allocation to lowest-risk assessed strategies',
                target_allocation: `increase allocation to agents with ${lowestRiskAgent.risk_type} characteristics`,
                suggested_agents: ['risk-assessment-driven allocation'],
                expected_outcome: 'Significantly reduced portfolio risk',
                time_horizon: 'short-term',
                risk_level: 'low',
                agent_72_metrics: `Risk type: ${lowestRiskAgent.risk_type}, Score: ${lowestRiskAgent.risk_score}/10, Strategies: ${JSON.stringify(lowestRiskAgent.mitigation_strategies)}`
            }
        });
    }
    
    return recommendations;
}

// Generate investment opportunities
async function generateInvestmentOpportunities(userProfile: any, minimaxApiKey: string) {
    const opportunities = [];
    
    // Basic opportunity templates based on risk profile
    if (userProfile.risk_tolerance === 'conservative') {
        opportunities.push({
            opportunity_type: 'bond',
            symbol: 'BND',
            company_name: 'Vanguard Total Bond Market ETF',
            sector: 'Fixed Income',
            current_price: 75.50,
            target_price: 78.00,
            recommendation_score: 75,
            reasoning: 'Stable income generation suitable for conservative investors',
            risk_assessment: 'Low',
            expected_return: 4.5,
            time_horizon: 'medium_term'
        });
        
        opportunities.push({
            opportunity_type: 'etf',
            symbol: 'VTI',
            company_name: 'Vanguard Total Stock Market ETF',
            sector: 'Large Cap',
            current_price: 250.00,
            target_price: 265.00,
            recommendation_score: 70,
            reasoning: 'Broad market exposure with low fees',
            risk_assessment: 'Medium',
            expected_return: 8.5,
            time_horizon: 'long_term'
        });
    } else {
        opportunities.push({
            opportunity_type: 'crypto',
            symbol: 'BTC',
            company_name: 'Bitcoin',
            sector: 'Cryptocurrency',
            current_price: 45000.00,
            target_price: 52000.00,
            recommendation_score: 65,
            reasoning: 'High growth potential but volatile',
            risk_assessment: 'High',
            expected_return: 25.0,
            time_horizon: 'long_term'
        });
        
        opportunities.push({
            opportunity_type: 'stock',
            symbol: 'AAPL',
            company_name: 'Apple Inc.',
            sector: 'Technology',
            current_price: 175.00,
            target_price: 190.00,
            recommendation_score: 80,
            reasoning: 'Strong fundamentals and market position',
            risk_assessment: 'Medium',
            expected_return: 12.0,
            time_horizon: 'medium_term'
        });
    }
    
    return opportunities;
}

// Perform portfolio analysis
async function performPortfolioAnalysis(portfolio: any, userProfile: any, minimaxApiKey: string) {
    const analysis = {
        overall_score: 0,
        strengths: [],
        weaknesses: [],
        recommendations: [],
        risk_assessment: 'medium',
        diversification_analysis: {},
        performance_metrics: {}
    };
    
    // Basic analysis based on available data
    if (portfolio.portfolio_risk_score > 0.7 && userProfile?.risk_tolerance === 'conservative') {
        analysis.weaknesses.push('Portfolio risk level exceeds your stated tolerance');
        analysis.recommendations.push('Consider rebalancing to lower-risk assets');
    }
    
    if (portfolio.diversification_score < 0.5) {
        analysis.weaknesses.push('Portfolio is not well diversified');
        analysis.recommendations.push('Add assets from different sectors and geographies');
    }
    
    analysis.overall_score = Math.round((portfolio.diversification_score || 0.5) * 100);
    
    if (analysis.overall_score >= 80) {
        analysis.strengths.push('Well-diversified portfolio');
    }
    
    return analysis;
}

// Helper function to get default profile
function getDefaultProfile() {
    return {
        risk_tolerance: 'moderate',
        investment_horizon: 'medium_term',
        portfolio_size_category: 'medium',
        diversification_preference: 'balanced',
        geographic_preference: 'global'
    };
}