import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { tier, agents } = await req.json()
    
    // Calculate Sharpe ratio for portfolio
    const total_return = agents.reduce((sum, agent) => sum + agent.revenue, 0)
    const total_investment = agents.reduce((sum, agent) => sum + agent.development_cost, 0)
    const avg_return = total_return / agents.length
    
    // Simulated risk calculation
    const returns = agents.map(agent => agent.revenue)
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - avg_return, 2), 0) / returns.length
    const risk = Math.sqrt(variance)
    
    const sharpe_ratio = risk > 0 ? (avg_return - 100) / risk : 0 // Risk-free rate of 100
    
    // Optimal allocation calculation (simplified)
    const allocations = agents.map(agent => ({
      agent_id: agent.id,
      recommended_allocation: Math.max(
        (agent.revenue / total_return) * 0.8 + 
        (1 - agent.development_cost / total_investment) * 0.2,
        0.1
      )
    }))
    
    // Normalize allocations to sum to 1
    const total_allocation = allocations.reduce((sum, alloc) => sum + alloc.recommended_allocation, 0)
    allocations.forEach(alloc => {
      alloc.recommended_allocation = alloc.recommended_allocation / total_allocation
    })
    
    return new Response(
      JSON.stringify({
        sharpe_ratio,
        total_return,
        total_investment,
        roi: total_return / total_investment,
        allocations,
        rebalance_needed: risk > 500,
        recommendation: sharpe_ratio > 1.5 ? 'Strong portfolio' : 'Consider rebalancing'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
