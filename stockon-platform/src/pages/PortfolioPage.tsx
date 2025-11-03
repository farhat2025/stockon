import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign, 
  PieChart,
  BarChart3,
  Filter,
  Download,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Zap
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useUserInvestments, usePortfolioMetrics } from '@/lib/queries'
import { useUIStore } from '@/store'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Link } from 'react-router-dom'

export function PortfolioPage() {
  const { user } = useAuth()
  const { language } = useUIStore()
  const [timeRange, setTimeRange] = useState('30d')
  const [sortBy, setSortBy] = useState('performance')

  const { data: investments, isLoading: investmentsLoading } = useUserInvestments(user?.id)
  const { data: metrics, isLoading: metricsLoading } = usePortfolioMetrics(user?.id)

  const content = {
    portfolioTitle: { ar: 'محفظة الاستثمارات', en: 'Investment Portfolio' },
    overview: { ar: 'نظرة عامة', en: 'Overview' },
    holdings: { ar: 'الحيازات', en: 'Holdings' },
    performance: { ar: 'الأداء', en: 'Performance' },
    totalValue: { ar: 'القيمة الإجمالية', en: 'Total Value' },
    totalReturns: { ar: 'إجمالي العوائد', en: 'Total Returns' },
    monthlyIncome: { ar: 'الدخل الشهري', en: 'Monthly Income' },
    roi: { ar: 'عائد الاستثمار', en: 'ROI' },
    sortBy: { ar: 'ترتيب حسب', en: 'Sort by' },
    filterBy: { ar: 'تصفية', en: 'Filter' },
    exportData: { ar: 'تصدير البيانات', en: 'Export Data' },
    viewAgent: { ar: 'عرض الوكيل', en: 'View Agent' },
    noInvestments: { ar: 'لا توجد استثمارات', en: 'No investments' },
    startInvesting: { ar: 'ابدأ الاستثمار', en: 'Start Investing' },
    last30Days: { ar: 'آخر 30 يوم', en: 'Last 30 Days' },
    last90Days: { ar: 'آخر 90 يوم', en: 'Last 90 Days' },
    lastYear: { ar: 'آخر سنة', en: 'Last Year' },
    allTime: { ar: 'كل الوقت', en: 'All Time' }
  }

  const t = content

  if (investmentsLoading || metricsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const portfolioStats = [
    {
      title: t.totalValue[language],
      value: `$${metrics?.totalValue?.toLocaleString() || '0'}`,
      change: '+12.5%',
      changeType: 'positive' as const,
      icon: DollarSign,
      description: language === 'ar' ? 'القيمة الحالية لجميع الاستثمارات' : 'Current value of all investments'
    },
    {
      title: t.totalReturns[language],
      value: `$${metrics?.totalReturns?.toLocaleString() || '0'}`,
      change: '+8.2%',
      changeType: 'positive' as const,
      icon: TrendingUp,
      description: language === 'ar' ? 'إجمالي الأرباح المحققة' : 'Total realized profits'
    },
    {
      title: t.monthlyIncome[language],
      value: `$${metrics?.monthlyIncome?.toLocaleString() || '0'}`,
      change: '+15.3%',
      changeType: 'positive' as const,
      icon: BarChart3,
      description: language === 'ar' ? 'الدخل الشهري المتوقع' : 'Expected monthly income'
    },
    {
      title: t.roi[language],
      value: '24.8%',
      change: '+2.1%',
      changeType: 'positive' as const,
      icon: PieChart,
      description: language === 'ar' ? 'متوسط عائد الاستثمار' : 'Average return on investment'
    }
  ]

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'high': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'partial_sold': return 'bg-yellow-100 text-yellow-800'
      case 'sold': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${language === 'ar' ? 'rtl' : 'ltr'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t.portfolioTitle[language]}
            </h1>
            <p className="text-gray-600 mt-2">
              {language === 'ar' 
                ? 'تتبع وإدارة استثماراتك في الوكلاء الذكية' 
                : 'Track and manage your AI agent investments'
              }
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7d">{language === 'ar' ? 'آخر 7 أيام' : 'Last 7 days'}</option>
              <option value="30d">{t.last30Days[language]}</option>
              <option value="90d">{t.last90Days[language]}</option>
              <option value="1y">{t.lastYear[language]}</option>
              <option value="all">{t.allTime[language]}</option>
            </select>
            
            <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              <Download className="w-4 h-4 mr-2" />
              {t.exportData[language]}
            </button>
          </div>
        </motion.div>

        {/* Portfolio Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {portfolioStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <stat.icon className="w-5 h-5 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                  <div className="flex items-center">
                    {stat.changeType === 'positive' ? (
                      <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm font-medium ${
                      stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{stat.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Portfolio Chart Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              {t.performance[language]}
            </h3>
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg">
                {language === 'ar' ? 'القيمة' : 'Value'}
              </button>
              <button className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                {language === 'ar' ? 'العوائد' : 'Returns'}
              </button>
            </div>
          </div>
          
          {/* Mock Chart */}
          <div className="h-64 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {language === 'ar' ? 'مخطط الأداء سيكون متاحاً قريباً' : 'Performance chart coming soon'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Holdings Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200"
        >
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {t.holdings[language]} ({investments?.length || 0})
              </h3>
              
              <div className="flex items-center space-x-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="performance">{t.performance[language]}</option>
                  <option value="value">{language === 'ar' ? 'القيمة' : 'Value'}</option>
                  <option value="date">{language === 'ar' ? 'التاريخ' : 'Date'}</option>
                  <option value="returns">{language === 'ar' ? 'العوائد' : 'Returns'}</option>
                </select>
                
                <button className="flex items-center px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                  <Filter className="w-4 h-4 mr-1" />
                  {t.filterBy[language]}
                </button>
              </div>
            </div>
          </div>

          {investments && investments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {language === 'ar' ? 'الوكيل' : 'Agent'}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {language === 'ar' ? 'الاستثمار' : 'Investment'}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {language === 'ar' ? 'الحالة' : 'Status'}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {language === 'ar' ? 'العوائد' : 'Returns'}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {language === 'ar' ? 'الدخل الشهري' : 'Monthly Income'}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {language === 'ar' ? 'إجراءات' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {investments.map((investment) => (
                    <tr key={investment.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center mr-3">
                            <Zap className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              Agent #{investment.agent_id}
                            </div>
                            <div className="text-sm text-gray-500">
                              {investment.tokens_received?.toFixed(2)} tokens
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          ${investment.amount.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          {investment.ownership_percentage?.toFixed(3)}% ownership
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(investment.status)}`}>
                          {investment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                          <span className="text-sm font-medium text-green-600">
                            +${investment.total_returns.toFixed(2)}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {((investment.total_returns / investment.amount) * 100).toFixed(1)}% ROI
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          ${investment.monthly_income.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {language === 'ar' ? 'شهرياً' : 'per month'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          to={`/agent/${investment.agent_id}`}
                          className="flex items-center text-purple-600 hover:text-purple-700 text-sm font-medium"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          {t.viewAgent[language]}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <PieChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t.noInvestments[language]}
              </h3>
              <p className="text-gray-600 mb-6">
                {language === 'ar' 
                  ? 'ابدأ رحلتك الاستثمارية باستكشاف الوكلاء الذكية المتاحة' 
                  : 'Start your investment journey by exploring available AI agents'
                }
              </p>
              <Link
                to="/#agent-marketplace"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
              >
                <Zap className="w-4 h-4 mr-2" />
                {t.startInvesting[language]}
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default PortfolioPage