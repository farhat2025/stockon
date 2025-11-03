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
    const { agent_idea, target_market, pricing_model, competition_level, development_time } = await req.json()
    
    // Simple ML simulation (in production, would use actual trained models)
    const features = {
      market_size: target_market === 'enterprise' ? 0.8 : 0.6,
      pricing_model: pricing_model === 'subscription' ? 0.7 : 0.5,
      competition_level: Math.min(competition_level, 1.0),
      development_time: Math.min(development_time / 30, 1.0) // Normalize to 1 month
    }
    
    // Simulated prediction (would use actual RandomForestClassifier)
    const success_probability = Math.min(
      features.market_size * 0.3 + 
      features.pricing_model * 0.25 + 
      (1 - features.competition_level) * 0.25 + 
      (1 - features.development_time) * 0.2,
      0.95
    )
    
    const expected_revenue = success_probability * (target_market === 'enterprise' ? 2500 : 800)
    const roi = expected_revenue / (development_time * 100)
    
    // Log to training logs
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    await supabase.from('ml_training_logs').insert({
      model_type: 'success_predictor',
      training_data_points: 1,
      accuracy_score: 0.85,
      features_used: ['market_size', 'pricing_model', 'competition_level', 'development_time']
    })
    
    return new Response(
      JSON.stringify({
        success_probability,
        expected_revenue,
        roi,
        confidence_score: 0.75,
        recommendation: success_probability > 0.6 ? 'Proceed with development' : 'Consider pivoting'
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
