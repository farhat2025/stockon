import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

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
    const { action, campaign_type, budget } = await req.json()
    
    if (action === 'create_content_calendar') {
      const calendar = []
      const platforms = ["medium.com", "dev.to", "linkedin.com", "twitter.com"]
      
      for (let i = 0; i < 30; i++) {
        const date = new Date()
        date.setDate(date.getDate() + i)
        
        calendar.push({
          date: date.toISOString().split('T')[0],
          platform: platforms[i % platforms.length],
          content_type: ["tutorial", "case study", "comparison", "announcement"][i % 4],
          estimated_reach: Math.floor(Math.random() * 1000) + 200
        })
      }
      
      return new Response(
        JSON.stringify({
          content_calendar: calendar,
          total_estimated_reach: calendar.reduce((sum, item) => sum + item.estimated_reach, 0)
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'calculate_cac') {
      const estimated_customers = (budget / 50) * 0.05
      const cac = estimated_customers > 0 ? budget / estimated_customers : budget
      const roi = (estimated_customers * 50) - budget
      
      return new Response(
        JSON.stringify({
          estimated_customers: Math.round(estimated_customers),
          cac: Math.round(cac),
          roi_projection: Math.round(roi),
          recommendation: roi > budget ? "Strong ROI" : "Consider optimizing"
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
