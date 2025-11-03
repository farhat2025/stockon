// Agent #72 - Financial Performance Analyzer
// Pure mathematical logic for calculating ROI, performance scores, and financial metrics
// No LLM dependencies - all calculations are deterministic

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.78.0';

interface Agent {
  id: number;
  name: string;
  category: string;
  tier: string;
  status: string;
  metrics?: {
    revenue?: number;
    roi?: number;
    riskLevel?: number;
    users?: number;
  };
  targetRoles?: string[];
}

interface FinancialMetrics {
  agent_id: number;
  period_start: string;
  period_end: string;
  total_revenue: number;
  total_investments: number;
  total_expenses: number;
  roi_percentage: number;
  annualized_roi: number;
  performance_score: number;
  efficiency_score: number;
  growth_score: number;
  stability_score: number;
  risk_level: number;
  market_performance: number;
  data_quality_score: number;
}

interface FinancialDataPoint {
  agent_id: number;
  metric_name: string;
  metric_value: number;
  recorded_at: string;
  data_source: string;
}

// Agent #72 Core Financial Calculator
class Agent72FinancialCalculator {
  
  /**
   * Calculate ROI percentage
   * ROI = (Net Profit / Total Investment) * 100
   */
  static calculateROI(revenue: number, expenses: number, investments: number): number {
    if (investments === 0) return 0;
    const netProfit = revenue - expenses;
    return (netProfit / investments) * 100;
  }

  /**
   * Calculate annualized ROI based on time period
   * Annualized ROI = ((1 + ROI/100)^(365/days)) - 1) * 100
   */
  static calculateAnnualizedROI(roiPercentage: number, periodDays: number): number {
    if (periodDays === 0) return 0;
    const annualized = Math.pow((1 + roiPercentage / 100), 365 / periodDays) - 1;
    return annualized * 100;
  }

  /**
   * Calculate risk-adjusted ROI using Sharpe ratio-like methodology
   * Risk-adjusted ROI = ROI / (1 + risk_level)
   */
  static calculateRiskAdjustedROI(roi: number, riskLevel: number): number {
    return roi / (1 + Math.max(riskLevel, 0.1));
  }

  /**
   * Calculate performance score (0-100) based on multiple factors
   */
  static calculatePerformanceScore(
    roi: number, 
    revenue: number, 
    users: number, 
    riskLevel: number,
    tier: string
  ): number {
    // Base score from ROI (40% weight)
    let roiScore = 0;
    if (roi > 20) roiScore = 100;
    else if (roi > 10) roiScore = 80;
    else if (roi > 5) roiScore = 60;
    else if (roi > 0) roiScore = 40;
    else roiScore = 20;

    // Revenue efficiency (20% weight)
    const revenueScore = Math.min(100, Math.log10(revenue + 1) * 20);

    // User adoption (20% weight)
    const userScore = Math.min(100, Math.log10(users + 1) * 15);

    // Tier multiplier (10% weight)
    const tierMultiplier = tier === 'PREMIUM' ? 1.2 : tier === 'GOLD' ? 1.1 : 1.0;

    // Risk penalty (10% weight)
    const riskPenalty = riskLevel > 0.7 ? 0.8 : riskLevel > 0.4 ? 0.9 : 1.0;

    const baseScore = (roiScore * 0.4 + revenueScore * 0.2 + userScore * 0.2);
    return Math.min(100, baseScore * tierMultiplier * riskPenalty);
  }

  /**
   * Calculate efficiency score based on revenue per user and cost efficiency
   */
  static calculateEfficiencyScore(revenue: number, users: number, expenses: number): number {
    if (users === 0) return 0;
    
    // Revenue per user
    const revenuePerUser = revenue / users;
    
    // Cost efficiency ratio
    const costEfficiency = revenue / Math.max(expenses, 1);
    
    // Combined efficiency (weighted average)
    const efficiency = (Math.log10(revenuePerUser + 1) * 60 + Math.log10(costEfficiency + 1) * 40);
    return Math.min(100, efficiency);
  }

  /**
   * Calculate growth score based on revenue and user growth trends
   */
  static calculateGrowthScore(currentRevenue: number, previousRevenue: number): number {
    if (previousRevenue === 0) {
      return currentRevenue > 0 ? 80 : 20; // New agent bonus
    }
    
    const growthRate = ((currentRevenue - previousRevenue) / previousRevenue) * 100;
    
    if (growthRate > 50) return 100;
    if (growthRate > 20) return 80;
    if (growthRate > 10) return 60;
    if (growthRate > 0) return 40;
    if (growthRate > -10) return 20;
    return 10;
  }

  /**
   * Calculate stability score based on consistent performance
   */
  static calculateStabilityScore(roiHistory: number[]): number {
    if (roiHistory.length < 2) return 50;
    
    // Calculate coefficient of variation (lower CV = higher stability)
    const mean = roiHistory.reduce((sum, roi) => sum + roi, 0) / roiHistory.length;
    const variance = roiHistory.reduce((sum, roi) => sum + Math.pow(roi - mean, 2), 0) / roiHistory.length;
    const standardDeviation = Math.sqrt(variance);
    const coefficientOfVariation = mean !== 0 ? standardDeviation / Math.abs(mean) : 1;
    
    // Convert to 0-100 scale (lower CV = higher stability score)
    const stabilityScore = Math.max(0, 100 - (coefficientOfVariation * 100));
    return Math.min(100, stabilityScore);
  }

  /**
   * Calculate market performance comparison
   */
  static calculateMarketPerformance(agentROI: number, marketAverageROI: number): number {
    if (marketAverageROI === 0) return 0;
    return ((agentROI - marketAverageROI) / Math.abs(marketAverageROI)) * 100;
  }

  /**
   * Calculate data quality score based on completeness and freshness
   */
  static calculateDataQualityScore(dataPoints: number, lastUpdate: Date): number {
    const daysSinceUpdate = (Date.now() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24);
    
    let score = 0;
    
    // Data completeness (50% weight)
    score += Math.min(50, dataPoints * 10);
    
    // Data freshness (50% weight)
    if (daysSinceUpdate <= 1) score += 50;
    else if (daysSinceUpdate <= 7) score += 40;
    else if (daysSinceUpdate <= 30) score += 30;
    else if (daysSinceUpdate <= 90) score += 20;
    else score += 10;
    
    return score;
  }
}

// Main Agent #72 Edge Function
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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { action, agent_id, period_start, period_end, data } = await req.json();

    console.log('Agent #72 - Financial Performance Analyzer:', { action, agent_id });

    switch (action) {
      case 'calculate_metrics':
        return await calculateAgentMetrics(supabaseClient, agent_id, period_start, period_end);
        
      case 'update_financial_data':
        return await updateFinancialData(supabaseClient, agent_id, data);
        
      case 'generate_rankings':
        return await generateAgentRankings(supabaseClient, period_start, period_end);
        
      case 'analyze_portfolio':
        return await analyzePortfolio(supabaseClient, data.user_id, data.portfolio_id);
        
      case 'create_analysis_job':
        return await createAnalysisJob(supabaseClient, data);
        
      case 'get_insights':
        return await getFinancialInsights(supabaseClient, data.user_id, data.agent_id);
        
      case 'calculate_risk_adjusted_metrics':
        return await calculateRiskAdjustedMetrics(supabaseClient, agent_id, data);
        
      default:
        throw new Error(`Unknown action: ${action}`);
    }

  } catch (error) {
    console.error('Agent #72 Error:', error);
    return new Response(
      JSON.stringify({
        error: {
          code: 'AGENT_72_ERROR',
          message: error.message
        }
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});

// Calculate comprehensive financial metrics for an agent
async function calculateAgentMetrics(
  supabaseClient: any, 
  agentId: number, 
  periodStart: string, 
  periodEnd: string
) {
  // Fetch agent data
  const { data: agentData, error: agentError } = await supabaseClient
    .from('agents')
    .select('*')
    .eq('id', agentId)
    .single();

  if (agentError) throw agentError;

  const agent = agentData as Agent;
  
  // Get previous period data for growth calculation
  const { data: previousMetrics } = await supabaseClient
    .from('financial_metrics')
    .select('*')
    .eq('agent_id', agentId)
    .order('period_start', { ascending: false })
    .limit(1)
    .single();

  // Calculate core financial metrics
  const totalRevenue = agent.metrics?.revenue || 0;
  const totalExpenses = totalRevenue * 0.3; // Estimate expenses as 30% of revenue
  const totalInvestments = totalRevenue * 0.1; // Estimate investments as 10% of revenue
  const riskLevel = agent.metrics?.riskLevel || 0.5;

  // Calculate ROI and performance scores
  const roiPercentage = Agent72FinancialCalculator.calculateROI(totalRevenue, totalExpenses, totalInvestments);
  const periodDays = Math.ceil((new Date(periodEnd).getTime() - new Date(periodStart).getTime()) / (1000 * 60 * 60 * 24));
  const annualizedRoi = Agent72FinancialCalculator.calculateAnnualizedROI(roiPercentage, periodDays);
  const riskAdjustedRoi = Agent72FinancialCalculator.calculateRiskAdjustedROI(roiPercentage, riskLevel);

  // Performance scores
  const performanceScore = Agent72FinancialCalculator.calculatePerformanceScore(
    roiPercentage, totalRevenue, agent.metrics?.users || 0, riskLevel, agent.tier
  );
  
  const efficiencyScore = Agent72FinancialCalculator.calculateEfficiencyScore(
    totalRevenue, agent.metrics?.users || 0, totalExpenses
  );

  const growthScore = Agent72FinancialCalculator.calculateGrowthScore(
    totalRevenue, previousMetrics?.total_revenue || 0
  );

  // Get stability from historical data
  const { data: roiHistory } = await supabaseClient
    .from('financial_metrics')
    .select('roi_percentage')
    .eq('agent_id', agentId)
    .order('period_start', { ascending: false })
    .limit(6);

  const stabilityScore = Agent72FinancialCalculator.calculateStabilityScore(
    roiHistory?.map(r => r.roi_percentage) || [roiPercentage]
  );

  // Get market averages for comparison
  const { data: marketData } = await supabaseClient
    .rpc('get_market_averages', { 
      category_filter: agent.category,
      tier_filter: agent.tier 
    });

  const marketAverageRoi = marketData?.average_roi || 10;
  const marketPerformance = Agent72FinancialCalculator.calculateMarketPerformance(roiPercentage, marketAverageRoi);

  // Calculate data quality score
  const dataQualityScore = Agent72FinancialCalculator.calculateDataQualityScore(
    10, // Assuming 10 data points
    new Date()
  );

  const metrics: FinancialMetrics = {
    agent_id: agentId,
    period_start: periodStart,
    period_end: periodEnd,
    total_revenue: totalRevenue,
    total_investments: totalInvestments,
    total_expenses: totalExpenses,
    roi_percentage: Math.round(roiPercentage * 100) / 100,
    annualized_roi: Math.round(annualizedRoi * 100) / 100,
    performance_score: Math.round(performanceScore),
    efficiency_score: Math.round(efficiencyScore),
    growth_score: Math.round(growthScore),
    stability_score: Math.round(stabilityScore),
    risk_level: riskLevel,
    market_performance: Math.round(marketPerformance * 100) / 100,
    data_quality_score: Math.round(dataQualityScore)
  };

  // Store metrics in database
  const { error: insertError } = await supabaseClient
    .from('financial_metrics')
    .upsert(metrics, { onConflict: 'agent_id,period_start,period_end' });

  if (insertError) throw insertError;

  // Create financial data points
  const dataPoints: FinancialDataPoint[] = [
    {
      agent_id: agentId,
      metric_name: 'revenue',
      metric_value: totalRevenue,
      recorded_at: new Date().toISOString(),
      data_source: 'agent72_calculated'
    },
    {
      agent_id: agentId,
      metric_name: 'roi_percentage',
      metric_value: roiPercentage,
      recorded_at: new Date().toISOString(),
      data_source: 'agent72_calculated'
    },
    {
      agent_id: agentId,
      metric_name: 'performance_score',
      metric_value: performanceScore,
      recorded_at: new Date().toISOString(),
      data_source: 'agent72_calculated'
    }
  ];

  await supabaseClient
    .from('financial_data_points')
    .insert(dataPoints);

  return new Response(
    JSON.stringify({ 
      success: true, 
      agent_id: agentId, 
      metrics: metrics,
      message: 'Financial metrics calculated successfully'
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

// Update financial data for an agent
async function updateFinancialData(supabaseClient: any, agentId: number, data: any) {
  const { error } = await supabaseClient
    .from('financial_data_points')
    .insert({
      agent_id: agentId,
      metric_name: data.metric_name,
      metric_value: data.metric_value,
      data_source: data.data_source || 'manual_update'
    });

  if (error) throw error;

  // Trigger recalculation
  const periodStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(); // Last 30 days
  const periodEnd = new Date().toISOString();

  return await calculateAgentMetrics(supabaseClient, agentId, periodStart, periodEnd);
}

// Generate agent rankings based on performance
async function generateAgentRankings(supabaseClient: any, periodStart: string, periodEnd: string) {
  // Get all agents with their latest metrics
  const { data: metricsData, error } = await supabaseClient
    .from('financial_metrics')
    .select(`
      agent_id,
      roi_percentage,
      performance_score,
      stability_score,
      growth_score,
      risk_level,
      agents!inner(category, tier, name)
    `)
    .gte('period_start', periodStart)
    .lte('period_end', periodEnd);

  if (error) throw error;

  // Calculate rankings
  const agents = metricsData || [];
  
  const bestRoiAgents = [...agents]
    .sort((a, b) => b.roi_percentage - a.roi_percentage)
    .slice(0, 10)
    .map(a => ({ agent_id: a.agent_id, roi: a.roi_percentage, name: a.agents.name }));

  const bestPerformanceAgents = [...agents]
    .sort((a, b) => b.performance_score - a.performance_score)
    .slice(0, 10)
    .map(a => ({ agent_id: a.agent_id, score: a.performance_score, name: a.agents.name }));

  const mostStableAgents = [...agents]
    .sort((a, b) => b.stability_score - a.stability_score)
    .slice(0, 10)
    .map(a => ({ agent_id: a.agent_id, score: a.stability_score, name: a.agents.name }));

  const lowestRiskAgents = [...agents]
    .sort((a, b) => a.risk_level - b.risk_level)
    .slice(0, 10)
    .map(a => ({ agent_id: a.agent_id, risk: a.risk_level, name: a.agents.name }));

  // Calculate market averages
  const marketAverageRoi = agents.length > 0 
    ? agents.reduce((sum, a) => sum + a.roi_percentage, 0) / agents.length 
    : 0;
  
  const marketMedianRoi = [...agents.map(a => a.roi_percentage)]
    .sort((a, b) => a - b)[Math.floor(agents.length / 2)] || 0;

  // Store rankings
  const rankings = {
    ranking_period: 'monthly',
    best_roi_agents: bestRoiAgents,
    best_performance_agents: bestPerformanceAgents,
    most_stable_agents: mostStableAgents,
    lowest_risk_agents: lowestRiskAgents,
    market_average_roi: Math.round(marketAverageRoi * 100) / 100,
    market_median_roi: Math.round(marketMedianRoi * 100) / 100,
    total_market_cap: agents.reduce((sum, a) => sum + (a.agents?.revenue || 0), 0)
  };

  const { error: insertError } = await supabaseClient
    .from('agent_rankings')
    .insert(rankings);

  if (insertError) throw insertError;

  return new Response(
    JSON.stringify({ 
      success: true, 
      rankings: rankings,
      message: 'Agent rankings generated successfully'
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

// Analyze user portfolio performance
async function analyzePortfolio(supabaseClient: any, userId: string, portfolioId?: string) {
  let portfolioQuery = supabaseClient
    .from('portfolio_analysis')
    .select('*')
    .eq('user_id', userId);

  if (portfolioId) {
    portfolioQuery = portfolioQuery.eq('id', portfolioId);
  }

  const { data: portfolios, error } = await portfolioQuery;

  if (error) throw error;
  if (!portfolios || portfolios.length === 0) {
    throw new Error('No portfolios found');
  }

  const portfolio = portfolios[0];

  // Get portfolio holdings
  const { data: holdings, error: holdingsError } = await supabaseClient
    .from('portfolio_holdings')
    .select(`
      *,
      agents!inner(id, name, category, tier, metrics)
    `)
    .eq('portfolio_id', portfolio.id);

  if (holdingsError) throw holdingsError;

  // Calculate portfolio metrics
  const totalInvested = holdings?.reduce((sum, h) => sum + h.investment_amount, 0) || 0;
  const currentValue = holdings?.reduce((sum, h) => sum + h.current_value, 0) || 0;
  const totalReturn = currentValue - totalInvested;
  const portfolioRoi = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

  // Calculate diversification score
  const categoryCount = new Set(holdings?.map(h => h.agents.category)).size;
  const diversificationScore = Math.min(100, categoryCount * 20);

  // Calculate concentration risk
  const maxHoldingPercentage = holdings?.length > 0 
    ? Math.max(...holdings.map(h => (h.investment_amount / totalInvested) * 100))
    : 100;
  const concentrationRisk = Math.min(100, maxHoldingPercentage);

  // Determine performance grade
  let performanceGrade = 'F';
  if (portfolioRoi > 20) performanceGrade = 'A';
  else if (portfolioRoi > 15) performanceGrade = 'B';
  else if (portfolioRoi > 10) performanceGrade = 'C';
  else if (portfolioRoi > 5) performanceGrade = 'D';

  // Check if rebalancing is needed
  const rebalancingNeeded = concentrationRisk > 30 || diversificationScore < 60;

  // Update portfolio
  const { error: updateError } = await supabaseClient
    .from('portfolio_analysis')
    .update({
      total_value: currentValue,
      total_invested: totalInvested,
      current_return: totalReturn,
      portfolio_risk_level: concentrationRisk / 100,
      diversification_score: diversificationScore,
      concentration_risk: concentrationRisk,
      roi_comparison: 0, // TODO: Compare to market benchmark
      performance_grade: performanceGrade,
      rebalancing_needed: rebalancingNeeded,
      updated_at: new Date().toISOString()
    })
    .eq('id', portfolio.id);

  if (updateError) throw updateError;

  return new Response(
    JSON.stringify({ 
      success: true, 
      portfolio_id: portfolio.id,
      analysis: {
        total_invested: totalInvested,
        current_value: currentValue,
        total_return: totalReturn,
        portfolio_roi: Math.round(portfolioRoi * 100) / 100,
        diversification_score: diversificationScore,
        concentration_risk: concentrationRisk,
        performance_grade: performanceGrade,
        rebalancing_needed: rebalancingNeeded,
        holdings_count: holdings?.length || 0
      }
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

// Create analysis job for scheduling
async function createAnalysisJob(supabaseClient: any, jobData: any) {
  const { error } = await supabaseClient
    .from('analysis_jobs')
    .insert({
      job_type: jobData.job_type,
      agent_id: jobData.agent_id,
      user_id: jobData.user_id,
      portfolio_id: jobData.portfolio_id,
      scheduled_for: jobData.scheduled_for || new Date().toISOString()
    });

  if (error) throw error;

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'Analysis job created successfully'
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

// Get financial insights for users
async function getFinancialInsights(supabaseClient: any, userId?: string, agentId?: number) {
  let query = supabaseClient
    .from('financial_insights')
    .select('*')
    .gte('expires_at', new Date().toISOString())
    .order('priority_level', { ascending: false })
    .order('created_at', { ascending: false });

  if (userId) {
    query = query.eq('user_id', userId);
  } else if (agentId) {
    query = query.eq('agent_id', agentId);
  }

  const { data: insights, error } = await query.limit(20);

  if (error) throw error;

  return new Response(
    JSON.stringify({ 
      success: true, 
      insights: insights || [],
      count: insights?.length || 0
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

// Calculate risk-adjusted metrics
async function calculateRiskAdjustedMetrics(supabaseClient: any, agentId: number, data: any) {
  const { data: agentMetrics, error } = await supabaseClient
    .from('financial_metrics')
    .select('*')
    .eq('agent_id', agentId)
    .order('period_start', { ascending: false })
    .limit(10);

  if (error) throw error;
  if (!agentMetrics || agentMetrics.length === 0) {
    throw new Error('No metrics found for agent');
  }

  const metrics = agentMetrics[0];
  
  // Calculate risk-adjusted metrics
  const riskAdjustedRoi = Agent72FinancialCalculator.calculateRiskAdjustedROI(
    metrics.roi_percentage, 
    metrics.risk_level
  );

  const riskAdjustedPerformance = metrics.performance_score * (1 - metrics.risk_level);

  // Calculate Sharpe ratio-like metric
  const sharpeRatio = metrics.roi_percentage / (metrics.risk_level * 100);

  return new Response(
    JSON.stringify({ 
      success: true, 
      agent_id: agentId,
      risk_adjusted_metrics: {
        risk_adjusted_roi: Math.round(riskAdjustedRoi * 100) / 100,
        risk_adjusted_performance: Math.round(riskAdjustedPerformance),
        sharpe_ratio: Math.round(sharpeRatio * 100) / 100,
        risk_level: metrics.risk_level,
        original_roi: metrics.roi_percentage
      }
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}