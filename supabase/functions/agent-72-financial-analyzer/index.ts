// Agent #72: Financial Performance Analyzer
// Edge Function for calculating ROI, performance scores, and risk assessments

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
        const requestData = await req.json();
        const { agent_id, action = 'analyze', financial_data = {} } = requestData;

        let result = {};

        switch (action) {
            case 'analyze':
                result = await performFinancialAnalysis(agent_id, financial_data);
                break;
            case 'calculate_roi':
                result = await calculateROI(financial_data);
                break;
            case 'assess_risk':
                result = await assessRisk(agent_id, financial_data);
                break;
            case 'generate_portfolio_metrics':
                result = await generatePortfolioMetrics(agent_id);
                break;
            default:
                throw new Error(`Unknown action: ${action}`);
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Agent 72 Financial Analysis Error:', error);
        const errorResponse = {
            error: {
                code: 'FINANCIAL_ANALYSIS_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// Financial Analysis Function
async function performFinancialAnalysis(agentId: string, financialData: any) {
    const roi = await calculateROI(financialData);
    const riskAssessment = await assessRisk(agentId, financialData);
    const performanceScore = calculatePerformanceScore(roi, riskAssessment);
    
    const analysis = {
        agent_id: agentId,
        roi_percentage: roi.roi_percentage,
        performance_score: performanceScore,
        risk_assessment: riskAssessment,
        analysis_timestamp: new Date().toISOString(),
        recommendation: generateRecommendation(performanceScore, riskAssessment.risk_score)
    };

    return analysis;
}

// ROI Calculation Function
async function calculateROI(financialData: any) {
    const {
        initial_investment = 0,
        current_value = 0,
        total_returns = 0,
        time_period_months = 12
    } = financialData;

    let roiPercentage = 0;
    let annualizedReturn = 0;

    if (initial_investment > 0) {
        const absoluteReturn = current_value - initial_investment;
        roiPercentage = (absoluteReturn / initial_investment) * 100;
        
        // Annualized return calculation
        const monthsElapsed = time_period_months;
        if (monthsElapsed > 0) {
            annualizedReturn = Math.pow((current_value / initial_investment), (12 / monthsElapsed)) - 1;
            annualizedReturn *= 100;
        }
    }

    const riskAdjustedReturn = roiPercentage * calculateRiskMultiplier(financialData.risk_factors || []);

    return {
        roi_percentage: Math.round(roiPercentage * 100) / 100,
        annualized_return: Math.round(annualizedReturn * 100) / 100,
        absolute_return: current_value - initial_investment,
        risk_adjusted_return: Math.round(riskAdjustedReturn * 100) / 100
    };
}

// Risk Assessment Function
async function assessRisk(agentId: string, financialData: any) {
    const {
        market_volatility = 0.15,
        liquidity_ratio = 0.8,
        concentration_risk = 0.2,
        sector_risk = 0.3
    } = financialData;

    // Calculate composite risk score (0-10 scale)
    let riskScore = 0;
    
    // Market volatility risk (0-3 points)
    if (market_volatility > 0.3) riskScore += 3;
    else if (market_volatility > 0.2) riskScore += 2;
    else if (market_volatility > 0.1) riskScore += 1;
    
    // Liquidity risk (0-3 points)
    if (liquidity_ratio < 0.5) riskScore += 3;
    else if (liquidity_ratio < 0.7) riskScore += 2;
    else if (liquidity_ratio < 0.9) riskScore += 1;
    
    // Concentration risk (0-2 points)
    if (concentration_risk > 0.5) riskScore += 2;
    else if (concentration_risk > 0.3) riskScore += 1;
    
    // Sector risk (0-2 points)
    if (sector_risk > 0.4) riskScore += 2;
    else if (sector_risk > 0.2) riskScore += 1;

    const riskLevel = getRiskLevel(riskScore);
    const mitigationStrategies = generateMitigationStrategies(riskScore, {
        market_volatility,
        liquidity_ratio,
        concentration_risk,
        sector_risk
    });

    return {
        risk_score: Math.round(riskScore * 10) / 10,
        risk_level: riskLevel,
        risk_factors: {
            market_volatility,
            liquidity_ratio,
            concentration_risk,
            sector_risk
        },
        mitigation_strategies: mitigationStrategies
    };
}

// Performance Score Calculation (0-100 scale)
function calculatePerformanceScore(roi: any, riskAssessment: any): number {
    const { roi_percentage, risk_adjusted_return } = roi;
    const { risk_score } = riskAssessment;
    
    // Base score from ROI (40% weight)
    let roiScore = 0;
    if (roi_percentage > 20) roiScore = 100;
    else if (roi_percentage > 15) roiScore = 85;
    else if (roi_percentage > 10) roiScore = 70;
    else if (roi_percentage > 5) roiScore = 55;
    else if (roi_percentage > 0) roiScore = 40;
    else roiScore = 20;
    
    // Risk-adjusted return score (30% weight)
    let riskAdjustedScore = 0;
    if (risk_adjusted_return > 15) riskAdjustedScore = 100;
    else if (risk_adjusted_return > 10) riskAdjustedScore = 80;
    else if (risk_adjusted_return > 5) riskAdjustedScore = 60;
    else if (risk_adjusted_return > 0) riskAdjustedScore = 40;
    else riskAdjustedScore = 20;
    
    // Risk penalty (30% weight)
    let riskPenalty = 0;
    if (risk_score > 7) riskPenalty = -30;
    else if (risk_score > 5) riskPenalty = -20;
    else if (risk_score > 3) riskPenalty = -10;
    
    const totalScore = (roiScore * 0.4) + (riskAdjustedScore * 0.3) + riskPenalty;
    return Math.max(0, Math.min(100, Math.round(totalScore)));
}

// Risk Level Determination
function getRiskLevel(riskScore: number): string {
    if (riskScore <= 2) return "Low Risk";
    if (riskScore <= 4) return "Moderate Risk";
    if (riskScore <= 6) return "Medium Risk";
    if (riskScore <= 8) return "High Risk";
    return "Very High Risk";
}

// Risk Multiplier Calculation
function calculateRiskMultiplier(riskFactors: any[]): number {
    // Reduces return based on risk level
    const riskMultiplier = 1 - (riskFactors.length * 0.05);
    return Math.max(0.5, riskMultiplier);
}

// Mitigation Strategy Generator
function generateMitigationStrategies(riskScore: number, riskFactors: any): string[] {
    const strategies = [];
    
    if (riskFactors.market_volatility > 0.2) {
        strategies.push("Implement hedging strategies to reduce market exposure");
    }
    if (riskFactors.liquidity_ratio < 0.8) {
        strategies.push("Increase liquidity reserves to maintain operational flexibility");
    }
    if (riskFactors.concentration_risk > 0.3) {
        strategies.push("Diversify portfolio to reduce concentration risk");
    }
    if (riskFactors.sector_risk > 0.25) {
        strategies.push("Monitor sector-specific risks and adjust exposure accordingly");
    }
    if (riskScore > 6) {
        strategies.push("Consider reducing position sizes to manage overall portfolio risk");
    }
    
    if (strategies.length === 0) {
        strategies.push("Current risk levels are within acceptable parameters");
    }
    
    return strategies;
}

// Portfolio Metrics Generator
async function generatePortfolioMetrics(agentId: string) {
    // This would integrate with the portfolio_performance table
    // For now, returning mock metrics based on typical financial analysis
    
    const mockMetrics = {
        agent_id: agentId,
        total_portfolio_value: 2500000,
        daily_change: 12500,
        daily_change_percent: 0.5,
        sharpe_ratio: 1.25,
        beta: 0.95,
        alpha: 2.3,
        volatility: 12.5,
        max_drawdown: -8.2,
        win_rate: 68.5,
        profit_factor: 1.85,
        generated_at: new Date().toISOString()
    };
    
    return mockMetrics;
}

// Recommendation Generator
function generateRecommendation(performanceScore: number, riskScore: number): string {
    if (performanceScore >= 80 && riskScore <= 3) {
        return "Excellent performance with low risk. Consider scaling up allocation.";
    } else if (performanceScore >= 70 && riskScore <= 5) {
        return "Strong performance with moderate risk. Maintain current strategy.";
    } else if (performanceScore >= 60) {
        return "Above average performance. Monitor risk factors closely.";
    } else if (performanceScore >= 50) {
        return "Average performance. Consider portfolio optimization.";
    } else if (performanceScore >= 30) {
        return "Below average performance. Review investment strategy and risk management.";
    } else {
        return "Poor performance. Immediate strategy review and risk mitigation recommended.";
    }
}