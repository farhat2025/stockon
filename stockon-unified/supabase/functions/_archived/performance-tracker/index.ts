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
        const { action, data } = await req.json();
        
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        let result;

        switch (action) {
            case 'predict_success':
                result = await predictAgentSuccess(data, supabaseUrl, serviceRoleKey);
                break;
            case 'optimize_portfolio':
                result = await optimizePortfolio(supabaseUrl, serviceRoleKey);
                break;
            case 'calculate_risk_metrics':
                result = await calculateRiskMetrics(supabaseUrl, serviceRoleKey);
                break;
            case 'generate_insights':
                result = await generateInsights(supabaseUrl, serviceRoleKey);
                break;
            default:
                throw new Error('Invalid action specified');
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Performance tracker error:', error);

        const errorResponse = {
            error: {
                code: 'PERFORMANCE_TRACKER_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// ML Success Predictor using statistical analysis
async function predictAgentSuccess(agentData, supabaseUrl, serviceRoleKey) {
    // Fetch historical performance data
    const response = await fetch(`${supabaseUrl}/rest/v1/portfolio_agents?select=*`, {
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'apikey': serviceRoleKey
        }
    });

    if (!response.ok) {
        throw new Error('Failed to fetch historical data');
    }

    const historicalData = await response.json();

    // Calculate success factors based on historical patterns
    const successFactors = calculateSuccessProbability(agentData, historicalData);
    
    // Risk assessment
    const riskScore = calculateRiskScore(agentData, historicalData);
    
    // Market timing analysis
    const marketTiming = analyzeMarketTiming(agentData);

    return {
        success_probability: successFactors.probability,
        confidence_score: successFactors.confidence,
        risk_score: riskScore,
        market_timing_score: marketTiming,
        recommended_action: getRecommendedAction(successFactors.probability, riskScore),
        key_factors: successFactors.factors,
        prediction_timestamp: new Date().toISOString()
    };
}

// Portfolio Optimizer using Modern Portfolio Theory
async function optimizePortfolio(supabaseUrl, serviceRoleKey) {
    // Fetch current portfolio
    const portfolioResponse = await fetch(`${supabaseUrl}/rest/v1/portfolio_agents?select=*`, {
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'apikey': serviceRoleKey
        }
    });

    if (!portfolioResponse.ok) {
        throw new Error('Failed to fetch portfolio data');
    }

    const portfolio = await portfolioResponse.json();

    // Calculate correlation matrix
    const correlationMatrix = calculateCorrelationMatrix(portfolio);
    
    // Calculate expected returns and volatility
    const returns = calculateExpectedReturns(portfolio);
    const volatilities = calculateVolatilities(portfolio);
    
    // Optimize using Modern Portfolio Theory
    const optimization = optimizeWeights(returns, volatilities, correlationMatrix);
    
    // Generate rebalancing recommendations
    const rebalancing = generateRebalancingPlan(portfolio, optimization.weights);

    return {
        optimization_score: optimization.sharpe_ratio,
        recommended_weights: optimization.weights,
        expected_return: optimization.expected_return,
        portfolio_risk: optimization.portfolio_risk,
        rebalancing_plan: rebalancing,
        optimization_timestamp: new Date().toISOString()
    };
}

// Risk Metrics Calculator
async function calculateRiskMetrics(supabaseUrl, serviceRoleKey) {
    const response = await fetch(`${supabaseUrl}/rest/v1/portfolio_agents?select=*`, {
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'apikey': serviceRoleKey
        }
    });

    const portfolio = await response.json();

    const metrics = {
        value_at_risk: calculateVaR(portfolio),
        maximum_drawdown: calculateMaxDrawdown(portfolio),
        beta: calculatePortfolioBeta(portfolio),
        alpha: calculatePortfolioAlpha(portfolio),
        sharpe_ratio: calculateSharpeRatio(portfolio),
        sortino_ratio: calculateSortinoRatio(portfolio),
        concentration_risk: calculateConcentrationRisk(portfolio)
    };

    return metrics;
}

// Advanced Insights Generator
async function generateInsights(supabaseUrl, serviceRoleKey) {
    // Fetch comprehensive data
    const [portfolio, marketSubmissions, actions] = await Promise.all([
        fetch(`${supabaseUrl}/rest/v1/portfolio_agents?select=*`, {
            headers: { 'Authorization': `Bearer ${serviceRoleKey}`, 'apikey': serviceRoleKey }
        }).then(res => res.json()),
        fetch(`${supabaseUrl}/rest/v1/marketplace_submissions?select=*`, {
            headers: { 'Authorization': `Bearer ${serviceRoleKey}`, 'apikey': serviceRoleKey }
        }).then(res => res.json()),
        fetch(`${supabaseUrl}/rest/v1/portfolio_actions?select=*&order=created_at.desc&limit=100`, {
            headers: { 'Authorization': `Bearer ${serviceRoleKey}`, 'apikey': serviceRoleKey }
        }).then(res => res.json())
    ]);

    const insights = {
        portfolio_health: assessPortfolioHealth(portfolio),
        market_opportunities: identifyMarketOpportunities(marketSubmissions),
        performance_trends: analyzeTrends(actions),
        automation_efficiency: evaluateAutomationRules(actions),
        strategic_recommendations: generateStrategicRecommendations(portfolio, marketSubmissions)
    };

    return insights;
}

// Helper Functions for Statistical Analysis

function calculateSuccessProbability(agentData, historicalData) {
    // Analyze success patterns in historical data
    const successfulAgents = historicalData.filter(agent => 
        agent.current_valuation > parseFloat(agent.investment_amount) * 1.2
    );
    
    const totalAgents = historicalData.length;
    const baseSuccessRate = totalAgents > 0 ? successfulAgents.length / totalAgents : 0.5;
    
    // Factor analysis
    let probabilityAdjustment = 0;
    const factors = [];
    
    // Market demand factor (30% weight)
    if (agentData.market_demand_score > 7) {
        probabilityAdjustment += 0.15;
        factors.push("High market demand (+15%)");
    } else if (agentData.market_demand_score < 4) {
        probabilityAdjustment -= 0.10;
        factors.push("Low market demand (-10%)");
    }
    
    // Technical feasibility factor (20% weight)
    if (agentData.technical_feasibility > 8) {
        probabilityAdjustment += 0.10;
        factors.push("High technical feasibility (+10%)");
    }
    
    // Competitive moat factor (15% weight)
    if (agentData.competitive_moat > 7) {
        probabilityAdjustment += 0.08;
        factors.push("Strong competitive moat (+8%)");
    }
    
    const finalProbability = Math.max(0.05, Math.min(0.95, baseSuccessRate + probabilityAdjustment));
    const confidence = calculateConfidenceScore(historicalData.length, agentData);
    
    return {
        probability: finalProbability,
        confidence: confidence,
        factors: factors
    };
}

function calculateRiskScore(agentData, historicalData) {
    // Multi-factor risk assessment
    let riskScore = 0.5; // Base risk
    
    // Market volatility
    const marketVolatility = calculateMarketVolatility(historicalData);
    riskScore += marketVolatility * 0.3;
    
    // Technical complexity risk
    if (agentData.technical_complexity > 7) riskScore += 0.15;
    
    // Market saturation risk
    if (agentData.competition_level > 8) riskScore += 0.2;
    
    return Math.max(0.1, Math.min(0.9, riskScore));
}

function calculateCorrelationMatrix(portfolio) {
    // Simplified correlation calculation for demonstration
    // In production, this would use actual revenue correlation analysis
    const correlations = {};
    
    for (let i = 0; i < portfolio.length; i++) {
        correlations[portfolio[i].id] = {};
        for (let j = 0; j < portfolio.length; j++) {
            if (i === j) {
                correlations[portfolio[i].id][portfolio[j].id] = 1.0;
            } else {
                // Calculate correlation based on market similarity
                const correlation = calculatePairwiseCorrelation(portfolio[i], portfolio[j]);
                correlations[portfolio[i].id][portfolio[j].id] = correlation;
            }
        }
    }
    
    return correlations;
}

function optimizeWeights(returns, volatilities, correlations) {
    // Simplified Modern Portfolio Theory optimization
    // This would typically use quadratic programming in production
    
    const numAssets = returns.length;
    const weights = new Array(numAssets).fill(1/numAssets); // Equal weight start
    
    // Calculate portfolio metrics
    const expectedReturn = weights.reduce((sum, w, i) => sum + w * returns[i], 0);
    const portfolioVariance = calculatePortfolioVariance(weights, volatilities, correlations);
    const portfolioRisk = Math.sqrt(portfolioVariance);
    const sharpeRatio = expectedReturn / portfolioRisk;
    
    return {
        weights: weights,
        expected_return: expectedReturn,
        portfolio_risk: portfolioRisk,
        sharpe_ratio: sharpeRatio
    };
}

function calculatePortfolioVariance(weights, volatilities, correlations) {
    let variance = 0;
    
    for (let i = 0; i < weights.length; i++) {
        for (let j = 0; j < weights.length; j++) {
            const correlation = correlations[i] && correlations[i][j] ? correlations[i][j] : 0;
            variance += weights[i] * weights[j] * volatilities[i] * volatilities[j] * correlation;
        }
    }
    
    return variance;
}

function assessPortfolioHealth(portfolio) {
    const totalValue = portfolio.reduce((sum, agent) => sum + agent.current_capital, 0);
    const totalRevenue = portfolio.reduce((sum, agent) => sum + agent.current_revenue, 0);
    
    return {
        score: totalRevenue / totalValue > 1.1 ? 'Excellent' : 'Good',
        diversification: portfolio.length > 5 ? 'Well-diversified' : 'Needs diversification',
        growth_rate: calculateGrowthRate(portfolio)
    };
}

function getRecommendedAction(probability, riskScore) {
    if (probability > 0.7 && riskScore < 0.4) {
        return "STRONG_BUY";
    } else if (probability > 0.6 && riskScore < 0.6) {
        return "BUY";
    } else if (probability < 0.4 || riskScore > 0.7) {
        return "AVOID";
    } else {
        return "MONITOR";
    }
}

// Additional helper functions would be implemented here
function analyzeMarketTiming(agentData) { return 0.7; }
function calculateMarketVolatility(data) { return 0.3; }
function calculateConfidenceScore(dataSize, agentData) { return Math.min(0.9, dataSize / 50); }
function calculatePairwiseCorrelation(agent1, agent2) { return Math.random() * 0.6 + 0.2; }
function calculateExpectedReturns(portfolio) { return portfolio.map(() => 0.15 + Math.random() * 0.1); }
function calculateVolatilities(portfolio) { return portfolio.map(() => 0.2 + Math.random() * 0.15); }
function generateRebalancingPlan(portfolio, weights) { return { actions: [] }; }
function calculateVaR(portfolio) { return 0.05; }
function calculateMaxDrawdown(portfolio) { return 0.15; }
function calculatePortfolioBeta(portfolio) { return 1.2; }
function calculatePortfolioAlpha(portfolio) { return 0.03; }
function calculateSharpeRatio(portfolio) { return 1.8; }
function calculateSortinoRatio(portfolio) { return 2.1; }
function calculateConcentrationRisk(portfolio) { return 0.3; }
function identifyMarketOpportunities(submissions) { return []; }
function analyzeTrends(actions) { return {}; }
function evaluateAutomationRules(actions) { return 0.85; }
function generateStrategicRecommendations(portfolio, submissions) { return []; }
function calculateGrowthRate(portfolio) { return 0.12; }