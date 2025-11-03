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
    const { action, agent_id } = await req.json()
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    if (action === 'diagnose_agent') {
      // Simulate AI diagnosis
      const health_score = Math.random() * 100
      const diagnosis = {
        current_metrics: {
          customers: Math.floor(Math.random() * 5) + 1,
          revenue: Math.floor(Math.random() * 1000) + 100,
          conversion_rate: Math.random() * 0.1
        },
        health_score: health_score,
        recommended_pivots: []
      }
      
      if (health_score < 50) {
        diagnosis.recommended_pivots = ["pricing", "market", "feature"]
      }
      
      return new Response(
        JSON.stringify({
          agent_id: agent_id,
          diagnosis: diagnosis,
          summary: health_score < 50 ? 
            "Agent needs attention - consider pivoting" :
            "Agent showing good performance"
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
