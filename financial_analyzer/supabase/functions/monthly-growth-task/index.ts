/**
 * Monthly Growth Calculation Task
 * Scheduled: Monthly on 1st day (0 0 1 * *)
 * Calculates growth rate for each investor's portfolio
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Growth Rate Calculator (CAGR)
function calculateGrowthRate(initialValue: number, finalValue: number, periods: number) {
  if (initialValue <= 0 || periods <= 0) return 0
  
  const growthRate = (Math.pow(finalValue / initialValue, 1 / periods) - 1) * 100
  return Math.round(growthRate * 100) / 100
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log('Starting monthly growth calculation task...')

    // Get Financial Analyzer Agent
    const { data: agent } = await supabase
      .from('fin_agents')
      .select('id')
      .eq('type', 'financial_analyzer')
      .single()

    if (!agent) {
      throw new Error('Financial Analyzer Agent not found')
    }

    // Get all investors
    const { data: investors, error: investorsError } = await supabase
      .from('fin_investors')
      .select('*')

    if (investorsError) throw investorsError

    const growthData = []
    const timestamp = new Date().toISOString()
    const lastMonth = new Date()
    lastMonth.setDate(lastMonth.getDate() - 30)

    // Process each investor
    for (const investor of investors || []) {
      // Get historical portfolio value records from last month
      const { data: historicalRecords } = await supabase
        .from('fin_performance_history')
        .select('metric_value, recorded_at')
        .eq('investor_id', investor.id)
        .eq('metric_type', 'portfolio_value')
        .gte('recorded_at', lastMonth.toISOString())
        .order('recorded_at', { ascending: true })

      if (historicalRecords && historicalRecords.length >= 2) {
        const initialValue = parseFloat(historicalRecords[0].metric_value)
        const finalValue = parseFloat(historicalRecords[historicalRecords.length - 1].metric_value)

        // Calculate growth rate (1 period = 1 month)
        const growthRate = calculateGrowthRate(initialValue, finalValue, 1)

        // Store in performance history
        await supabase
          .from('fin_performance_history')
          .insert({
            agent_id: agent.id,
            investor_id: investor.id,
            metric_type: 'growth_rate',
            metric_value: growthRate,
            period: 'monthly',
            recorded_at: timestamp,
            metadata: {
              initial_value: initialValue,
              final_value: finalValue,
              data_points: historicalRecords.length
            }
          })

        growthData.push({
          investor_id: investor.id,
          investor_name: investor.name,
          growth_rate: growthRate,
          initial_value: initialValue,
          final_value: finalValue
        })

        console.log(`Calculated growth for ${investor.name}: ${growthRate}%`)
      } else {
        // Store current portfolio value for future calculations
        await supabase
          .from('fin_performance_history')
          .insert({
            agent_id: agent.id,
            investor_id: investor.id,
            metric_type: 'portfolio_value',
            metric_value: investor.current_portfolio_value,
            period: 'snapshot',
            recorded_at: timestamp,
            metadata: {
              note: 'Monthly snapshot for future growth calculations'
            }
          })

        console.log(`Stored snapshot for ${investor.name}: $${investor.current_portfolio_value}`)
      }
    }

    const result = {
      task: 'monthly_growth_calculation',
      status: 'completed',
      timestamp,
      investors_analyzed: investors?.length || 0,
      growth_data: growthData,
      agent_id: agent.id
    }

    console.log('Monthly growth calculation completed:', result)

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Monthly growth calculation error:', error)
    return new Response(
      JSON.stringify({ 
        task: 'monthly_growth_calculation',
        status: 'failed',
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
