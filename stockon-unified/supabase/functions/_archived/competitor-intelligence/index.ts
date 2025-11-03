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
    const { action, competitor_name } = await req.json()
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    if (action === 'add_competitor') {
      const { competitor_data } = await req.json()
      
      const { data, error } = await supabase
        .from('competitor_tracking')
        .insert(competitor_data)
        .select()
        .single()
      
      if (error) throw error
      
      return new Response(
        JSON.stringify({
          message: 'Competitor added successfully',
          competitor: data
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'get_competitors') {
      const { data: competitors, error } = await supabase
        .from('competitor_tracking')
        .select('*')
        .eq('is_active', true)
        .order('threat_level', { ascending: false })
      
      if (error) throw error
      
      return new Response(
        JSON.stringify({ competitors }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'analyze_market') {
      // Return mock market analysis
      const market_analysis = {
        market_leaders: 3,
        challengers: 5,
        followers: 8,
        niche_players: 12,
        avg_market_share: 15.2,
        top_threats: [
          { name: 'TechLeader Pro', threat_level: 'high', market_share: 28.5 },
          { name: 'InnovateCorp', threat_level: 'medium', market_share: 18.3 }
        ],
        competitive_gaps: [
          'Limited AI integration in budget tier',
          'No mobile-first solutions',
          'Weak enterprise security features'
        ],
        opportunities: [
          'Premium SMB segment underserved',
          'International expansion potential',
          'API-first architecture gap'
        ]
      }
      
      return new Response(
        JSON.stringify(market_analysis),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'track_pricing_changes') {
      // Simulate pricing tracking
      const pricing_changes = [
        {
          competitor: 'TechLeader Pro',
          old_price: 249.99,
          new_price: 279.99,
          change_percent: 12.0,
          date: new Date().toISOString().split('T')[0]
        },
        {
          competitor: 'BudgetInnovate',
          old_price: 49.99,
          new_price: 44.99,
          change_percent: -10.0,
          date: new Date().toISOString().split('T')[0]
        }
      ]
      
      return new Response(
        JSON.stringify({ pricing_changes }),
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
