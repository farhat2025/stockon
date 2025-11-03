// ================================================================
// INTELLIGENT PORTFOLIO REBALANCING EDGE FUNCTION
// Modern Portfolio Theory & Auto-diversification
// ================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
  'Access-Control-Max-Age': '86400',
};

// ================================================================
// TYPES & INTERFACES
// ================================================================

interface AgentAllocation {
  agent_id: string;
  agent_name: string;
  current_allocation: number;
  target_allocation: number;
  current_amount: number;
  expected_return: number;
  volatility: number;
  sharpe_ratio: number;
}

interface PortfolioMetrics {
  total_value: number;
  expected_return: number;
  volatility: number;
  sharpe_ratio: number;
  diversification_score: number;
}

interface EfficientFrontierPoint {
  target_return: number;
  volatility: number;
  sharpe_ratio: number;
  allocations: Record<string, number>;
  is_optimal: boolean;
}

interface CorrelationMatrix {
  [agentId: string]: {
    [agentId: string]: number;
  };
}

// ================================================================
// MODERN PORTFOLIO THEORY ALGORITHMS
// ================================================================

class PortfolioOptimizer {
  private riskFreeRate = 0.04; // 4% risk-free rate

  /**
   * Calculate portfolio expected return
   */
  calculatePortfolioReturn(allocations: AgentAllocation[]): number {
    return allocations.reduce((sum, agent) => {
      return sum + (agent.target_allocation / 100) * agent.expected_return;
    }, 0);
  }

  /**
   * Calculate portfolio volatility (standard deviation)
   * Using correlation matrix for accurate calculation
   */
  calculatePortfolioVolatility(
    allocations: AgentAllocation[],
    correlationMatrix: CorrelationMatrix
  ): number {
    let variance = 0;

    // Calculate variance using correlation matrix
    for (let i = 0; i < allocations.length; i++) {
      for (let j = 0; j < allocations.length; j++) {
        const agent_i = allocations[i];
        const agent_j = allocations[j];
        const weight_i = agent_i.target_allocation / 100;
        const weight_j = agent_j.target_allocation / 100;
        
        // Get correlation (default to 0 if not found)
        const correlation = correlationMatrix[agent_i.agent_id]?.[agent_j.agent_id] ?? 
                           (i === j ? 1 : 0);
        
        variance += weight_i * weight_j * agent_i.volatility * agent_j.volatility * correlation;
      }
    }

    return Math.sqrt(variance);
  }

  /**
   * Calculate Sharpe Ratio
   * (Return - Risk-free rate) / Volatility
   */
  calculateSharpeRatio(expectedReturn: number, volatility: number): number {
    if (volatility === 0) return 0;
    return (expectedReturn - this.riskFreeRate) / volatility;
  }

  /**
   * Calculate diversification score (0-100)
   * Based on Herfindahl-Hirschman Index (HHI)
   */
  calculateDiversificationScore(allocations: AgentAllocation[]): number {
    // HHI: Sum of squared allocations
    const hhi = allocations.reduce((sum, agent) => {
      return sum + Math.pow(agent.target_allocation / 100, 2);
    }, 0);

    // Convert to diversification score (inverse of concentration)
    // HHI ranges from 1/n to 1, we want score from 100 to 0
    const maxHHI = 1.0; // Maximum concentration (one agent has everything)
    const minHHI = 1 / allocations.length; // Perfect diversification
    
    const diversificationScore = ((maxHHI - hhi) / (maxHHI - minHHI)) * 100;
    return Math.max(0, Math.min(100, diversificationScore));
  }

  /**
   * Optimize portfolio using Mean-Variance Optimization
   * Maximize Sharpe Ratio
   */
  optimizePortfolio(
    agents: AgentAllocation[],
    correlationMatrix: CorrelationMatrix,
    riskProfile: any
  ): AgentAllocation[] {
    const maxIterations = 1000;
    const learningRate = 0.01;
    
    // Initialize with equal weights
    let weights = agents.map(() => 1 / agents.length);
    let bestSharpe = -Infinity;
    let bestWeights = [...weights];

    // Gradient ascent to maximize Sharpe ratio
    for (let iter = 0; iter < maxIterations; iter++) {
      // Calculate current metrics
      const allocations = agents.map((agent, i) => ({
        ...agent,
        target_allocation: weights[i] * 100
      }));

      const portfolioReturn = this.calculatePortfolioReturn(allocations);
      const portfolioVolatility = this.calculatePortfolioVolatility(allocations, correlationMatrix);
      const sharpeRatio = this.calculateSharpeRatio(portfolioReturn, portfolioVolatility);

      // Update best if improved
      if (sharpeRatio > bestSharpe) {
        bestSharpe = sharpeRatio;
        bestWeights = [...weights];
      }

      // Gradient calculation (simplified)
      const gradients = weights.map((w, i) => {
        const epsilon = 0.001;
        const weightsPlus = [...weights];
        weightsPlus[i] += epsilon;
        
        // Normalize
        const sum = weightsPlus.reduce((a, b) => a + b, 0);
        weightsPlus.forEach((_, j) => weightsPlus[j] /= sum);

        const allocsPlus = agents.map((agent, j) => ({
          ...agent,
          target_allocation: weightsPlus[j] * 100
        }));

        const returnPlus = this.calculatePortfolioReturn(allocsPlus);
        const volPlus = this.calculatePortfolioVolatility(allocsPlus, correlationMatrix);
        const sharpePlus = this.calculateSharpeRatio(returnPlus, volPlus);

        return (sharpePlus - sharpeRatio) / epsilon;
      });

      // Update weights
      weights = weights.map((w, i) => w + learningRate * gradients[i]);
      
      // Apply constraints
      weights = weights.map(w => Math.max(0.01, Math.min(riskProfile.max_single_allocation / 100, w)));
      
      // Normalize to sum to 1
      const sum = weights.reduce((a, b) => a + b, 0);
      weights = weights.map(w => w / sum);
    }

    // Return optimized allocations
    return agents.map((agent, i) => ({
      ...agent,
      target_allocation: bestWeights[i] * 100
    }));
  }

  /**
   * Calculate Efficient Frontier
   * Returns multiple portfolio configurations along the frontier
   */
  calculateEfficientFrontier(
    agents: AgentAllocation[],
    correlationMatrix: CorrelationMatrix,
    numPoints: number = 20
  ): EfficientFrontierPoint[] {
    const frontierPoints: EfficientFrontierPoint[] = [];
    
    // Calculate min and max returns
    const returns = agents.map(a => a.expected_return);
    const minReturn = Math.min(...returns);
    const maxReturn = Math.max(...returns);
    
    // Generate points along the frontier
    for (let i = 0; i < numPoints; i++) {
      const targetReturn = minReturn + (maxReturn - minReturn) * (i / (numPoints - 1));
      
      // Find optimal allocation for this target return
      const allocation = this.optimizeForTargetReturn(agents, correlationMatrix, targetReturn);
      const volatility = this.calculatePortfolioVolatility(allocation, correlationMatrix);
      const actualReturn = this.calculatePortfolioReturn(allocation);
      const sharpeRatio = this.calculateSharpeRatio(actualReturn, volatility);
      
      frontierPoints.push({
        target_return: actualReturn,
        volatility: volatility,
        sharpe_ratio: sharpeRatio,
        allocations: allocation.reduce((acc, agent) => {
          acc[agent.agent_id] = agent.target_allocation;
          return acc;
        }, {} as Record<string, number>),
        is_optimal: false
      });
    }

    // Mark the point with highest Sharpe ratio as optimal
    const maxSharpeIndex = frontierPoints.reduce((maxIdx, point, idx, arr) => 
      point.sharpe_ratio > arr[maxIdx].sharpe_ratio ? idx : maxIdx
    , 0);
    frontierPoints[maxSharpeIndex].is_optimal = true;

    return frontierPoints;
  }

  /**
   * Optimize for a target return level
   */
  private optimizeForTargetReturn(
    agents: AgentAllocation[],
    correlationMatrix: CorrelationMatrix,
    targetReturn: number
  ): AgentAllocation[] {
    // Simplified: distribute based on proximity to target return
    const totalWeight = agents.reduce((sum, agent) => {
      const weight = Math.max(0, 1 - Math.abs(agent.expected_return - targetReturn) / targetReturn);
      return sum + weight;
    }, 0);

    return agents.map(agent => {
      const weight = Math.max(0, 1 - Math.abs(agent.expected_return - targetReturn) / targetReturn);
      return {
        ...agent,
        target_allocation: (weight / totalWeight) * 100
      };
    });
  }

  /**
   * Calculate risk-adjusted performance metrics
   */
  calculateRiskMetrics(allocations: AgentAllocation[], correlationMatrix: CorrelationMatrix): PortfolioMetrics {
    const totalValue = allocations.reduce((sum, a) => sum + a.current_amount, 0);
    const expectedReturn = this.calculatePortfolioReturn(allocations);
    const volatility = this.calculatePortfolioVolatility(allocations, correlationMatrix);
    const sharpeRatio = this.calculateSharpeRatio(expectedReturn, volatility);
    const diversificationScore = this.calculateDiversificationScore(allocations);

    return {
      total_value: totalValue,
      expected_return: expectedReturn,
      volatility: volatility,
      sharpe_ratio: sharpeRatio,
      diversification_score: diversificationScore
    };
  }
}

// ================================================================
// MAIN HANDLER
// ================================================================

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action, data } = await req.json();

    const optimizer = new PortfolioOptimizer();

    // Route to appropriate handler
    switch (action) {
      case 'calculate_optimal_allocation':
        return await calculateOptimalAllocation(supabase, optimizer, data);
      
      case 'check_rebalancing_needed':
        return await checkRebalancingNeeded(supabase, optimizer);
      
      case 'execute_rebalancing':
        return await executeRebalancing(supabase, optimizer, data);
      
      case 'get_efficient_frontier':
        return await getEfficientFrontier(supabase, optimizer, data);
      
      case 'get_correlation_analysis':
        return await getCorrelationAnalysis(supabase);
      
      case 'get_portfolio_metrics':
        return await getPortfolioMetrics(supabase, optimizer);
      
      case 'simulate_allocation':
        return await simulateAllocation(supabase, optimizer, data);
      
      case 'get_rebalancing_history':
        return await getRebalancingHistory(supabase, data);
      
      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// ================================================================
// ACTION HANDLERS
// ================================================================

/**
 * Calculate optimal portfolio allocation
 */
async function calculateOptimalAllocation(supabase: any, optimizer: PortfolioOptimizer, data: any) {
  const { risk_profile_id } = data;

  // Get risk profile
  const { data: riskProfile } = await supabase
    .from('risk_profiles')
    .select('*')
    .eq('id', risk_profile_id)
    .single();

  if (!riskProfile) {
    throw new Error('Risk profile not found');
  }

  // Get current allocations with agent details
  const { data: allocations } = await supabase
    .from('portfolio_allocations')
    .select(`
      *,
      agent:portfolio_agents(
        id, name, allocated_capital, current_revenue,
        status, success_probability
      )
    `)
    .eq('risk_profile_id', risk_profile_id);

  // Get correlation matrix
  const correlationMatrix = await buildCorrelationMatrix(supabase, allocations);

  // Get performance metrics for each agent
  const agentAllocations: AgentAllocation[] = await Promise.all(
    allocations.map(async (alloc: any) => {
      const metrics = await getAgentMetrics(supabase, alloc.agent.id);
      return {
        agent_id: alloc.agent.id,
        agent_name: alloc.agent.name,
        current_allocation: alloc.current_allocation,
        target_allocation: alloc.target_allocation,
        current_amount: alloc.current_amount,
        expected_return: metrics.expected_return,
        volatility: metrics.volatility,
        sharpe_ratio: metrics.sharpe_ratio
      };
    })
  );

  // Optimize portfolio
  const optimizedAllocations = optimizer.optimizePortfolio(agentAllocations, correlationMatrix, riskProfile);

  // Calculate metrics before and after
  const currentMetrics = optimizer.calculateRiskMetrics(agentAllocations, correlationMatrix);
  const optimizedMetrics = optimizer.calculateRiskMetrics(optimizedAllocations, correlationMatrix);

  return new Response(
    JSON.stringify({
      success: true,
      data: {
        current_metrics: currentMetrics,
        optimized_metrics: optimizedMetrics,
        optimized_allocations: optimizedAllocations,
        improvement: {
          sharpe_ratio: optimizedMetrics.sharpe_ratio - currentMetrics.sharpe_ratio,
          volatility_reduction: currentMetrics.volatility - optimizedMetrics.volatility,
          diversification_improvement: optimizedMetrics.diversification_score - currentMetrics.diversification_score
        }
      }
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

/**
 * Check if rebalancing is needed
 */
async function checkRebalancingNeeded(supabase: any, optimizer: PortfolioOptimizer) {
  // Update current allocations
  await supabase.rpc('update_portfolio_allocations');

  // Check for drift
  const { data: driftCheck } = await supabase.rpc('check_rebalancing_needed');

  // Get active triggers
  const { data: triggers } = await supabase
    .from('rebalancing_triggers')
    .select('*')
    .eq('is_active', true)
    .order('priority', { ascending: true });

  const triggeredRules: any[] = [];

  // Check each trigger
  for (const trigger of triggers || []) {
    let isTriggered = false;
    let reason = '';

    if (trigger.trigger_type === 'drift' && driftCheck[0]?.needs_rebalancing) {
      isTriggered = true;
      reason = `Max drift: ${driftCheck[0].max_drift}% (threshold: ${trigger.max_drift_percent}%)`;
    }

    if (isTriggered) {
      triggeredRules.push({
        trigger_id: trigger.id,
        trigger_name: trigger.trigger_name,
        trigger_type: trigger.trigger_type,
        reason: reason,
        auto_execute: trigger.auto_execute
      });
    }
  }

  return new Response(
    JSON.stringify({
      success: true,
      data: {
        needs_rebalancing: driftCheck[0]?.needs_rebalancing || false,
        max_drift: driftCheck[0]?.max_drift || 0,
        agents_out_of_balance: driftCheck[0]?.agents_out_of_balance || 0,
        triggered_rules: triggeredRules
      }
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

/**
 * Execute portfolio rebalancing
 */
async function executeRebalancing(supabase: any, optimizer: PortfolioOptimizer, data: any) {
  const { risk_profile_id, triggered_by = 'manual', trigger_id = null } = data;

  const startTime = Date.now();

  // Get current state
  const { data: allocations } = await supabase
    .from('portfolio_allocations')
    .select('*, agent:portfolio_agents(*)')
    .eq('risk_profile_id', risk_profile_id);

  const correlationMatrix = await buildCorrelationMatrix(supabase, allocations);

  // Build agent allocations
  const agentAllocations: AgentAllocation[] = await Promise.all(
    allocations.map(async (alloc: any) => {
      const metrics = await getAgentMetrics(supabase, alloc.agent.id);
      return {
        agent_id: alloc.agent.id,
        agent_name: alloc.agent.name,
        current_allocation: alloc.current_allocation,
        target_allocation: alloc.target_allocation,
        current_amount: alloc.current_amount,
        expected_return: metrics.expected_return,
        volatility: metrics.volatility,
        sharpe_ratio: metrics.sharpe_ratio
      };
    })
  );

  // Calculate metrics before
  const preMetrics = optimizer.calculateRiskMetrics(agentAllocations, correlationMatrix);

  // Get risk profile and optimize
  const { data: riskProfile } = await supabase
    .from('risk_profiles')
    .select('*')
    .eq('id', risk_profile_id)
    .single();

  const optimizedAllocations = optimizer.optimizePortfolio(agentAllocations, correlationMatrix, riskProfile);
  const postMetrics = optimizer.calculateRiskMetrics(optimizedAllocations, correlationMatrix);

  // Create rebalancing history record
  const rebalanceId = `RB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-6)}`;
  
  const { data: historyRecord, error: historyError } = await supabase
    .from('rebalancing_history')
    .insert({
      rebalance_id: rebalanceId,
      triggered_by: triggered_by,
      trigger_id: trigger_id,
      risk_profile_id: risk_profile_id,
      pre_total_value: preMetrics.total_value,
      pre_sharpe_ratio: preMetrics.sharpe_ratio,
      pre_volatility: preMetrics.volatility,
      pre_expected_return: preMetrics.expected_return,
      pre_diversification_score: preMetrics.diversification_score,
      post_total_value: postMetrics.total_value,
      post_sharpe_ratio: postMetrics.sharpe_ratio,
      post_volatility: postMetrics.volatility,
      post_expected_return: postMetrics.expected_return,
      post_diversification_score: postMetrics.diversification_score,
      agents_adjusted: optimizedAllocations.length,
      total_transactions: optimizedAllocations.length,
      execution_time_seconds: (Date.now() - startTime) / 1000,
      status: 'completed'
    })
    .select()
    .single();

  if (historyError) {
    throw historyError;
  }

  // Update allocations and create transaction records
  const transactions = [];
  for (const optAlloc of optimizedAllocations) {
    const currentAlloc = allocations.find((a: any) => a.agent_id === optAlloc.agent_id);
    
    // Update allocation
    await supabase
      .from('portfolio_allocations')
      .update({
        target_allocation: optAlloc.target_allocation,
        last_rebalanced_at: new Date().toISOString()
      })
      .eq('agent_id', optAlloc.agent_id);

    // Record transaction
    const transactionType = optAlloc.target_allocation > currentAlloc.target_allocation ? 'buy' : 
                           optAlloc.target_allocation < currentAlloc.target_allocation ? 'sell' : 'hold';

    await supabase
      .from('rebalancing_transactions')
      .insert({
        rebalancing_history_id: historyRecord.id,
        agent_id: optAlloc.agent_id,
        transaction_type: transactionType,
        previous_allocation: currentAlloc.target_allocation,
        new_allocation: optAlloc.target_allocation,
        previous_amount: currentAlloc.current_amount,
        new_amount: optAlloc.target_allocation * postMetrics.total_value / 100,
        reason: `Optimized for Sharpe ratio of ${postMetrics.sharpe_ratio.toFixed(2)}`
      });

    transactions.push({
      agent_name: optAlloc.agent_name,
      type: transactionType,
      from: currentAlloc.target_allocation,
      to: optAlloc.target_allocation,
      change: optAlloc.target_allocation - currentAlloc.target_allocation
    });
  }

  return new Response(
    JSON.stringify({
      success: true,
      data: {
        rebalance_id: rebalanceId,
        pre_metrics: preMetrics,
        post_metrics: postMetrics,
        improvement: {
          sharpe_ratio: postMetrics.sharpe_ratio - preMetrics.sharpe_ratio,
          volatility_reduction: preMetrics.volatility - postMetrics.volatility,
          diversification_improvement: postMetrics.diversification_score - preMetrics.diversification_score
        },
        transactions: transactions,
        execution_time: (Date.now() - startTime) / 1000
      }
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

/**
 * Get efficient frontier
 */
async function getEfficientFrontier(supabase: any, optimizer: PortfolioOptimizer, data: any) {
  const { risk_profile_id, num_points = 20 } = data;

  // Get allocations
  const { data: allocations } = await supabase
    .from('portfolio_allocations')
    .select('*, agent:portfolio_agents(*)')
    .eq('risk_profile_id', risk_profile_id);

  const correlationMatrix = await buildCorrelationMatrix(supabase, allocations);

  const agentAllocations: AgentAllocation[] = await Promise.all(
    allocations.map(async (alloc: any) => {
      const metrics = await getAgentMetrics(supabase, alloc.agent.id);
      return {
        agent_id: alloc.agent.id,
        agent_name: alloc.agent.name,
        current_allocation: alloc.current_allocation,
        target_allocation: alloc.target_allocation,
        current_amount: alloc.current_amount,
        expected_return: metrics.expected_return,
        volatility: metrics.volatility,
        sharpe_ratio: metrics.sharpe_ratio
      };
    })
  );

  const frontierPoints = optimizer.calculateEfficientFrontier(agentAllocations, correlationMatrix, num_points);

  // Cache the results
  for (const point of frontierPoints) {
    await supabase
      .from('efficient_frontier_cache')
      .insert({
        risk_profile_id: risk_profile_id,
        target_return: point.target_return,
        target_volatility: point.volatility,
        sharpe_ratio: point.sharpe_ratio,
        allocation_weights: point.allocations,
        is_optimal: point.is_optimal
      });
  }

  return new Response(
    JSON.stringify({
      success: true,
      data: {
        frontier_points: frontierPoints,
        optimal_point: frontierPoints.find(p => p.is_optimal)
      }
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

/**
 * Get correlation analysis
 */
async function getCorrelationAnalysis(supabase: any) {
  const { data: correlations } = await supabase
    .from('correlation_matrix')
    .select(`
      *,
      agent_a:portfolio_agents!correlation_matrix_agent_a_id_fkey(id, name),
      agent_b:portfolio_agents!correlation_matrix_agent_b_id_fkey(id, name)
    `)
    .order('correlation_coefficient', { ascending: false });

  // Build matrix format
  const matrix: any = {};
  const agents = new Set<string>();

  for (const corr of correlations || []) {
    agents.add(corr.agent_a.id);
    agents.add(corr.agent_b.id);

    if (!matrix[corr.agent_a.id]) matrix[corr.agent_a.id] = {};
    if (!matrix[corr.agent_b.id]) matrix[corr.agent_b.id] = {};

    matrix[corr.agent_a.id][corr.agent_b.id] = corr.correlation_coefficient;
    matrix[corr.agent_b.id][corr.agent_a.id] = corr.correlation_coefficient;
  }

  // Add diagonal (self-correlation = 1)
  for (const agentId of agents) {
    matrix[agentId][agentId] = 1.0;
  }

  // Find highly correlated pairs (potential diversification issues)
  const highCorrelations = correlations?.filter((c: any) => 
    Math.abs(c.correlation_coefficient) > 0.7
  ) || [];

  return new Response(
    JSON.stringify({
      success: true,
      data: {
        correlation_matrix: matrix,
        high_correlations: highCorrelations,
        diversification_risk: highCorrelations.length > 0
      }
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

/**
 * Get current portfolio metrics
 */
async function getPortfolioMetrics(supabase: any, optimizer: PortfolioOptimizer) {
  // Get all allocations
  const { data: allocations } = await supabase
    .from('portfolio_allocations')
    .select('*, agent:portfolio_agents(*)');

  const correlationMatrix = await buildCorrelationMatrix(supabase, allocations);

  const agentAllocations: AgentAllocation[] = await Promise.all(
    allocations.map(async (alloc: any) => {
      const metrics = await getAgentMetrics(supabase, alloc.agent.id);
      return {
        agent_id: alloc.agent.id,
        agent_name: alloc.agent.name,
        current_allocation: alloc.current_allocation,
        target_allocation: alloc.target_allocation,
        current_amount: alloc.current_amount,
        expected_return: metrics.expected_return,
        volatility: metrics.volatility,
        sharpe_ratio: metrics.sharpe_ratio
      };
    })
  );

  const metrics = optimizer.calculateRiskMetrics(agentAllocations, correlationMatrix);

  return new Response(
    JSON.stringify({
      success: true,
      data: metrics
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

/**
 * Simulate allocation changes
 */
async function simulateAllocation(supabase: any, optimizer: PortfolioOptimizer, data: any) {
  const { allocations: proposedAllocations } = data;

  // Get current allocations for comparison
  const { data: currentAllocations } = await supabase
    .from('portfolio_allocations')
    .select('*, agent:portfolio_agents(*)');

  const correlationMatrix = await buildCorrelationMatrix(supabase, currentAllocations);

  // Build proposed allocation objects
  const agentAllocations: AgentAllocation[] = await Promise.all(
    proposedAllocations.map(async (alloc: any) => {
      const metrics = await getAgentMetrics(supabase, alloc.agent_id);
      return {
        agent_id: alloc.agent_id,
        agent_name: alloc.agent_name || 'Unknown',
        current_allocation: alloc.current_allocation || 0,
        target_allocation: alloc.target_allocation,
        current_amount: alloc.current_amount || 0,
        expected_return: metrics.expected_return,
        volatility: metrics.volatility,
        sharpe_ratio: metrics.sharpe_ratio
      };
    })
  );

  const metrics = optimizer.calculateRiskMetrics(agentAllocations, correlationMatrix);

  return new Response(
    JSON.stringify({
      success: true,
      data: {
        simulated_metrics: metrics,
        allocations: agentAllocations
      }
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

/**
 * Get rebalancing history
 */
async function getRebalancingHistory(supabase: any, data: any) {
  const { limit = 10, offset = 0 } = data;

  const { data: history, error } = await supabase
    .from('rebalancing_history')
    .select(`
      *,
      transactions:rebalancing_transactions(
        *,
        agent:portfolio_agents(id, name)
      )
    `)
    .order('rebalanced_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;

  return new Response(
    JSON.stringify({
      success: true,
      data: history
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

// ================================================================
// HELPER FUNCTIONS
// ================================================================

async function buildCorrelationMatrix(supabase: any, allocations: any[]): Promise<CorrelationMatrix> {
  const matrix: CorrelationMatrix = {};

  // Initialize matrix
  for (const alloc of allocations) {
    matrix[alloc.agent_id] = {};
    // Self-correlation is always 1
    matrix[alloc.agent_id][alloc.agent_id] = 1.0;
  }

  // Get all correlations
  const { data: correlations } = await supabase
    .from('correlation_matrix')
    .select('*');

  // Fill matrix
  for (const corr of correlations || []) {
    if (!matrix[corr.agent_a_id]) matrix[corr.agent_a_id] = {};
    if (!matrix[corr.agent_b_id]) matrix[corr.agent_b_id] = {};

    matrix[corr.agent_a_id][corr.agent_b_id] = corr.correlation_coefficient;
    matrix[corr.agent_b_id][corr.agent_a_id] = corr.correlation_coefficient;
  }

  // Fill missing correlations with 0 (uncorrelated)
  for (const agentA of allocations) {
    for (const agentB of allocations) {
      if (!matrix[agentA.agent_id][agentB.agent_id]) {
        matrix[agentA.agent_id][agentB.agent_id] = 0;
      }
    }
  }

  return matrix;
}

async function getAgentMetrics(supabase: any, agentId: string) {
  // Get recent performance metrics
  const { data: metrics } = await supabase
    .from('agent_performance_metrics')
    .select('*')
    .eq('agent_id', agentId)
    .order('recorded_at', { ascending: false })
    .limit(30);

  if (!metrics || metrics.length === 0) {
    // Return defaults if no metrics
    return {
      expected_return: 15.0, // 15% default
      volatility: 20.0, // 20% default
      sharpe_ratio: 0.55
    };
  }

  // Calculate expected return (average of recent returns)
  const returns = metrics.map((m: any) => m.roi_percentage || 0);
  const expectedReturn = returns.reduce((a: number, b: number) => a + b, 0) / returns.length;

  // Calculate volatility (standard deviation of returns)
  const mean = expectedReturn;
  const squaredDiffs = returns.map((r: number) => Math.pow(r - mean, 2));
  const variance = squaredDiffs.reduce((a: number, b: number) => a + b, 0) / squaredDiffs.length;
  const volatility = Math.sqrt(variance);

  // Calculate Sharpe ratio
  const riskFreeRate = 4.0; // 4%
  const sharpeRatio = volatility > 0 ? (expectedReturn - riskFreeRate) / volatility : 0;

  return {
    expected_return: expectedReturn,
    volatility: volatility,
    sharpe_ratio: sharpeRatio
  };
}
