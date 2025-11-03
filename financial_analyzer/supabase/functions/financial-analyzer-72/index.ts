/**
 * Financial Analyzer Agent #72 - Unified API
 * 
 * Endpoints:
 * - GET /api/investors/{id}/portfolio - Get complete investor analysis
 * - POST /tasks/daily-roi - Run daily ROI calculation
 * - POST /tasks/monthly-growth - Run monthly growth calculation
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
}

// ==================== Financial Calculator ====================
class FinancialCalculator {
  static calculateROI(initialAmount: number, currentValue: number) {
    if (initialAmount <= 0) return { roi: 0, roi_percentage: 0 }
    
    const roi = currentValue - initialAmount
    const roi_percentage = (roi / initialAmount) * 100
    
    return {
      roi: Math.round(roi * 100) / 100,
      roi_percentage: Math.round(roi_percentage * 100) / 100
    }
  }

  static calculateGrowthRate(initialValue: number, finalValue: number, periods: number) {
    if (initialValue <= 0 || periods <= 0) return 0
    
    const growthRate = (Math.pow(finalValue / initialValue, 1 / periods) - 1) * 100
    return Math.round(growthRate * 100) / 100
  }

  static calculateSharpeRatio(returns: number[], riskFreeRate: number = 0.02) {
    if (!returns || returns.length < 2) return 0
    
    const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length
    const stdDev = Math.sqrt(variance)
    
    if (stdDev === 0) return 0
    
    const sharpe = (mean - riskFreeRate) / stdDev
    return Math.round(sharpe * 100) / 100
  }

  static calculateDiversificationScore(investments: any[]) {
    if (!investments || investments.length === 0) return 0
    
    const assetTypes = new Set(investments.map(inv => inv.asset_type))
    const typeDiversity = assetTypes.size
    
    const totalValue = investments.reduce((sum, inv) => sum + parseFloat(inv.current_value || 0), 0)
    
    if (totalValue === 0) return 0
    
    const herfindahl = investments.reduce((sum, inv) => {
      const share = parseFloat(inv.current_value || 0) / totalValue
      return sum + Math.pow(share, 2)
    }, 0)
    
    const diversityScore = (1 - herfindahl) * 100
    const typeBonus = Math.min(typeDiversity * 10, 30)
    
    const finalScore = Math.min(diversityScore + typeBonus, 100)
    return Math.round(finalScore * 100) / 100
  }

  static calculatePortfolioMetrics(investments: any[]) {
    if (!investments || investments.length === 0) {
      return {
        total_investment: 0,
        current_value: 0,
        overall_roi: 0,
        overall_roi_percentage: 0,
        diversification_score: 0,
        sharpe_ratio: 0,
        best_performing_asset: null,
        worst_performing_asset: null,
        number_of_investments: 0,
        asset_types: 0
      }
    }

    const totalInvestment = investments.reduce((sum, inv) => sum + parseFloat(inv.initial_amount || 0), 0)
    const currentValue = investments.reduce((sum, inv) => sum + parseFloat(inv.current_value || 0), 0)

    const overallROI = this.calculateROI(totalInvestment, currentValue)

    const returns = investments.map(inv => {
      const roi = this.calculateROI(parseFloat(inv.initial_amount || 0), parseFloat(inv.current_value || 0))
      return roi.roi_percentage / 100
    })

    const sharpe = this.calculateSharpeRatio(returns)
    const diversification = this.calculateDiversificationScore(investments)

    const investmentsWithROI = investments.map(inv => {
      const roi = this.calculateROI(parseFloat(inv.initial_amount || 0), parseFloat(inv.current_value || 0))
      return { ...inv, roi_percentage: roi.roi_percentage }
    })

    const best = investmentsWithROI.reduce((max, inv) => 
      inv.roi_percentage > max.roi_percentage ? inv : max
    , investmentsWithROI[0])

    const worst = investmentsWithROI.reduce((min, inv) => 
      inv.roi_percentage < min.roi_percentage ? inv : min
    , investmentsWithROI[0])

    return {
      total_investment: Math.round(totalInvestment * 100) / 100,
      current_value: Math.round(currentValue * 100) / 100,
      overall_roi: overallROI.roi,
      overall_roi_percentage: overallROI.roi_percentage,
      diversification_score: diversification,
      sharpe_ratio: sharpe,
      best_performing_asset: {
        name: best.asset_name,
        type: best.asset_type,
        roi_percentage: best.roi_percentage
      },
      worst_performing_asset: {
        name: worst.asset_name,
        type: worst.asset_type,
        roi_percentage: worst.roi_percentage
      },
      number_of_investments: investments.length,
      asset_types: new Set(investments.map(inv => inv.asset_type)).size
    }
  }
}

// ==================== Insights Generator ====================
function generateInsights(metrics: any) {
  const insights: any[] = []
  const recommendations: any[] = []

  if (metrics.overall_roi_percentage > 15) {
    insights.push({
      type: 'positive',
      category: 'roi',
      message_ar: `أداء ممتاز! عائد الاستثمار ${metrics.overall_roi_percentage}% أعلى من المتوسط`,
      message_en: `Excellent performance! ROI ${metrics.overall_roi_percentage}% above average`
    })
  } else if (metrics.overall_roi_percentage < 0) {
    insights.push({
      type: 'warning',
      category: 'roi',
      message_ar: `تحذير: عائد الاستثمار سلبي (${metrics.overall_roi_percentage}%)`,
      message_en: `Warning: Negative ROI (${metrics.overall_roi_percentage}%)`
    })
    recommendations.push({
      priority: 'high',
      action_ar: 'مراجعة الاستثمارات ذات الأداء الضعيف والنظر في إعادة التوازن',
      action_en: 'Review underperforming investments and consider rebalancing'
    })
  }

  if (metrics.diversification_score < 30) {
    insights.push({
      type: 'warning',
      category: 'diversification',
      message_ar: `درجة التنويع منخفضة (${metrics.diversification_score}/100)`,
      message_en: `Low diversification score (${metrics.diversification_score}/100)`
    })
    recommendations.push({
      priority: 'medium',
      action_ar: 'زيادة التنويع عبر أنواع أصول مختلفة لتقليل المخاطر',
      action_en: 'Increase diversification across different asset types to reduce risk'
    })
  } else if (metrics.diversification_score > 70) {
    insights.push({
      type: 'positive',
      category: 'diversification',
      message_ar: `محفظة متنوعة بشكل جيد (${metrics.diversification_score}/100)`,
      message_en: `Well-diversified portfolio (${metrics.diversification_score}/100)`
    })
  }

  if (metrics.sharpe_ratio > 1) {
    insights.push({
      type: 'positive',
      category: 'risk_adjusted_return',
      message_ar: `عائد ممتاز مقارنة بالمخاطر (Sharpe: ${metrics.sharpe_ratio})`,
      message_en: `Excellent risk-adjusted return (Sharpe: ${metrics.sharpe_ratio})`
    })
  } else if (metrics.sharpe_ratio < 0) {
    insights.push({
      type: 'warning',
      category: 'risk_adjusted_return',
      message_ar: 'العائد المعدل بالمخاطر سلبي',
      message_en: 'Negative risk-adjusted return'
    })
    recommendations.push({
      priority: 'high',
      action_ar: 'إعادة تقييم استراتيجية الاستثمار وتقليل المخاطر',
      action_en: 'Reassess investment strategy and reduce risk'
    })
  }

  if (metrics.best_performing_asset) {
    insights.push({
      type: 'info',
      category: 'performance',
      message_ar: `أفضل أداء: ${metrics.best_performing_asset.name} (${metrics.best_performing_asset.roi_percentage}%)`,
      message_en: `Best performing: ${metrics.best_performing_asset.name} (${metrics.best_performing_asset.roi_percentage}%)`
    })
  }

  if (metrics.worst_performing_asset && metrics.worst_performing_asset.roi_percentage < -10) {
    insights.push({
      type: 'warning',
      category: 'performance',
      message_ar: `أسوأ أداء: ${metrics.worst_performing_asset.name} (${metrics.worst_performing_asset.roi_percentage}%)`,
      message_en: `Worst performing: ${metrics.worst_performing_asset.name} (${metrics.worst_performing_asset.roi_percentage}%)`
    })
    recommendations.push({
      priority: 'medium',
      action_ar: `مراجعة الاستثمار في ${metrics.worst_performing_asset.name} والنظر في البدائل`,
      action_en: `Review investment in ${metrics.worst_performing_asset.name} and consider alternatives`
    })
  }

  return { insights, recommendations }
}

function calculatePortfolioHealth(metrics: any): string {
  let score = 0

  if (metrics.overall_roi_percentage > 15) score += 40
  else if (metrics.overall_roi_percentage > 5) score += 25
  else if (metrics.overall_roi_percentage > 0) score += 10

  if (metrics.diversification_score > 70) score += 30
  else if (metrics.diversification_score > 40) score += 15

  if (metrics.sharpe_ratio > 1) score += 30
  else if (metrics.sharpe_ratio > 0) score += 15

  if (score >= 80) return 'excellent'
  if (score >= 60) return 'good'
  if (score >= 40) return 'fair'
  return 'needs_attention'
}

// ==================== Main Handler ====================
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const url = new URL(req.url)
    const pathParts = url.pathname.split('/').filter(Boolean)

    // ==================== GET /api/investors/{id}/portfolio ====================
    if (req.method === 'GET' && pathParts[0] === 'api' && pathParts[1] === 'investors' && pathParts[3] === 'portfolio') {
      const investorId = parseInt(pathParts[2])

      const { data: investor, error: investorError } = await supabase
        .from('fin_investors')
        .select('*')
        .eq('id', investorId)
        .single()

      if (investorError || !investor) {
        return new Response(
          JSON.stringify({ error: 'Investor not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const { data: investments, error: investmentsError } = await supabase
        .from('fin_investments')
        .select('*')
        .eq('investor_id', investorId)

      if (investmentsError) throw investmentsError

      const metrics = FinancialCalculator.calculatePortfolioMetrics(investments || [])

      await supabase
        .from('fin_investors')
        .update({
          total_investment: metrics.total_investment,
          current_portfolio_value: metrics.current_value,
          overall_roi: metrics.overall_roi,
          diversification_score: metrics.diversification_score,
          sharpe_ratio: metrics.sharpe_ratio
        })
        .eq('id', investorId)

      const { insights, recommendations } = generateInsights(metrics)
      const portfolioHealth = calculatePortfolioHealth(metrics)

      const investmentsWithROI = (investments || []).map(inv => {
        const roi = FinancialCalculator.calculateROI(
          parseFloat(inv.initial_amount),
          parseFloat(inv.current_value)
        )
        return {
          ...inv,
          roi: roi.roi,
          roi_percentage: roi.roi_percentage
        }
      })

      return new Response(
        JSON.stringify({
          investor: {
            id: investor.id,
            name: investor.name,
            email: investor.email,
            member_since: investor.created_at
          },
          portfolio: {
            total_investment: metrics.total_investment,
            current_value: metrics.current_value,
            overall_roi: metrics.overall_roi,
            roi_percentage: metrics.overall_roi_percentage,
            diversification_score: metrics.diversification_score,
            sharpe_ratio: metrics.sharpe_ratio,
            portfolio_health: portfolioHealth
          },
          investments: investmentsWithROI,
          analysis: metrics,
          insights,
          recommendations,
          analyzed_by: 'Financial Analyzer Agent #72',
          timestamp: new Date().toISOString()
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // ==================== POST /tasks/daily-roi ====================
    if (req.method === 'POST' && pathParts[0] === 'tasks' && pathParts[1] === 'daily-roi') {
      console.log('Starting daily ROI calculation...')

      const { data: agent } = await supabase
        .from('fin_agents')
        .select('id')
        .eq('type', 'financial_analyzer')
        .single()

      if (!agent) throw new Error('Agent not found')

      const { data: investments } = await supabase
        .from('fin_investments')
        .select('*')

      let updatedCount = 0
      const timestamp = new Date().toISOString()

      for (const investment of investments || []) {
        const roiData = FinancialCalculator.calculateROI(
          parseFloat(investment.initial_amount),
          parseFloat(investment.current_value)
        )

        await supabase
          .from('fin_investments')
          .update({
            roi: roiData.roi,
            roi_percentage: roiData.roi_percentage,
            last_updated: timestamp
          })
          .eq('id', investment.id)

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
              asset_type: investment.asset_type
            }
          })

        updatedCount++
      }

      return new Response(
        JSON.stringify({
          task: 'daily_roi_calculation',
          status: 'completed',
          timestamp,
          investments_updated: updatedCount
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // ==================== POST /tasks/monthly-growth ====================
    if (req.method === 'POST' && pathParts[0] === 'tasks' && pathParts[1] === 'monthly-growth') {
      console.log('Starting monthly growth calculation...')

      const { data: agent } = await supabase
        .from('fin_agents')
        .select('id')
        .eq('type', 'financial_analyzer')
        .single()

      if (!agent) throw new Error('Agent not found')

      const { data: investors } = await supabase
        .from('fin_investors')
        .select('*')

      const growthData = []
      const timestamp = new Date().toISOString()
      const lastMonth = new Date()
      lastMonth.setDate(lastMonth.getDate() - 30)

      for (const investor of investors || []) {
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

          const growthRate = FinancialCalculator.calculateGrowthRate(initialValue, finalValue, 1)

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
                final_value: finalValue
              }
            })

          growthData.push({
            investor_id: investor.id,
            investor_name: investor.name,
            growth_rate: growthRate
          })
        } else {
          await supabase
            .from('fin_performance_history')
            .insert({
              agent_id: agent.id,
              investor_id: investor.id,
              metric_type: 'portfolio_value',
              metric_value: investor.current_portfolio_value,
              period: 'snapshot',
              recorded_at: timestamp
            })
        }
      }

      return new Response(
        JSON.stringify({
          task: 'monthly_growth_calculation',
          status: 'completed',
          timestamp,
          investors_analyzed: investors?.length || 0,
          growth_data: growthData
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Health check
    if (req.method === 'GET' && pathParts[0] === 'health') {
      return new Response(
        JSON.stringify({ status: 'healthy', agent: 'Financial Analyzer #72', version: '1.0.0' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Not found' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
