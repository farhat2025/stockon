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
    const { action, test_name, variant_a, variant_b } = await req.json()
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    if (action === 'create') {
      // Create new A/B test
      const { data, error } = await supabase
        .from('ab_tests')
        .insert({
          name: test_name,
          variant_a: JSON.stringify(variant_a),
          variant_b: JSON.stringify(variant_b)
        })
        .select()
        .single()
      
      if (error) throw error
      
      return new Response(
        JSON.stringify({ test_id: data.id, message: 'A/B test created' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'analyze') {
      const { test_id } = await req.json()
      
      const { data: test, error } = await supabase
        .from('ab_tests')
        .select('*')
        .eq('id', test_id)
        .single()
      
      if (error) throw error
      
      // Statistical significance test (simplified)
      const conv_a = test.conversions_a / Math.max(test.visitors_a, 1)
      const conv_b = test.conversions_b / Math.max(test.visitors_b, 1)
      
      const z_score = Math.abs(conv_a - conv_b) / 0.05 // Simplified z-score
      const is_significant = z_score > 1.96 // 95% confidence
      const winner = conv_a > conv_b ? 'a' : 'b'
      
      return new Response(
        JSON.stringify({
          is_significant,
          winner,
          conversion_rate_a: conv_a,
          conversion_rate_b: conv_b,
          recommendation: is_significant ? 
            `Variant ${winner.toUpperCase()} wins!` : 
            'Continue testing - not significant yet'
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
