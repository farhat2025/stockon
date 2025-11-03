import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Users, 
  Settings, 
  Download, 
  Share2, 
  AlertCircle,
  CheckCircle,
  Clock,
  PieChart as PieChartIcon,
  BarChart3,
  CreditCard,
  History,
  Bell,
  Target
} from 'lucide-react';

// Mock data for ongoing profit sharing
const profitDistribution = [
  { project: 'STOCKON Agent Marketplace', monthlyProfit: 2500, percentage: 25, totalEarned: 15000 },
  { project: 'AI-Powered Analytics Suite', monthlyProfit: 1800, percentage: 20, totalEarned: 10800 },
  { project: 'Smart Contract Automation', monthlyProfit: 3200, percentage: 30, totalEarned: 19200 },
  { project: 'Blockchain Prediction Platform', monthlyProfit: 1200, percentage: 15, totalEarned: 7200 },
];

const monthlyProfitData = [
  { month: 'يناير', amount: 4200 },
  { month: 'فبراير', amount: 4800 },
  { month: 'مارس', amount: 5200 },
  { month: 'أبريل', amount: 6100 },
  { month: 'مايو', amount: 6700 },
  { month: 'يونيو', amount: 7500 },
];

const profitShares = [
  { id: 1, project: 'STOCKON Agent Marketplace', share: 25, status: 'نشط', nextPayout: '2025-12-01', amount: 2500 },
  { id: 2, project: 'AI-Powered Analytics Suite', share: 20, status: 'نشط', nextPayout: '2025-12-05', amount: 1800 },
  { id: 3, project: 'Smart Contract Automation', share: 30, status: 'نشط', nextPayout: '2025-12-10', amount: 3200 },
  { id: 4, project: 'Blockchain Prediction Platform', share: 15, status: 'نشط', nextPayout: '2025-12-15', amount: 1200 },
];

const payoutHistory = [
  { date: '2025-10-01', amount: 6700, project: 'جميع المشاريع', status: 'مدفوع' },
  { date: '2025-09-01', amount: 6100, project: 'جميع المشاريع', status: 'مدفوع' },
  { date: '2025-08-01', amount: 5200, project: 'جميع المشاريع', status: 'مدفوع' },
  { date: '2025-07-01', amount: 4800, project: 'جميع المشاريع', status: 'مدفوع' },
];

const upcomingPayouts = [
  { date: '2025-12-01', amount: 7500, projects: 4, type: 'شهري' },
  { date: '2025-12-15', amount: 1200, projects: 1, type: 'خاص' },
  { date: '2026-01-01', amount: 8700, projects: 4, type: 'شهري' },
];

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];

// Supabase integration functions (to be implemented)
// const updateProfitShares = async () => {
//   const { data, error } = await supabase
//     .from('profit_shares')
//     .update(profitShares)
//     .eq('developer_id', user.id);
// };

// const getProfitHistory = async () => {
//   const { data, error } = await supabase
//     .from('profit_distributions')
//     .select('*')
//     .eq('developer_id', user.id)
//     .order('created_at', { ascending: false });
// };

const DeveloperJourneyStep6: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    push: true,
    sms: false,
  });
  const [withdrawalMethod, setWithdrawalMethod] = useState('bank');

  // Mock user data
  const developerStats = {
    totalEarnings: 52200,
    monthlyAverage: 6700,
    activeProjects: 4,
    profitSharePercentage: 22.5,
    nextPayoutDate: '2025-12-01',
    pendingWithdrawals: 0,
  };

  const handlePayoutRequest = async () => {
    setIsLoading(true);
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert('تم إرسال طلب السحب بنجاح!');
      
      // TODO: Implement Supabase integration
      // const { error } = await supabase
      //   .from('withdrawal_requests')
      //   .insert({
      //     developer_id: user.id,
      //     amount: developerStats.totalEarnings,
      //     method: withdrawalMethod,
      //     status: 'pending'
      //   });
    } catch (error) {
      console.error('Error requesting payout:', error);
      alert('حدث خطأ أثناء إرسال طلب السحب');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportData = async () => {
    setIsLoading(true);
    try {
      // Mock export functionality
      const data = {
        profitShares,
        payoutHistory,
        monthlyProfitData,
        exportDate: new Date().toISOString(),
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `profit-report-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      // TODO: Implement Supabase integration for exporting real data
      // const { data: exportData, error } = await supabase
      //   .from('profit_distributions')
      //   .select('*')
      //   .eq('developer_id', user.id)
      //   .csv();
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('حدث خطأ أثناء تصدير البيانات');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl text-white">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">الأرباح المستمرة</h1>
            <p className="text-gray-600">مراقبة وإدارة حصتك من الأرباح</p>
          </div>
        </div>
        
        {/* Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تقدم رحلة المطور</h3>
            <Badge variant="outline" className="text-purple-600 border-purple-600">
              المرحلة 6 من 6 - 100%
            </Badge>
          </div>
          <Progress value={100} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600">52,200$</div>
              <div className="text-sm text-gray-600">إجمالي الأرباح</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">6,700$</div>
              <div className="text-sm text-gray-600">متوسط شهري</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">4</div>
              <div className="text-sm text-gray-600">مشاريع نشطة</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">22.5%</div>
              <div className="text-sm text-gray-600">نسبة الربح</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="shares" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            حصصي في الأرباح
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="w-4 h-4" />
            تاريخ المدفوعات
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            المدفوعات القادمة
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            الإعدادات
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Profit Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  الأرباح الشهرية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyProfitData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => [`${value}$`, 'الأرباح']}
                      labelStyle={{ color: '#374151' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#8b5cf6" 
                      strokeWidth={3}
                      dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Profit Distribution Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-purple-600" />
                  توزيع الأرباح حسب المشروع
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={profitDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="monthlyProfit"
                      label={({ percentage }) => `${percentage}%`}
                    >
                      {profitDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}$`, 'أرباح شهرية']} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {profitDistribution.map((entry, index) => (
                    <div key={entry.project} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span>{entry.project}</span>
                      </div>
                      <span className="font-medium">{entry.monthlyProfit}$</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-600" />
                الإجراءات السريعة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  onClick={handlePayoutRequest}
                  disabled={isLoading}
                  className="flex items-center gap-2 h-12"
                >
                  <CreditCard className="w-5 h-5" />
                  طلب سحب الأرباح
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleExportData}
                  disabled={isLoading}
                  className="flex items-center gap-2 h-12"
                >
                  <Download className="w-5 h-5" />
                  تصدير التقرير
                </Button>
                <Button 
                  variant="outline"
                  className="flex items-center gap-2 h-12"
                  onClick={() => setActiveTab('settings')}
                >
                  <Bell className="w-5 h-5" />
                  إعدادات الإشعارات
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profit Shares Tab */}
        <TabsContent value="shares" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                حصصي في الأرباح الشهرية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profitShares.map((share) => (
                  <div key={share.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-lg">{share.project}</h3>
                      <Badge variant={share.status === 'نشط' ? 'default' : 'secondary'}>
                        {share.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">نسبة الربح</div>
                        <div className="text-xl font-bold text-purple-600">{share.share}%</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">الدفعة القادمة</div>
                        <div className="text-xl font-bold text-green-600">{share.amount}$</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">تاريخ الدفع</div>
                        <div className="text-sm font-medium">{share.nextPayout}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">الكمية الإجمالية</div>
                        <div className="text-lg font-semibold text-blue-600">
                          {(share.amount * 6).toLocaleString()}$
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Total Summary */}
          <Card>
            <CardContent className="pt-6">
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="text-3xl font-bold text-purple-600">87.5%</div>
                    <div className="text-sm text-gray-600">إجمالي نسبة الأرباح</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-600">8,700$</div>
                    <div className="text-sm text-gray-600">الدفعة القادمة (ديسمبر)</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-blue-600">52,200$</div>
                    <div className="text-sm text-gray-600">إجمالي الأرباح المحققة</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5 text-blue-600" />
                تاريخ المدفوعات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {payoutHistory.map((payout, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="font-semibold">{payout.project}</div>
                        <div className="text-sm text-gray-600">{payout.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-green-600">{payout.amount}$</div>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        {payout.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-purple-600" />
                طرق السحب المتاحة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <input 
                    type="radio" 
                    id="bank" 
                    name="withdrawal" 
                    value="bank"
                    checked={withdrawalMethod === 'bank'}
                    onChange={(e) => setWithdrawalMethod(e.target.value)}
                    className="w-4 h-4 text-purple-600"
                  />
                  <label htmlFor="bank" className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium">تحويل بنكي</div>
                      <div className="text-sm text-gray-600">رسوم: 25$ - مدة: 1-3 أيام عمل</div>
                    </div>
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input 
                    type="radio" 
                    id="crypto" 
                    name="withdrawal" 
                    value="crypto"
                    checked={withdrawalMethod === 'crypto'}
                    onChange={(e) => setWithdrawalMethod(e.target.value)}
                    className="w-4 h-4 text-purple-600"
                  />
                  <label htmlFor="crypto" className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <DollarSign className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <div className="font-medium">العملات الرقمية</div>
                      <div className="text-sm text-gray-600">رسوم: 10$ - مدة: فورية</div>
                    </div>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Upcoming Payouts Tab */}
        <TabsContent value="upcoming" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-600" />
                المدفوعات القادمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingPayouts.map((payout, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-orange-50 border-orange-200">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Clock className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="font-semibold">{payout.type} - {payout.date}</div>
                        <div className="text-sm text-gray-600">{payout.projects} مشروع</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-orange-600">{payout.amount}$</div>
                      <div className="text-sm text-gray-600">قيد الانتظار</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-600" />
                تفضيلات الإشعارات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">إشعارات البريد الإلكتروني</div>
                    <div className="text-sm text-gray-600">إشعار عند وصول دفعة جديدة</div>
                  </div>
                  <input 
                    type="checkbox"
                    checked={notificationSettings.email}
                    onChange={(e) => setNotificationSettings(prev => ({
                      ...prev,
                      email: e.target.checked
                    }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">الإشعارات الفورية</div>
                    <div className="text-sm text-gray-600">تنبيهات على المتصفح</div>
                  </div>
                  <input 
                    type="checkbox"
                    checked={notificationSettings.push}
                    onChange={(e) => setNotificationSettings(prev => ({
                      ...prev,
                      push: e.target.checked
                    }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">رسائل SMS</div>
                    <div className="text-sm text-gray-600">إشعارات مهمة فقط</div>
                  </div>
                  <input 
                    type="checkbox"
                    checked={notificationSettings.sms}
                    onChange={(e) => setNotificationSettings(prev => ({
                      ...prev,
                      sms: e.target.checked
                    }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          {/* Performance Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                تحليلات الأداء
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={profitDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="project" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}$`, 'الأرباح الشهرية']} />
                  <Bar dataKey="monthlyProfit" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-gray-600" />
                إعدادات الحساب
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">معلومات الضرائب</h3>
                <p className="text-sm text-gray-600 mb-4">
                  يرجى تحديث معلوماتك الضريبية لضمان الامتثال للقوانين المحلية
                </p>
                <Button variant="outline" className="w-full md:w-auto">
                  تحديث معلومات الضرائب
                </Button>
              </div>
              
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-3">تصدير البيانات</h3>
                <p className="text-sm text-gray-600 mb-4">
                  قم بتصدير جميع بيانات الأرباح والمدفوعات لأغراض المحاسبة
                </p>
                <Button 
                  onClick={handleExportData}
                  disabled={isLoading}
                  variant="outline" 
                  className="w-full md:w-auto"
                >
                  <Download className="w-4 h-4 ml-2" />
                  تصدير جميع البيانات
                </Button>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-3">مشاركة الأرباح</h3>
                <p className="text-sm text-gray-600 mb-4">
                  شارك إحصائيات أرباحك مع المستثمرين والمطورين الآخرين
                </p>
                <Button variant="outline" className="w-full md:w-auto">
                  <Share2 className="w-4 h-4 ml-2" />
                  مشاركة الإحصائيات
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Help & Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                المساعدة والدعم
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="h-16 flex-col">
                  <Users className="w-6 h-6 mb-2" />
                  مجتمع المطورين
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <Calendar className="w-6 h-6 mb-2" />
                  حجز استشارة
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Status Indicator */}
      <div className="mt-8 text-center">
        <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2">
          ✅ تم إكمال رحلة المطور بنجاح
        </Badge>
        <p className="text-sm text-gray-600 mt-2">
          مرحباً بك في مجتمع المطورين المربحين! ستتلقى الأرباح الشهرية تلقائياً.
        </p>
      </div>
    </div>
  );
};

export default DeveloperJourneyStep6;