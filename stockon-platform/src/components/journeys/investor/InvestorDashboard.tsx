import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ComposedChart, Legend } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3, 
  PieChart as PieChartIcon,
  Users,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Download,
  Settings,
  RefreshCw,
  Plus,
  Minus,
  Eye,
  EyeOff,
  Share2,
  Bell,
  CreditCard,
  Wallet,
  Building,
  Globe,
  Zap,
  Shield,
  Clock,
  AlertCircle,
  CheckCircle,
  Star,
  Activity,
  Award,
  BellRing,
  ArrowLeftRight,
  History
} from 'lucide-react';

// Mock portfolio data
const portfolioOverview = {
  totalValue: 127500,
  totalInvested: 100000,
  totalReturn: 27500,
  totalReturnPercentage: 27.5,
  todayChange: 1250,
  todayChangePercentage: 0.99,
  agents: 3,
  cashAvailable: 15000,
  monthlyReturn: 3200,
  monthlyReturnPercentage: 2.8,
};

const agentPerformance = [
  {
    id: 1,
    name: 'STOCKON Trading Bot',
    category: 'Trading',
    allocation: 45,
    currentValue: 57500,
    investedAmount: 45000,
    return: 12500,
    returnPercentage: 27.8,
    monthlyPerformance: 3.2,
    status: 'active',
    riskLevel: 'Medium',
    trustScore: 96,
  },
  {
    id: 2,
    name: 'AI Portfolio Optimizer',
    category: 'Portfolio Management',
    allocation: 35,
    currentValue: 35500,
    investedAmount: 35000,
    return: 500,
    returnPercentage: 1.4,
    monthlyPerformance: 1.8,
    status: 'active',
    riskLevel: 'Low',
    trustScore: 92,
  },
  {
    id: 3,
    name: 'Market Sentiment Analyzer',
    category: 'Analysis',
    allocation: 20,
    currentValue: 20000,
    investedAmount: 20000,
    return: 0,
    returnPercentage: 0.0,
    monthlyPerformance: 2.1,
    status: 'paused',
    riskLevel: 'Low',
    trustScore: 94,
  },
];

const monthlyPerformance = [
  { month: 'يناير', value: 105000, return: 5.0 },
  { month: 'فبراير', value: 108500, return: 3.3 },
  { month: 'مارس', value: 112000, return: 3.2 },
  { month: 'أبريل', value: 115500, return: 3.1 },
  { month: 'مايو', value: 119000, return: 3.0 },
  { month: 'يونيو', value: 122500, return: 2.9 },
  { month: 'يوليو', value: 125000, return: 2.0 },
  { month: 'أغسطس', value: 127500, return: 2.0 },
];

const withdrawalHistory = [
  { id: 1, date: '2024-11-01', amount: 2500, type: 'ربح شهري', status: 'completed', agent: 'STOCKON Trading Bot' },
  { id: 2, date: '2024-10-01', amount: 1800, type: 'ربح شهري', status: 'completed', agent: 'AI Portfolio Optimizer' },
  { id: 3, date: '2024-09-15', amount: 5000, type: 'سحب جزئي', status: 'pending', agent: 'جميع الوكلاء' },
  { id: 4, date: '2024-09-01', amount: 2200, type: 'ربح شهري', status: 'completed', agent: 'STOCKON Trading Bot' },
];

const upcomingWithdrawals = [
  { date: '2024-12-01', amount: 3200, type: 'ربح شهري', status: 'scheduled' },
  { date: '2024-12-15', amount: 10000, type: 'سحب كبير', status: 'scheduled' },
];

const alerts = [
  { id: 1, type: 'profit', message: 'ربح 1,250$ اليوم من STOCKON Trading Bot', time: '2 ساعة', priority: 'high' },
  { id: 2, type: 'rebalance', message: 'يُنصح بإعادة توزيع المحفظة', time: '1 يوم', priority: 'medium' },
  { id: 3, type: 'maintenance', message: 'صيانة مجدولة لـ AI Portfolio Optimizer', time: '3 أيام', priority: 'low' },
];

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

// Supabase integration functions (to be implemented)
// const getPortfolioData = async (investorId) => {
//   const { data, error } = await supabase
//     .from('investor_portfolios')
//     .select('*')
//     .eq('investor_id', investorId);
// };

// const getAgentPerformance = async (portfolioId) => {
//   const { data, error } = await supabase
//     .from('agent_performance')
//     .select('*')
//     .eq('portfolio_id', portfolioId)
//     .order('created_at', { ascending: false });
// };

// const createWithdrawalRequest = async (withdrawalData) => {
//   const { data, error } = await supabase
//     .from('withdrawal_requests')
//     .insert([withdrawalData]);
// };

const InvestorDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawalMethod, setWithdrawalMethod] = useState('bank');

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      // Mock refresh
      await new Promise(resolve => setTimeout(resolve, 2000));
      // TODO: Implement real data refresh from Supabase
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdrawal = async () => {
    if (!withdrawAmount) return;
    
    setIsLoading(true);
    try {
      // Mock withdrawal
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // TODO: Implement Supabase integration
      // const { data, error } = await supabase
      //   .from('withdrawal_requests')
      //   .insert({
      //     investor_id: user.id,
      //     amount: parseFloat(withdrawAmount),
      //     method: withdrawalMethod,
      //     status: 'pending'
      //   });
      
      alert(`تم إرسال طلب سحب ${withdrawAmount}$ بنجاح!`);
      setWithdrawAmount('');
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      alert('حدث خطأ أثناء معالجة الطلب');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getChangeIcon = (change: number) => {
    return change >= 0 ? 
      <ArrowUpRight className="w-4 h-4 text-green-600" /> : 
      <ArrowDownRight className="w-4 h-4 text-red-600" />;
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'profit': return <DollarSign className="w-4 h-4 text-green-600" />;
      case 'rebalance': return <Target className="w-4 h-4 text-blue-600" />;
      case 'maintenance': return <Settings className="w-4 h-4 text-yellow-600" />;
      default: return <Bell className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl text-white">
              <BarChart3 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">لوحة تحكم المستثمر</h1>
              <p className="text-gray-600">مراقبة وإدارة محفظتك الاستثمارية</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setShowBalance(!showBalance)}>
              {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button className="bg-gradient-to-r from-emerald-600 to-teal-600">
              <Plus className="w-4 h-4 ml-2" />
              إضافة استثمار
            </Button>
          </div>
        </div>
        
        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">القيمة الإجمالية</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {showBalance ? formatCurrency(portfolioOverview.totalValue) : '••••••'}
                  </p>
                  <div className={`flex items-center gap-1 text-sm ${getChangeColor(portfolioOverview.todayChange)}`}>
                    {getChangeIcon(portfolioOverview.todayChange)}
                    {showBalance ? formatCurrency(portfolioOverview.todayChange) : '••••'}
                    ({portfolioOverview.todayChangePercentage}%)
                  </div>
                </div>
                <div className="p-3 bg-emerald-100 rounded-full">
                  <Wallet className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">إجمالي العوائد</p>
                  <p className="text-2xl font-bold text-green-600">
                    {showBalance ? formatCurrency(portfolioOverview.totalReturn) : '••••••'}
                  </p>
                  <div className="text-sm text-green-600">
                    +{portfolioOverview.totalReturnPercentage}%
                  </div>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">العوائد الشهرية</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {showBalance ? formatCurrency(portfolioOverview.monthlyReturn) : '••••'}
                  </p>
                  <div className="text-sm text-blue-600">
                    +{portfolioOverview.monthlyReturnPercentage}%
                  </div>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">الوكلاء النشطة</p>
                  <p className="text-2xl font-bold text-purple-600">{portfolioOverview.agents}</p>
                  <div className="text-sm text-gray-600">
                    {portfolioOverview.cashAvailable}$ نقدي
                  </div>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="agents" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            الوكلاء
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            الأداء
          </TabsTrigger>
          <TabsTrigger value="withdrawals" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            السحوبات
          </TabsTrigger>
          <TabsTrigger value="alerts" className="flex items-center gap-2">
            <BellRing className="w-4 h-4" />
            الإشعارات
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Portfolio Value Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  تطور قيمة المحفظة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [formatCurrency(value as number), 'القيمة']} />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#10b981" 
                      fill="#10b981" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Asset Allocation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-purple-600" />
                  توزيع الأصول
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={agentPerformance}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="allocation"
                      label={({ allocation }) => `${allocation}%`}
                    >
                      {agentPerformance.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {agentPerformance.map((agent, index) => (
                    <div key={agent.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span>{agent.name}</span>
                      </div>
                      <span className="font-medium">{agent.allocation}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="p-3 bg-blue-100 rounded-full w-fit mx-auto mb-4">
                    <Plus className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-blue-900 mb-2">إضافة استثمار</h3>
                  <p className="text-sm text-blue-700 mb-4">
                    استكشف ووكلاء جدد للاستثمار
                  </p>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    استكشاف الوكلاء
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="p-3 bg-green-100 rounded-full w-fit mx-auto mb-4">
                    <ArrowLeftRight className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-green-900 mb-2">إعادة توزيع</h3>
                  <p className="text-sm text-green-700 mb-4">
                    وازن محفظتك للاستثمار الأمثل
                  </p>
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    بدء إعادة التوازن
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="p-3 bg-purple-100 rounded-full w-fit mx-auto mb-4">
                    <Download className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-purple-900 mb-2">تقرير شامل</h3>
                  <p className="text-sm text-purple-700 mb-4">
                    حمّل تقرير مفصل عن أداء محفظتك
                  </p>
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    تحميل التقرير
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Agents Tab */}
        <TabsContent value="agents" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agentPerformance.map((agent) => (
              <Card key={agent.id} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Zap className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{agent.name}</CardTitle>
                        <p className="text-sm text-gray-600">{agent.category}</p>
                      </div>
                    </div>
                    <Badge 
                      variant={agent.status === 'active' ? 'default' : 'secondary'}
                      className={agent.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {agent.status === 'active' ? 'نشط' : 'متوقف'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Allocation and Value */}
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-gray-900">
                        {showBalance ? formatCurrency(agent.currentValue) : '••••••'}
                      </div>
                      <div className="text-sm text-gray-600">القيمة الحالية</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-gray-900">{agent.allocation}%</div>
                      <div className="text-sm text-gray-600">النسبة من المحفظة</div>
                    </div>
                  </div>

                  {/* Performance */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">العوائد الإجمالية:</span>
                      <span className={`font-semibold ${getChangeColor(agent.return)}`}>
                        {showBalance ? formatCurrency(agent.return) : '••••'} ({agent.returnPercentage}%)
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">أداء هذا الشهر:</span>
                      <span className="font-semibold text-blue-600">
                        {showBalance ? `+${agent.monthlyPerformance}%` : '+••%'}
                      </span>
                    </div>
                  </div>

                  {/* Risk and Trust */}
                  <div className="flex justify-between items-center">
                    <Badge className={`${
                      agent.riskLevel === 'Low' ? 'bg-green-100 text-green-800' :
                      agent.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {agent.riskLevel === 'Low' ? 'مخاطر منخفضة' :
                       agent.riskLevel === 'Medium' ? 'مخاطر متوسطة' : 'مخاطر عالية'}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Shield className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium">{agent.trustScore}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" className="flex-1">
                      <Eye className="w-4 h-4 ml-2" />
                      عرض التفاصيل
                    </Button>
                    <Button size="sm" variant="outline">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Portfolio Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                ملخص المحفظة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-emerald-600 mb-1">
                    {showBalance ? formatCurrency(portfolioOverview.totalInvested) : '••••••'}
                  </div>
                  <div className="text-sm text-gray-600">إجمالي الاستثمار</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {showBalance ? formatCurrency(portfolioOverview.totalReturn) : '••••••'}
                  </div>
                  <div className="text-sm text-gray-600">إجمالي العوائد</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {portfolioOverview.totalReturnPercentage}%
                  </div>
                  <div className="text-sm text-gray-600">العائد الإجمالي</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          {/* Performance Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  تطور العوائد الشهرية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={monthlyPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip formatter={(value) => [`${value}%`, 'العائد']} />
                    <Bar yAxisId="right" dataKey="return" fill="#10b981" />
                    <Line yAxisId="left" type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-600" />
                  نشاط التداول اليومي
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-8">
                    <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">سيتم عرض بيانات النشاط هنا</p>
                    <p className="text-sm text-gray-500 mt-2">البيانات متوفرة في الوقت الفعلي</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-600" />
                مؤشرات الأداء
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-1">1.45</div>
                  <div className="text-sm text-gray-600">نسبة شارب</div>
                  <div className="text-xs text-green-600 mt-1">ممتاز</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">-6.2%</div>
                  <div className="text-sm text-gray-600">أقصى انخفاض</div>
                  <div className="text-xs text-blue-600 mt-1">جيد</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 mb-1">68.5%</div>
                  <div className="text-sm text-gray-600">معدل الفوز</div>
                  <div className="text-xs text-purple-600 mt-1">عالي</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600 mb-1">15.8%</div>
                  <div className="text-sm text-gray-600">التقلبات</div>
                  <div className="text-xs text-orange-600 mt-1">متوسط</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Withdrawals Tab */}
        <TabsContent value="withdrawals" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Withdrawal Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  طلب سحب جديد
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">مبلغ السحب</label>
                  <Input
                    type="number"
                    placeholder="أدخل المبلغ"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    الرصيد المتاح: {showBalance ? formatCurrency(portfolioOverview.totalValue) : '••••••'}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">طريقة السحب</label>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        id="bank" 
                        name="method" 
                        value="bank"
                        checked={withdrawalMethod === 'bank'}
                        onChange={(e) => setWithdrawalMethod(e.target.value)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <label htmlFor="bank" className="flex items-center gap-2">
                        <Building className="w-4 h-4" />
                        تحويل بنكي
                      </label>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        id="crypto" 
                        name="method" 
                        value="crypto"
                        checked={withdrawalMethod === 'crypto'}
                        onChange={(e) => setWithdrawalMethod(e.target.value)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <label htmlFor="crypto" className="flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        عملة رقمية
                      </label>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleWithdrawal}
                  disabled={!withdrawAmount || isLoading}
                  className="w-full"
                >
                  {isLoading ? 'جاري المعالجة...' : 'تأكيد السحب'}
                </Button>
              </CardContent>
            </Card>

            {/* Upcoming Withdrawals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-green-600" />
                  السحوبات المجدولة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingWithdrawals.map((withdrawal, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
                      <div>
                        <div className="font-medium">{withdrawal.type}</div>
                        <div className="text-sm text-gray-600">{withdrawal.date}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">
                          {showBalance ? formatCurrency(withdrawal.amount) : '••••••'}
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          مجدول
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Withdrawal History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5 text-purple-600" />
                تاريخ السحوبات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {withdrawalHistory.map((withdrawal) => (
                  <div key={withdrawal.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        withdrawal.status === 'completed' ? 'bg-green-100' :
                        withdrawal.status === 'pending' ? 'bg-yellow-100' : 'bg-red-100'
                      }`}>
                        {withdrawal.status === 'completed' ? 
                          <CheckCircle className="w-5 h-5 text-green-600" /> :
                          <Clock className="w-5 h-5 text-yellow-600" />
                        }
                      </div>
                      <div>
                        <div className="font-medium">{withdrawal.type}</div>
                        <div className="text-sm text-gray-600">{withdrawal.agent}</div>
                        <div className="text-sm text-gray-500">{withdrawal.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        {showBalance ? formatCurrency(withdrawal.amount) : '••••••'}
                      </div>
                      <Badge 
                        variant="outline" 
                        className={
                          withdrawal.status === 'completed' ? 'text-green-600 border-green-600' :
                          withdrawal.status === 'pending' ? 'text-yellow-600 border-yellow-600' :
                          'text-red-600 border-red-600'
                        }
                      >
                        {withdrawal.status === 'completed' ? 'مكتمل' :
                         withdrawal.status === 'pending' ? 'قيد الانتظار' : 'مرفوض'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BellRing className="w-5 h-5 text-blue-600" />
                الإشعارات والتنبيهات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex items-center gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      {getAlertIcon(alert.type)}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{alert.message}</div>
                      <div className="text-sm text-gray-600">منذ {alert.time}</div>
                    </div>
                    <Badge className={getPriorityBadgeColor(alert.priority)}>
                      {alert.priority === 'high' ? 'عالي' :
                       alert.priority === 'medium' ? 'متوسط' : 'منخفض'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-gray-600" />
                إعدادات الإشعارات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">إشعارات الأرباح</div>
                    <div className="text-sm text-gray-600">إشعار عند تحقيق أرباح جديدة</div>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">تنبيهات المخاطر</div>
                    <div className="text-sm text-gray-600">إشعار عند ارتفاع مستوى المخاطر</div>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">تقارير أسبوعية</div>
                    <div className="text-sm text-gray-600">ملخص أسبوعي لأداء المحفظة</div>
                  </div>
                  <input type="checkbox" className="w-4 h-4 text-blue-600 rounded" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">تحديثات المنصة</div>
                    <div className="text-sm text-gray-600">إشعارات الميزات الجديدة والتحديثات</div>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default InvestorDashboard;