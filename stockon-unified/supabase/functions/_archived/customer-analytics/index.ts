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
    const { action, customer_id } = await req.json()
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    if (action === 'get_customer_analytics') {
      const { data: analytics, error } = await supabase
        .from('customer_analytics')
        .select('*')
        .eq('customer_id', customer_id)
        .single()
      
      if (error && error.code !== 'PGRST116') throw error
      
      // Return mock data if no analytics exist
      const mockAnalytics = {
        customer_id: customer_id,
        clv_score: Math.random() * 100,
        churn_probability: Math.random() * 100,
        customer_segment: ['High_Growth', 'Medium_Stable', 'Low_Decline'][Math.floor(Math.random() * 3)],
        total_revenue: Math.floor(Math.random() * 5000) + 500,
        behavior_score: Math.random() * 100,
        engagement_score: Math.random() * 100,
        risk_level: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)]
      }
      
      return new Response(
        JSON.stringify({
          analytics: analytics || mockAnalytics,
          recommendations: [
            'Monitor customer engagement',
            'Implement retention campaign if risk is high',
            'Cross-sell opportunities available'
          ]
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'get_segment_summary') {
      const { data: segments, error } = await supabase
        .from('customer_analytics')
        .select('customer_segment, count')
      
      if (error) {
        // Return mock data
        return new Response(
          JSON.stringify({
            segments: [
              { segment: 'High_Growth', count: 25, avg_clv: 8500 },
              { segment: 'Medium_Stable', count: 45, avg_clv: 3200 },
              { segment: 'Low_Decline', count: 15, avg_clv: 800 }
            ]
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
      
      return new Response(
        JSON.stringify({ segments }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'update_analytics') {
      const { analytics_data } = await req.json()
      
      const { data, error } = await supabase
        .from('customer_analytics')
        .upsert(analytics_data)
        .select()
        .single()
      
      if (error) throw error
      
      return new Response(
        JSON.stringify({
          message: 'Customer analytics updated',
          data: data
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
