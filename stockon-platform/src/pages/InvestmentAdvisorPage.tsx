import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Shield, 
  DollarSign, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Settings,
  PieChart,
  BarChart3,
  Lightbulb,
  Star,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import { useAuthStore } from '@/store'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

interface InvestmentProfile {
  id: string
  risk_tolerance: string
  investment_horizon: string
  preferred_assets: string[]
  portfolio_size_category: string
  investment_goals: string[]
  monthly_budget_min: number
  monthly_budget_max: number
  diversification_preference: string
  sector_preferences: string[]
  geographic_preference: string
}

interface Recommendation {
  id: string
  type: string
  confidence_score: number
  reasoning: string
  priority_score: number
  recommendation_data: {
    action: string
    target_allocation: string
    suggested_investments: string[]
    expected_outcome: string
    time_horizon: string
    risk_level: string
  }
}

interface Opportunity {
  id: string
  opportunity_type: string
  symbol: string
  company_name: string
  sector: string
  current_price: number
  target_price: number
  recommendation_score: number
  reasoning: string
  risk_assessment: string
  expected_return: number
  time_horizon: string
}

interface PortfolioAnalytics {
  total_portfolio_value: number
  daily_change: number
  daily_change_percentage: number
  portfolio_risk_score: number
  diversification_score: number
  monthly_return: number
  ytd_return: number
}

const InvestmentAdvisorPage: React.FC = () => {
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('recommendations')
  const [profile, setProfile] = useState<InvestmentProfile | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [portfolio, setPortfolio] = useState<PortfolioAnalytics | null>(null)
  const [showProfileModal, setShowProfileModal] = useState(false)

  const userId = user?.id || '11111111-1111-1111-1111-111111111111'

  useEffect(() => {
    if (userId) {
      loadInvestmentData()
    }
  }, [userId])

  const loadInvestmentData = async () => {
    setLoading(true)
    try {
      // Load recommendations
      const { data: recommendationsData, error: recommendationsError } = await supabase.functions.invoke(
        'agent-16-investment-advisor',
        {
          body: { method: 'recommend', user_id: userId }
        }
      )

      if (recommendationsError) throw recommendationsError
      setRecommendations(recommendationsData?.recommendations || [])

      // Load opportunities
      const { data: opportunitiesData, error: opportunitiesError } = await supabase.functions.invoke(
        'agent-16-investment-advisor',
        {
          body: { method: 'opportunities', user_id: userId }
        }
      )

      if (opportunitiesError) throw opportunitiesError
      setOpportunities(opportunitiesData?.opportunities || [])

      // Load profile
      setProfile(opportunitiesData?.profile || null)

      // Load portfolio analytics
      const { data: portfolioData, error: portfolioError } = await supabase.functions.invoke(
        'agent-16-investment-advisor',
        {
          body: { method: 'analyze-portfolio', user_id: userId }
        }
      )

      if (portfolioError) throw portfolioError
      setPortfolio(portfolioData?.portfolio_analysis || null)

      toast.success('Investment advisor data loaded successfully')
    } catch (error: any) {
      console.error('Error loading investment data:', error)
      toast.error('Failed to load investment data: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'asset_allocation':
        return <PieChart className="h-5 w-5" />
      case 'portfolio_rebalance':
        return <RefreshCw className="h-5 w-5" />
      case 'new_investment':
        return <Target className="h-5 w-5" />
      case 'risk_adjustment':
        return <Shield className="h-5 w-5" />
      case 'opportunity':
        return <Lightbulb className="h-5 w-5" />
      default:
        return <TrendingUp className="h-5 w-5" />
    }
  }

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low':
        return 'text-green-600 bg-green-100'
      case 'medium':
        return 'text-yellow-600 bg-yellow-100'
      case 'high':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getPriorityBadge = (priority: number) => {
    if (priority >= 80) return { text: 'High', color: 'bg-red-100 text-red-800' }
    if (priority >= 60) return { text: 'Medium', color: 'bg-yellow-100 text-yellow-800' }
    return { text: 'Low', color: 'bg-green-100 text-green-800' }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Investment Advisor</h1>
              <p className="mt-2 text-gray-600">
                AI-powered investment recommendations and portfolio optimization
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={loadInvestmentData}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Settings className="h-4 w-4 mr-2" />
                Profile
              </button>
            </div>
          </div>
        </div>

        {/* Portfolio Summary Cards */}
        {portfolio && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Portfolio Value</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${portfolio.total_portfolio_value?.toLocaleString() || '0'}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-blue-600" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Daily Change</p>
                  <div className="flex items-center">
                    <p className={`text-2xl font-bold ${portfolio.daily_change_percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {portfolio.daily_change_percentage >= 0 ? '+' : ''}{portfolio.daily_change_percentage?.toFixed(2) || '0.00'}%
                    </p>
                    {portfolio.daily_change_percentage >= 0 ? (
                      <ArrowUpRight className="h-5 w-5 text-green-600 ml-1" />
                    ) : (
                      <ArrowDownRight className="h-5 w-5 text-red-600 ml-1" />
                    )}
                  </div>
                </div>
                {portfolio.daily_change_percentage >= 0 ? (
                  <TrendingUp className="h-8 w-8 text-green-600" />
                ) : (
                  <TrendingDown className="h-8 w-8 text-red-600" />
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Risk Score</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {((portfolio.portfolio_risk_score || 0) * 100).toFixed(0)}%
                  </p>
                </div>
                <Shield className="h-8 w-8 text-yellow-600" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Diversification</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {((portfolio.diversification_score || 0) * 100).toFixed(0)}%
                  </p>
                </div>
                <BarChart3 className="h-8 w-8 text-purple-600" />
              </div>
            </motion.div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'recommendations', label: 'AI Recommendations', icon: Lightbulb },
                { id: 'opportunities', label: 'Investment Opportunities', icon: Target },
                { id: 'portfolio', label: 'Portfolio Analysis', icon: BarChart3 }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-4 w-4 mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'recommendations' && (
            <div className="space-y-4">
              {recommendations.length > 0 ? (
                recommendations.map((rec, index) => (
                  <motion.div
                    key={rec.id || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl shadow-sm p-6"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          {getRecommendationIcon(rec.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {rec.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(rec.priority_score).color}`}>
                              {getPriorityBadge(rec.priority_score).text}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-3">{rec.reasoning}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="font-medium text-gray-700">Action:</span>
                              <p className="text-gray-600">{rec.recommendation_data.action}</p>
                            </div>
                            <div>
                              <span className="font-medium text-gray-700">Target:</span>
                              <p className="text-gray-600">{rec.recommendation_data.target_allocation}</p>
                            </div>
                            <div>
                              <span className="font-medium text-gray-700">Time Horizon:</span>
                              <p className="text-gray-600">{rec.recommendation_data.time_horizon}</p>
                            </div>
                          </div>

                          {rec.recommendation_data.suggested_investments && (
                            <div className="mt-3">
                              <span className="font-medium text-gray-700">Suggested Investments:</span>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {rec.recommendation_data.suggested_investments.map((investment, i) => (
                                  <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                                    {investment}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Confidence</p>
                          <p className="text-lg font-semibold text-green-600">
                            {(rec.confidence_score * 100).toFixed(0)}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No recommendations yet</h3>
                  <p className="text-gray-600">Update your investment profile to get personalized recommendations</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'opportunities' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {opportunities.length > 0 ? (
                opportunities.map((opp, index) => (
                  <motion.div
                    key={opp.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl shadow-sm p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{opp.symbol}</h3>
                        <p className="text-sm text-gray-600">{opp.company_name}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(opp.risk_assessment)}`}>
                        {opp.risk_assessment}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Current Price:</span>
                        <span className="text-sm font-medium">${opp.current_price?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Target Price:</span>
                        <span className="text-sm font-medium text-green-600">${opp.target_price?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Expected Return:</span>
                        <span className="text-sm font-medium text-green-600">+{opp.expected_return?.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Score:</span>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 mr-1" />
                          <span className="text-sm font-medium">{opp.recommendation_score}/100</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs text-gray-600">{opp.reasoning}</p>
                    </div>

                    <button className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                      Learn More
                    </button>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No opportunities found</h3>
                  <p className="text-gray-600">Check back later for new investment opportunities</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'portfolio' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Portfolio Analysis</h3>
              {portfolio ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Performance Metrics</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Monthly Return:</span>
                        <span className="text-sm font-medium text-green-600">
                          +{portfolio.monthly_return?.toFixed(2) || '0.00'}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">YTD Return:</span>
                        <span className="text-sm font-medium text-green-600">
                          +{portfolio.ytd_return?.toFixed(2) || '0.00'}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Risk Level:</span>
                        <span className={`text-sm font-medium ${
                          (portfolio.portfolio_risk_score || 0) > 0.7 ? 'text-red-600' : 
                          (portfolio.portfolio_risk_score || 0) > 0.4 ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {(portfolio.portfolio_risk_score || 0) > 0.7 ? 'High' : 
                           (portfolio.portfolio_risk_score || 0) > 0.4 ? 'Medium' : 'Low'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Diversification:</span>
                        <span className="text-sm font-medium">
                          {((portfolio.diversification_score || 0) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Analysis Summary</h4>
                    <div className="space-y-3">
                      <p className="text-sm text-gray-600">
                        Your portfolio shows {portfolio.diversification_score > 0.6 ? 'good' : 'moderate'} diversification 
                        with a {portfolio.portfolio_risk_score > 0.7 ? 'high' : portfolio.portfolio_risk_score > 0.4 ? 'moderate' : 'low'} risk profile.
                      </p>
                      <p className="text-sm text-gray-600">
                        Consider reviewing your asset allocation to optimize for your investment goals.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Portfolio analysis data not available</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default InvestmentAdvisorPage