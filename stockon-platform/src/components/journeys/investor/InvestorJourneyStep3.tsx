import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { 
  Shield, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Users, 
  DollarSign,
  Eye,
  Download,
  Share2,
  Clock,
  CheckCircle,
  AlertTriangle,
  Info,
  Star,
  Target,
  Activity,
  Zap,
  Globe,
  Smartphone,
  CreditCard,
  FileText,
  Calculator,
  Award,
  BookOpen,
  Lightbulb,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

// Mock due diligence data
const performanceData = [
  { month: 'يناير', return: 2.3, benchmark: 1.8, volatility: 12.5 },
  { month: 'فبراير', return: 3.1, benchmark: 2.2, volatility: 14.2 },
  { month: 'مارس', return: -1.2, benchmark: -0.8, volatility: 18.7 },
  { month: 'أبريل', return: 4.7, benchmark: 3.2, volatility: 15.1 },
  { month: 'مايو', return: 2.8, benchmark: 2.1, volatility: 13.8 },
  { month: 'يونيو', return: 3.9, benchmark: 2.9, volatility: 16.3 },
];

const riskMetrics = [
  { metric: 'Sharpe Ratio', value: 1.45, benchmark: 1.12, status: 'excellent' },
  { metric: 'Max Drawdown', value: -8.2, benchmark: -12.5, status: 'good' },
  { metric: 'Win Rate', value: 68.5, benchmark: 55.2, status: 'excellent' },
  { metric: 'VaR (95%)', value: -2.1, benchmark: -3.8, status: 'good' },
  { metric: 'Beta', value: 0.85, benchmark: 1.0, status: 'good' },
  { metric: 'Alpha', value: 3.2, benchmark: 0.0, status: 'excellent' },
];

const assetAllocation = [
  { name: 'الأسهم', value: 45, amount: 45000, color: '#8b5cf6' },
  { name: 'السندات', value: 25, amount: 25000, color: '#06b6d4' },
  { name: 'العملات الرقمية', value: 15, amount: 15000, color: '#10b981' },
  { name: 'السلع', value: 10, amount: 10000, color: '#f59e0b' },
  { name: 'النقد', value: 5, amount: 5000, color: '#6b7280' },
];

const sectorExposure = [
  { sector: 'التكنولوجيا', exposure: 32, change: '+2.1', risk: 'medium' },
  { sector: 'الخدمات المالية', exposure: 24, change: '-1.2', risk: 'low' },
  { sector: 'الرعاية الصحية', exposure: 18, change: '+0.8', risk: 'low' },
  { sector: 'الطاقة', exposure: 15, change: '-0.5', risk: 'high' },
  { sector: 'الاستهلاك', exposure: 11, change: '+1.3', risk: 'medium' },
];

const backtestResults = [
  { period: '2023', return: 18.5, maxDrawdown: -6.2, winRate: 72.1, sharpe: 1.38 },
  { period: '2022', return: 12.8, maxDrawdown: -8.9, winRate: 68.5, sharpe: 1.25 },
  { period: '2021', return: 25.3, maxDrawdown: -4.1, winRate: 75.8, sharpe: 1.52 },
  { period: '2020', return: 8.7, maxDrawdown: -12.5, winRate: 61.2, sharpe: 0.98 },
];

const riskWarnings = [
  { type: 'medium', message: 'التعرض لقطاع التكنولوجيا أعلى من المتوسط', action: 'إعادة توزيع' },
  { type: 'low', message: 'تقلبات السوق قد تؤثر على الأداء', action: 'مراقبة' },
  { type: 'info', message: 'يُنصح بمراجعة المحفظة كل 30 يوم', action: 'جدولة' },
];

const complianceChecks = [
  { check: 'التراخيص التنظيمية', status: 'verified', date: '2024-11-01' },
  { check: 'الشفافية في العمولات', status: 'verified', date: '2024-11-01' },
  { check: 'إدارة المخاطر', status: 'verified', date: '2024-11-01' },
  { check: 'تأمين الودائع', status: 'verified', date: '2024-11-01' },
  { check: 'تقارير الأداء', status: 'verified', date: '2024-11-01' },
];

// Supabase integration functions (to be implemented)
// const getDueDiligenceData = async (agentId) => {
//   const { data, error } = await supabase
//     .from('agent_due_diligence')
//     .select('*')
//     .eq('agent_id', agentId)
//     .single();
// };

// const recordDueDiligenceView = async (agentId, investorId, section) => {
//   await supabase
//     .from('due_diligence_views')
//     .insert({
//       investor_id: investorId,
//       agent_id: agentId,
//       section_viewed: section,
//       viewed_at: new Date().toISOString()
//     });
// };

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'verified': return <CheckCircle className="w-4 h-4 text-green-600" />;
    case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    case 'error': return <AlertTriangle className="w-4 h-4 text-red-600" />;
    default: return <Info className="w-4 h-4 text-blue-600" />;
  }
};

const getRiskBadgeColor = (risk: string) => {
  switch (risk) {
    case 'low': return 'bg-green-100 text-green-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'high': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const InvestorJourneyStep3: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('6m');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAgent] = useState({
    id: 1,
    name: 'STOCKON Trading Bot',
    category: 'Trading',
    verified: true,
    trustScore: 96
  });

  const handleExportReport = async () => {
    setIsLoading(true);
    try {
      // Mock export functionality
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const reportData = {
        agent: selectedAgent,
        performanceData,
        riskMetrics,
        assetAllocation,
        sectorExposure,
        backtestResults,
        complianceChecks,
        exportDate: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `due-diligence-${selectedAgent.name}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      // TODO: Implement Supabase integration for real data export
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('حدث خطأ أثناء تصدير التقرير');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl text-white">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">فحص العناية الواجبة</h1>
            <p className="text-gray-600">تحليل شامل ومعمق لوكيل {selectedAgent.name}</p>
          </div>
        </div>
        
        {/* Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تقدم رحلة المستثمر</h3>
            <Badge variant="outline" className="text-cyan-600 border-cyan-600">
              المرحلة 3 من 6 - 50%
            </Badge>
          </div>
          <Progress value={50} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-cyan-600">96</div>
              <div className="text-sm text-gray-600">نقاط الثقة</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">+23.4%</div>
              <div className="text-sm text-gray-600">العوائد السنوية</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">1.45</div>
              <div className="text-sm text-gray-600">نسبة شارب</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">-8.2%</div>
              <div className="text-sm text-gray-600">أقصى انخفاض</div>
            </div>
          </div>
        </div>
      </div>

      {/* Agent Overview */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyan-100 rounded-full">
                <Zap className="w-6 h-6 text-cyan-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{selectedAgent.name}</h2>
                <p className="text-gray-600">فئة: {selectedAgent.category}</p>
              </div>
              <Badge className="bg-green-100 text-green-800">موثق</Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleExportReport} disabled={isLoading}>
                <Download className="w-4 h-4 ml-2" />
                تصدير التقرير
              </Button>
              <Button variant="outline">
                <Share2 className="w-4 h-4 ml-2" />
                مشاركة
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            الأداء
          </TabsTrigger>
          <TabsTrigger value="risk" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            المخاطر
          </TabsTrigger>
          <TabsTrigger value="holdings" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            المراكز
          </TabsTrigger>
          <TabsTrigger value="backtest" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            الاختبار العكسي
          </TabsTrigger>
          <TabsTrigger value="compliance" className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            الامتثال
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Performance Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  ملخص الأداء (آخر 6 أشهر)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}%`, 'العائد']} />
                    <Area type="monotone" dataKey="return" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-600" />
                  توزيع الأصول
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={assetAllocation}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {assetAllocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {riskMetrics.slice(0, 4).map((metric, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className={`text-2xl font-bold mb-1 ${
                      metric.status === 'excellent' ? 'text-green-600' :
                      metric.status === 'good' ? 'text-blue-600' :
                      'text-yellow-600'
                    }`}>
                      {metric.value}
                      {metric.metric.includes('Ratio') || metric.metric.includes('Rate') ? '' : '%'}
                    </div>
                    <div className="text-sm text-gray-600">{metric.metric}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      المعيار: {metric.benchmark}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Risk Warnings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                تنبيهات المخاطر
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {riskWarnings.map((warning, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                    {getStatusIcon(warning.type)}
                    <div className="flex-1">
                      <div className="font-medium">{warning.message}</div>
                      <div className="text-sm text-gray-600">إجراء مقترح: {warning.action}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>العوائد مقابل المعيار</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}%`, 'العائد']} />
                    <Line type="monotone" dataKey="return" stroke="#10b981" strokeWidth={3} name="الوكيل" />
                    <Line type="monotone" dataKey="benchmark" stroke="#6b7280" strokeWidth={2} name="المعيار" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>مستوى التقلبات</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}%`, 'التقلبات']} />
                    <Area type="monotone" dataKey="volatility" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-600" />
                ملخص المقاييس المالية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {riskMetrics.map((metric, index) => (
                  <div key={index} className="text-center p-4 border rounded-lg">
                    <div className={`text-3xl font-bold mb-2 ${
                      metric.status === 'excellent' ? 'text-green-600' :
                      metric.status === 'good' ? 'text-blue-600' :
                      'text-yellow-600'
                    }`}>
                      {metric.value}
                    </div>
                    <div className="text-sm font-medium text-gray-900">{metric.metric}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      المعيار: {metric.benchmark}
                    </div>
                    <Badge variant="outline" className="mt-2">
                      {metric.status === 'excellent' ? 'ممتاز' :
                       metric.status === 'good' ? 'جيد' : 'متوسط'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Risk Tab */}
        <TabsContent value="risk" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-600" />
                  تحليل المخاطر
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {riskMetrics.map((metric, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{metric.metric}</div>
                        <div className="text-sm text-gray-600">القيمة الحالية</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold">{metric.value}</div>
                        <div className="text-sm text-gray-500">المعيار: {metric.benchmark}</div>
                      </div>
                      <div className="ml-4">
                        <Badge className={
                          metric.status === 'excellent' ? 'bg-green-100 text-green-800' :
                          metric.status === 'good' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }>
                          {metric.status === 'excellent' ? 'ممتاز' :
                           metric.status === 'good' ? 'جيد' : 'متوسط'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-600" />
                  قياس المخاطر المتقدمة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center p-6 bg-red-50 border border-red-200 rounded-lg">
                    <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-red-900 mb-2">تحذير المخاطر</h3>
                    <p className="text-sm text-red-700">
                      هذا الوكيل يتداول بأدوات عالية المخاطر وقد تواجه خسائر كبيرة
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>مستوى المخاطر</span>
                      <Badge className="bg-yellow-100 text-yellow-800">متوسط</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>التعرض للقطاع الواحد</span>
                      <span>32% (تقنية)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>السيولة</span>
                      <span className="text-green-600">عالية</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>التقلبات المتوقعة</span>
                      <span>15-20% سنوياً</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Risk Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-600" />
                استراتيجيات إدارة المخاطر
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <Shield className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">وقف الخسائر</h3>
                  <p className="text-sm text-gray-600">وقف تلقائي عند -5%</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Target className="w-8 h-8 text-green-600 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">تحديد الأهداف</h3>
                  <p className="text-sm text-gray-600">أهداف ربح 15-25%</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Activity className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">إعادة التوازن</h3>
                  <p className="text-sm text-gray-600">مراجعة شهرية</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Holdings Tab */}
        <TabsContent value="holdings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>التوزيع القطاعي</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sectorExposure.map((sector, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="font-medium">{sector.sector}</div>
                        <Badge className={getRiskBadgeColor(sector.risk)}>
                          {sector.risk === 'low' ? 'منخفض' :
                           sector.risk === 'medium' ? 'متوسط' : 'عالي'}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{sector.exposure}%</div>
                        <div className="text-sm text-gray-600 flex items-center gap-1">
                          {sector.change.startsWith('+') ? (
                            <ArrowUpRight className="w-3 h-3 text-green-600" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-red-600" />
                          )}
                          {sector.change}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>الأصول الفردية الرئيسية</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assetAllocation.map((asset, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: asset.color }}
                        />
                        <div>
                          <div className="font-medium">{asset.name}</div>
                          <div className="text-sm text-gray-600">{asset.value}% من المحفظة</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">${asset.amount.toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Holdings Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                تفاصيل المراكز
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right p-2">الأصل</th>
                      <th className="text-right p-2">النسبة</th>
                      <th className="text-right p2">القيمة</th>
                      <th className="text-right p-2">العائد</th>
                      <th className="text-right p-2">المخاطر</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assetAllocation.map((asset, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2 font-medium">{asset.name}</td>
                        <td className="p-2">{asset.value}%</td>
                        <td className="p-2">${asset.amount.toLocaleString()}</td>
                        <td className="p-2 text-green-600">+{(Math.random() * 10 + 5).toFixed(1)}%</td>
                        <td className="p-2">
                          <Badge className={getRiskBadgeColor(
                            asset.name === 'الأسهم' ? 'medium' :
                            asset.name === 'السندات' ? 'low' :
                            asset.name === 'العملات الرقمية' ? 'high' : 'low'
                          )}>
                            {asset.name === 'الأسهم' ? 'متوسط' :
                             asset.name === 'السندات' ? 'منخفض' :
                             asset.name === 'العملات الرقمية' ? 'عالي' : 'منخفض'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backtest Tab */}
        <TabsContent value="backtest" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600" />
                نتائج الاختبار العكسي (4 سنوات)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                {backtestResults.map((result, index) => (
                  <div key={index} className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600 mb-1">{result.period}</div>
                    <div className="text-sm text-gray-600 mb-3">الأداء السنوي</div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">العائد:</span>
                        <span className="font-semibold text-green-600">+{result.return}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">أقصى انخفاض:</span>
                        <span className="font-semibold text-red-600">{result.maxDrawdown}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">معدل الفوز:</span>
                        <span className="font-semibold">{result.winRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">نسبة شارب:</span>
                        <span className="font-semibold">{result.sharpe}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <Lightbulb className="w-6 h-6 text-blue-600" />
                  <div>
                    <h4 className="font-semibold text-blue-900">ملاحظة مهمة</h4>
                    <p className="text-sm text-blue-700">
                      الأداء السابق لا يضمن النتائج المستقبلية. هذه البيانات للعرض التوضيحي فقط
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Backtest Chart */}
          <Card>
            <CardHeader>
              <CardTitle>مقارنة الأداء التاريخي</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={backtestResults}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}%`, 'العائد السنوي']} />
                  <Bar dataKey="return" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Tab */}
        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                حالة الامتثال التنظيمي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceChecks.map((check, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <div>
                        <div className="font-medium">{check.check}</div>
                        <div className="text-sm text-gray-600">آخر تحديث: {check.date}</div>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">مطابق</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Regulatory Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  الشهادات والتراخيص
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="font-medium">ترخيص هيئة السوق المالية</div>
                    <div className="text-sm text-gray-600">رقم الترخيص: FSA-2024-001</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="font-medium">شهادة ISO 27001 للأمن السيبراني</div>
                    <div className="text-sm text-gray-600">صادرة من: International Organization for Standardization</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="font-medium">عضوية Association of Investment Companies</div>
                    <div className="text-sm text-gray-600">رقم العضوية: AIC-2024-789</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-purple-600" />
                  التغطية الجغرافية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>الشرق الأوسط</span>
                    <Badge className="bg-green-100 text-green-800">مغطى</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>أوروبا</span>
                    <Badge className="bg-green-100 text-green-800">مغطى</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>أمريكا الشمالية</span>
                    <Badge className="bg-green-100 text-green-800">مغطى</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>آسيا</span>
                    <Badge className="bg-yellow-100 text-yellow-800">محدود</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="mt-8 flex justify-center gap-4">
        <Button variant="outline" size="lg">
          <ArrowRight className="w-4 h-4 ml-2" />
          العودة للاكتشاف
        </Button>
        <Button size="lg" className="px-8">
          <CheckCircle className="w-4 h-4 ml-2" />
          الموافقة والاستثمار
        </Button>
      </div>
    </div>
  );
};

export default InvestorJourneyStep3;