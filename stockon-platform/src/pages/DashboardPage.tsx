import React from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Award,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Eye,
  Target,
  Zap
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useUserInvestments, usePortfolioMetrics, useFeaturedAgents } from '@/lib/queries'
import { useUIStore } from '@/store'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Link } from 'react-router-dom'

export function DashboardPage() {
  const { user, profile } = useAuth()
  const { language } = useUIStore()
  
  const { data: investments, isLoading: investmentsLoading } = useUserInvestments(user?.id)
  const { data: metrics, isLoading: metricsLoading } = usePortfolioMetrics(user?.id)
  const { data: featuredAgents, isLoading: agentsLoading } = useFeaturedAgents()

  const content = {
    welcome: { ar: 'مرحباً', en: 'Welcome' },
    dashboardTitle: { ar: 'لوحة التحكم', en: 'Dashboard' },
    portfolioOverview: { ar: 'نظرة عامة على المحفظة', en: 'Portfolio Overview' },
    totalValue: { ar: 'القيمة الإجمالية', en: 'Total Value' },
    totalReturns: { ar: 'إجمالي العوائد', en: 'Total Returns' },
    monthlyIncome: { ar: 'الدخل الشهري', en: 'Monthly Income' },
    activeInvestments: { ar: 'الاستثمارات النشطة', en: 'Active Investments' },
    recentActivity: { ar: 'النشاط الأخير', en: 'Recent Activity' },
    featuredAgents: { ar: 'الوكلاء المميزون', en: 'Featured Agents' },
    viewAll: { ar: 'عرض الكل', en: 'View All' },
    investNow: { ar: 'استثمر الآن', en: 'Invest Now' },
    noInvestments: { ar: 'لا توجد استثمارات بعد', en: 'No investments yet' },
    startInvesting: { ar: 'ابدأ الاستثمار', en: 'Start Investing' }
  }

  const t = content

  if (investmentsLoading || metricsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const stats = [
    {
      title: t.totalValue[language],
      value: `$${metrics?.totalValue?.toLocaleString() || '0'}`,
      change: '+12.5%',
      changeType: 'positive' as const,
      icon: DollarSign
    },
    {
      title: t.totalReturns[language],
      value: `$${metrics?.totalReturns?.toLocaleString() || '0'}`,
      change: '-2.1%',
      changeType: 'negative' as const,
      icon: TrendingUp
    },
    {
      title: t.monthlyIncome[language],
      value: `$${metrics?.monthlyIncome?.toLocaleString() || '0'}`,
      change: '+15.3%',
      changeType: 'positive' as const,
      icon: Target
    },
    {
      title: t.activeInvestments[language],
      value: investments?.length.toString() || '0',
      change: `+${investments?.length || 0}`,
      changeType: 'neutral' as const,
      icon: Award
    }
  ]

  return (
    <div className={`min-h-screen bg-gray-50 ${language === 'ar' ? 'rtl' : 'ltr'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">
            {t.welcome[language]}, {profile?.full_name || profile?.username || 'User'}! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            {language === 'ar' 
              ? 'إليك نظرة عامة على محفظتك الاستثمارية اليوم' 
              : "Here's your investment portfolio overview today"
            }
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    {stat.changeType === 'positive' ? (
                      <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                    ) : stat.changeType === 'negative' ? (
                      <ArrowDownRight className="w-4 h-4 text-red-500 mr-1" />
                    ) : null}
                    <span className={`text-sm font-medium ${
                      stat.changeType === 'positive' ? 'text-green-600' :
                      stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Investments */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                {t.recentActivity[language]}
              </h3>
              <Link
                to="/portfolio"
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                {t.viewAll[language]}
              </Link>
            </div>

            {investments && investments.length > 0 ? (
              <div className="space-y-4">
                {investments.slice(0, 5).map((investment) => (
                  <div key={investment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Agent #{investment.agent_id}</p>
                        <p className="text-sm text-gray-600">
                          {investment.tokens_received?.toFixed(2)} tokens
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        ${investment.amount.toLocaleString()}
                      </p>
                      <p className="text-sm text-green-600">
                        +${investment.total_returns.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">{t.noInvestments[language]}</p>
                <Link
                  to="/#agent-marketplace"
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  <PlusCircle className="w-4 h-4 mr-2" />
                  {t.startInvesting[language]}
                </Link>
              </div>
            )}
          </motion.div>

          {/* Featured Agents */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                {t.featuredAgents[language]}
              </h3>
              <Link
                to="/#agent-marketplace"
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                {t.viewAll[language]}
              </Link>
            </div>

            {agentsLoading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : (
              <div className="space-y-4">
                {featuredAgents?.slice(0, 4).map((agent) => (
                  <div key={agent.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{agent.name}</p>
                        <p className="text-sm text-gray-600">{agent.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {agent.performance_score}/100
                      </p>
                      <p className="text-sm text-green-600">
                        ${agent.monthly_revenue.toLocaleString()}/mo
                      </p>
                    </div>
                  </div>
                ))}
                
                <Link
                  to="/#agent-marketplace"
                  className="block w-full p-4 text-center bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  <span className="flex items-center justify-center">
                    <Eye className="w-4 h-4 mr-2" />
                    {language === 'ar' ? 'استكشف جميع الوكلاء' : 'Explore All Agents'}
                  </span>
                </Link>
              </div>
            )}
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white"
        >
          <h3 className="text-xl font-bold mb-4">
            {language === 'ar' ? 'إجراءات سريعة' : 'Quick Actions'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/#agent-marketplace"
              className="bg-white/20 backdrop-blur-sm rounded-lg p-4 hover:bg-white/30 transition-colors"
            >
              <PlusCircle className="w-6 h-6 mb-2" />
              <p className="font-medium">
                {language === 'ar' ? 'استثمار جديد' : 'New Investment'}
              </p>
              <p className="text-sm opacity-80">
                {language === 'ar' ? 'اكتشف الوكلاء الجدد' : 'Discover new agents'}
              </p>
            </Link>
            
            <Link
              to="/portfolio"
              className="bg-white/20 backdrop-blur-sm rounded-lg p-4 hover:bg-white/30 transition-colors"
            >
              <TrendingUp className="w-6 h-6 mb-2" />
              <p className="font-medium">
                {language === 'ar' ? 'عرض المحفظة' : 'View Portfolio'}
              </p>
              <p className="text-sm opacity-80">
                {language === 'ar' ? 'تتبع استثماراتك' : 'Track your investments'}
              </p>
            </Link>
            
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 hover:bg-white/30 transition-colors cursor-pointer">
              <Users className="w-6 h-6 mb-2" />
              <p className="font-medium">
                {language === 'ar' ? 'دعوة أصدقاء' : 'Invite Friends'}
              </p>
              <p className="text-sm opacity-80">
                {language === 'ar' ? 'احصل على مكافآت' : 'Earn rewards'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default DashboardPage