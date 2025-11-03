/**
 * Daily ROI Calculation Task
 * Scheduled: Daily at midnight (0 0 * * *)
 * Updates ROI for all investments and stores in performance history
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Financial Calculator
function calculateROI(initialAmount: number, currentValue: number) {
  if (initialAmount <= 0) return { roi: 0, roi_percentage: 0 }
  
  const roi = currentValue - initialAmount
  const roi_percentage = (roi / initialAmount) * 100
  
  return {
    roi: Math.round(roi * 100) / 100,
    roi_percentage: Math.round(roi_percentage * 100) / 100
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log('Starting daily ROI calculation task...')

    // Get Financial Analyzer Agent
    const { data: agent } = await supabase
      .from('fin_agents')
      .select('id')
      .eq('type', 'financial_analyzer')
      .single()

    if (!agent) {
      throw new Error('Financial Analyzer Agent not found')
    }

    // Get all investments
    const { data: investments, error: investmentsError } = await supabase
      .from('fin_investments')
      .select('*')

    if (investmentsError) throw investmentsError

    let updatedCount = 0
    const timestamp = new Date().toISOString()

    // Process each investment
    for (const investment of investments || []) {
      // Calculate ROI
      const roiData = calculateROI(
        parseFloat(investment.initial_amount),
        parseFloat(investment.current_value)
      )

      // Update investment record
      await supabase
        .from('fin_investments')
        .update({
          roi: roiData.roi,
          roi_percentage: roiData.roi_percentage,
          last_updated: timestamp
        })
        .eq('id', investment.id)

      // Store in performance history
      await supabase
        .from('fin_performance_history')
        .insert({
          agent_id: agent.id,
          investor_id: investment.investor_id,
          metric_type: 'roi',
          metric_value: roiData.roi_percentage,
          period: 'daily',
          recorded_at: timestamp,
          metadata: {
            investment_id: investment.id,
            asset_name: investment.asset_name,
            asset_type: investment.asset_type,
            initial_amount: investment.initial_amount,
            current_value: investment.current_value
          }
        })

      updatedCount++
    }

    const result = {
      task: 'daily_roi_calculation',
      status: 'completed',
      timestamp,
      investments_updated: updatedCount,
      agent_id: agent.id
    }

    console.log('Daily ROI calculation completed:', result)

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Daily ROI calculation error:', error)
    return new Response(
      JSON.stringify({ 
        task: 'daily_roi_calculation',
        status: 'failed',
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
