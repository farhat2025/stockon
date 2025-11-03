import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { 
  Rocket, 
  TrendingUp, 
  TrendingDown,
  Users,
  DollarSign,
  Globe,
  Smartphone,
  Share2,
  Star,
  Heart,
  Eye,
  Download,
  ExternalLink,
  Calendar,
  Target,
  Award,
  Zap,
  Shield,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  AlertTriangle,
  Bell,
  Settings,
  Play,
  Pause,
  RotateCcw,
  FileText,
  Camera,
  MessageSquare,
  ThumbsUp,
  MessageCircle,
  Send,
  Gift,
  CreditCard,
  Building,
  Smartphone as MobileIcon,
  Mail
} from 'lucide-react';

// Mock launch and growth data
const launchStatus = {
  launchDate: '2024-12-30',
  daysToLaunch: 28,
  launchReadiness: 78,
  betaUsers: 150,
  productionReady: true,
  testingComplete: 85,
  documentationComplete: 92,
  securityAudit: 96,
  performanceScore: 94,
};

const growthMetrics = {
  totalUsers: 1247,
  activeUsers: 892,
  monthlyGrowth: 23.5,
  dailyActiveUsers: 445,
  retentionRate: 87.2,
  averageSessionTime: '12m 34s',
  bounceRate: 23.1,
  conversionRate: 4.8,
  userSatisfaction: 4.6,
  appStoreRating: 4.7,
  revenue: 15600,
  monthlyRecurringRevenue: 12800,
  customerAcquisitionCost: 25.5,
  lifetimeValue: 285,
};

const marketingChannels = [
  {
    channel: 'وسائل التواصل الاجتماعي',
    users: 445,
    cost: 850,
    conversion: 5.2,
    roi: 340,
    color: '#3b82f6',
  },
  {
    channel: 'إعلانات جوجل',
    users: 312,
    cost: 1200,
    conversion: 3.8,
    roi: 180,
    color: '#10b981',
  },
  {
    channel: 'التسويق بالمحتوى',
    users: 278,
    cost: 420,
    conversion: 6.1,
    roi: 520,
    color: '#8b5cf6',
  },
  {
    channel: 'الشراكات',
    users: 189,
    cost: 300,
    conversion: 4.9,
    roi: 420,
    color: '#f59e0b',
  },
  {
    channel: 'المراجع',
    users: 123,
    cost: 50,
    conversion: 8.3,
    roi: 890,
    color: '#ef4444',
  },
];

const userFeedback = [
  {
    id: 1,
    user: 'أحمد السعد',
    rating: 5,
    comment: 'تطبيق رائع وسهل الاستخدام. وفر علي الكثير من الوقت في التداول.',
    sentiment: 'positive',
    date: 'منذ يومين',
    helpful: 23,
  },
  {
    id: 2,
    user: 'فاطمة المحمد',
    rating: 4,
    comment: 'واجهة جميلة لكن أحتاج لمزيد من المؤشرات الفنية.',
    sentiment: 'neutral',
    date: 'منذ 3 أيام',
    helpful: 18,
  },
  {
    id: 3,
    user: 'محمد العلي',
    rating: 5,
    comment: 'الذكاء الاصطناعي يعمل بدقة مذهلة. أنصح به بشدة!',
    sentiment: 'positive',
    date: 'منذ 5 أيام',
    helpful: 31,
  },
];

const upcomingFeatures = [
  {
    feature: 'تطبيق الهاتف المحمول',
    status: 'in_development',
    progress: 75,
    priority: 'high',
    launchDate: '2025-01-15',
    description: 'تطبيق iOS و Android مع جميع الميزات',
  },
  {
    feature: 'تحليل المشاعر المتقدم',
    status: 'planning',
    progress: 25,
    priority: 'medium',
    launchDate: '2025-02-01',
    description: 'تحليل أعمق للمشاعر من الأخبار والتواصل الاجتماعي',
  },
  {
    feature: 'التداول الاجتماعي',
    status: 'research',
    progress: 10,
    priority: 'high',
    launchDate: '2025-03-01',
    description: 'إمكانية نسخ صفقات المتداولين المحترفين',
  },
  {
    feature: 'API للمطورين',
    status: 'planning',
    progress: 15,
    priority: 'low',
    launchDate: '2025-04-01',
    description: 'واجهة برمجية مفتوحة للتكامل مع تطبيقات أخرى',
  },
];

const growthProjections = [
  { month: 'ديسمبر', users: 1247, revenue: 15600 },
  { month: 'يناير', users: 1850, revenue: 23400 },
  { month: 'فبراير', users: 2500, revenue: 32100 },
  { month: 'مارس', users: 3400, revenue: 45800 },
  { month: 'أبريل', users: 4200, revenue: 59200 },
  { month: 'مايو', users: 5100, revenue: 73800 },
];

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

const FounderJourneyStep5: React.FC = () => {
  const [activeTab, setActiveTab] = useState('launch');
  const [isLoading, setIsLoading] = useState(false);
  const [launchCountdown, setLaunchCountdown] = useState(28);

  useEffect(() => {
    // Mock countdown timer
    const timer = setInterval(() => {
      setLaunchCountdown(prev => Math.max(0, prev - 1));
    }, 1000 * 60 * 60 * 24); // Decrease by 1 day every 24 hours
    
    return () => clearInterval(timer);
  }, []);

  const handleLaunch = async () => {
    setIsLoading(true);
    try {
      // Mock launch process
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // TODO: Implement actual launch process
      // - Deploy to production
      // - Update DNS settings
      // - Send launch notifications
      // - Update status in database
      
      alert('🎉 تم إطلاق المشروع بنجاح! مرحباً بك في عالم ريادة الأعمال.');
    } catch (error) {
      console.error('Error during launch:', error);
      alert('حدث خطأ أثناء الإطلاق. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  const getFeatureStatusColor = (status: string) => {
    switch (status) {
      case 'in_development': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'planning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'research': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getFeatureStatusIcon = (status: string) => {
    switch (status) {
      case 'in_development': return <Settings className="w-5 h-5 text-blue-600" />;
      case 'planning': return <Calendar className="w-5 h-5 text-yellow-600" />;
      case 'research': return <Eye className="w-5 h-5 text-purple-600" />;
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-600" />;
      default: return <Clock className="w-5 h-5 text-gray-600" />;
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

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <ThumbsUp className="w-4 h-4 text-green-600" />;
      case 'negative': return <ThumbsUp className="w-4 h-4 text-red-600 rotate-180" />;
      case 'neutral': return <MessageCircle className="w-4 h-4 text-gray-600" />;
      default: return <MessageCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl text-white">
              <Rocket className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">الإطلاق والازدهار</h1>
              <p className="text-gray-600">إطلاق المشروع وبدء رحلة النمو</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Share2 className="w-4 h-4 ml-2" />
              مشاركة الإنجاز
            </Button>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600">
              <Gift className="w-4 h-4 ml-2" />
              حملة الإطلاق
            </Button>
          </div>
        </div>
        
        {/* Launch Countdown & Status */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">العد التنازلي للإطلاق</p>
                  <p className="text-2xl font-bold text-orange-600">{launchCountdown}</p>
                  <p className="text-sm text-gray-600">يوم متبقي</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">جاهزية الإطلاق</p>
                  <p className="text-2xl font-bold text-blue-600">{launchStatus.launchReadiness}%</p>
                  <Progress value={launchStatus.launchReadiness} className="mt-2" />
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">مستخدمو النسخة التجريبية</p>
                  <p className="text-2xl font-bold text-green-600">{launchStatus.betaUsers}</p>
                  <p className="text-sm text-gray-600">مستخدم نشط</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">نقاط الأمان</p>
                  <p className="text-2xl font-bold text-purple-600">{launchStatus.securityAudit}</p>
                  <p className="text-sm text-gray-600">درجة الأمان</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Launch Status Banner */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <Rocket className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">جاهز للإطلاق!</h3>
                  <p className="text-gray-600">جميع الأنظمة تعمل بشكل مثالي. المشروع جاهز للوصول للجمهور</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-green-600">{launchStatus.launchReadiness}%</div>
                <div className="text-sm text-gray-600">جاهز للإطلاق</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="launch" className="flex items-center gap-2">
            <Rocket className="w-4 h-4" />
            الإطلاق
          </TabsTrigger>
          <TabsTrigger value="growth" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            النمو
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            التحليلات
          </TabsTrigger>
          <TabsTrigger value="feedback" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            آراء المستخدمين
          </TabsTrigger>
          <TabsTrigger value="roadmap" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            خارطة الطريق
          </TabsTrigger>
        </TabsList>

        {/* Launch Tab */}
        <TabsContent value="launch" className="space-y-6">
          {/* Pre-Launch Checklist */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                قائمة التحقق قبل الإطلاق
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">الاختبار الشامل</span>
                    <div className="flex items-center gap-2">
                      <Progress value={launchStatus.testingComplete} className="w-20" />
                      <span className="text-sm">{launchStatus.testingComplete}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">التوثيق</span>
                    <div className="flex items-center gap-2">
                      <Progress value={launchStatus.documentationComplete} className="w-20" />
                      <span className="text-sm">{launchStatus.documentationComplete}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">التدقيق الأمني</span>
                    <div className="flex items-center gap-2">
                      <Progress value={launchStatus.securityAudit} className="w-20" />
                      <span className="text-sm">{launchStatus.securityAudit}%</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">الأداء</span>
                    <div className="flex items-center gap-2">
                      <Progress value={launchStatus.performanceScore} className="w-20" />
                      <span className="text-sm">{launchStatus.performanceScore}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">النسخ الاحتياطية</span>
                    <Badge className="bg-green-100 text-green-800">مكتمل</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">مراقبة الأداء</span>
                    <Badge className="bg-green-100 text-green-800">مفعل</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Launch Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-600" />
                  عملية الإطلاق
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center py-8">
                  <Rocket className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">جاهز للإطلاق!</h3>
                  <p className="text-gray-600 mb-6">
                    تم إكمال جميع التحضيرات. المشروع جاهز للوصول للجمهور
                  </p>
                  <Button 
                    onClick={handleLaunch}
                    disabled={isLoading}
                    size="lg" 
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    {isLoading ? (
                      <>
                        <RotateCcw className="w-5 h-5 ml-2 animate-spin" />
                        جاري الإطلاق...
                      </>
                    ) : (
                      <>
                        <Rocket className="w-5 h-5 ml-2" />
                        إطلاق المشروع
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-blue-600" />
                  حملة الإطلاق
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <Globe className="w-4 h-4 ml-2" />
                    نشر على وسائل التواصل الاجتماعي
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <MessageSquare className="w-4 h-4 ml-2" />
                    إرسال إشعار للمستثمرين
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Mail className="w-4 h-4 ml-2" />
                    حملة البريد الإلكتروني
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Camera className="w-4 h-4 ml-2" />
                    المحتوى التسويقي
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Growth Tab */}
        <TabsContent value="growth" className="space-y-6">
          {/* Growth Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي المستخدمين</p>
                    <p className="text-2xl font-bold text-blue-600">{growthMetrics.totalUsers}</p>
                    <div className="flex items-center gap-1 text-sm text-green-600">
                      <ArrowUpRight className="w-3 h-3" />
                      +{growthMetrics.monthlyGrowth}%
                    </div>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">المستخدمون النشطون</p>
                    <p className="text-2xl font-bold text-green-600">{growthMetrics.activeUsers}</p>
                    <div className="text-sm text-gray-600">{growthMetrics.dailyActiveUsers} يومياً</div>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <Activity className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">معدل الاحتفاظ</p>
                    <p className="text-2xl font-bold text-purple-600">{growthMetrics.retentionRate}%</p>
                    <div className="text-sm text-gray-600">الاحتفاظ الشهري</div>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <Heart className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">الإيرادات الشهرية</p>
                    <p className="text-2xl font-bold text-orange-600">${growthMetrics.monthlyRecurringRevenue}</p>
                    <div className="text-sm text-gray-600">معدل شهري متكرر</div>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-full">
                    <DollarSign className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Growth Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  توقعات النمو
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={growthProjections}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={3} name="المستخدمون" />
                    <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} name="الإيرادات" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-purple-600" />
                  قنوات التسويق
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={marketingChannels}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="users"
                      label={({ channel, users }) => `${channel}: ${users}`}
                    >
                      {marketingChannels.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Marketing Channels Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                أداء قنوات التسويق
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {marketingChannels.map((channel, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: channel.color }}
                      />
                      <div>
                        <div className="font-medium">{channel.channel}</div>
                        <div className="text-sm text-gray-600">
                          {channel.users} مستخدم • ${channel.cost} تكلفة
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600">{channel.conversion}% تحويل</div>
                      <div className="text-sm text-gray-600">ROI: {channel.roi}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">{growthMetrics.conversionRate}%</div>
                  <div className="text-sm text-gray-600">معدل التحويل</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">{growthMetrics.userSatisfaction}/5</div>
                  <div className="text-sm text-gray-600">رضا المستخدمين</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">{growthMetrics.bounceRate}%</div>
                  <div className="text-sm text-gray-600">معدل الارتداد</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600 mb-2">${growthMetrics.lifetimeValue}</div>
                  <div className="text-sm text-gray-600">قيمة العميل</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>استخدام التطبيق</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>متوسط مدة الجلسة</span>
                    <span className="font-semibold">{growthMetrics.averageSessionTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>المستخدمون النشطون يومياً</span>
                    <span className="font-semibold">{growthMetrics.dailyActiveUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>معدل الاحتفاظ بعد 7 أيام</span>
                    <span className="font-semibold">{growthMetrics.retentionRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>تقييم متجر التطبيقات</span>
                    <span className="font-semibold">{growthMetrics.appStoreRating}/5</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>تحليل الإيرادات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>الإيرادات الشهرية</span>
                    <span className="font-semibold text-green-600">${growthMetrics.revenue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>الإيرادات المتكررة</span>
                    <span className="font-semibold text-blue-600">${growthMetrics.monthlyRecurringRevenue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>تكلفة اكتساب العميل</span>
                    <span className="font-semibold text-orange-600">${growthMetrics.customerAcquisitionCost}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>هامش الربح</span>
                    <span className="font-semibold text-purple-600">78%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* User Feedback Tab */}
        <TabsContent value="feedback" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                آراء المستخدمين
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userFeedback.map((feedback) => (
                  <div key={feedback.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                          {feedback.user.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium">{feedback.user}</div>
                          <div className="text-sm text-gray-600">{feedback.date}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: feedback.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-900 mb-3">{feedback.comment}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getSentimentIcon(feedback.sentiment)}
                        <span className="text-sm text-gray-600">
                          {feedback.sentiment === 'positive' ? 'إيجابي' :
                           feedback.sentiment === 'negative' ? 'سلبي' : 'محايد'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm">
                          <ThumbsUp className="w-4 h-4 ml-2" />
                          {feedback.helpful}
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageCircle className="w-4 h-4 ml-2" />
                          رد
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Feedback Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">4.6/5</div>
                  <div className="text-sm text-gray-600">التقييم العام</div>
                  <div className="flex justify-center gap-1 mt-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">89%</div>
                  <div className="text-sm text-gray-600">آراء إيجابية</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">156</div>
                  <div className="text-sm text-gray-600">مراجعة هذا الشهر</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Roadmap Tab */}
        <TabsContent value="roadmap" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                خارطة طريق التطوير
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {upcomingFeatures.map((feature, index) => (
                  <div key={index} className="relative">
                    {/* Timeline Line */}
                    {index < upcomingFeatures.length - 1 && (
                      <div className="absolute right-6 top-12 w-0.5 h-20 bg-gray-200"></div>
                    )}
                    
                    <div className={`flex items-start gap-4 p-6 border rounded-lg ${getFeatureStatusColor(feature.status)}`}>
                      <div className="p-3 bg-white rounded-full border">
                        {getFeatureStatusIcon(feature.status)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-lg font-semibold">{feature.feature}</h3>
                          <div className="flex items-center gap-2">
                            <Badge className={getPriorityBadgeColor(feature.priority)}>
                              {feature.priority === 'high' ? 'عالي' :
                               feature.priority === 'medium' ? 'متوسط' : 'منخفض'}
                            </Badge>
                            <Badge variant="outline">
                              {feature.status === 'in_development' ? 'قيد التطوير' :
                               feature.status === 'planning' ? 'تخطيط' : 'بحث'}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 mb-4">{feature.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <div className="text-sm text-gray-600">التقدم</div>
                            <div className="text-lg font-bold">{feature.progress}%</div>
                            <Progress value={feature.progress} className="mt-1" />
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">تاريخ الإطلاق المتوقع</div>
                            <div className="text-lg font-bold">{feature.launchDate}</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">الأولوية</div>
                            <div className="text-lg font-bold">
                              {feature.priority === 'high' ? 'عالية' :
                               feature.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Development Priorities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-600" />
                أولويات التطوير
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg bg-red-50 border-red-200">
                  <div className="text-2xl font-bold text-red-600 mb-2">عالية</div>
                  <h3 className="font-semibold mb-2">الأولوية العالية</h3>
                  <p className="text-sm text-gray-600">الميزات الأساسية والضرورية</p>
                </div>
                <div className="text-center p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                  <div className="text-2xl font-bold text-yellow-600 mb-2">متوسطة</div>
                  <h3 className="font-semibold mb-2">الأولوية المتوسطة</h3>
                  <p className="text-sm text-gray-600">ميزات تحسين التجربة</p>
                </div>
                <div className="text-center p-4 border rounded-lg bg-green-50 border-green-200">
                  <div className="text-2xl font-bold text-green-600 mb-2">منخفضة</div>
                  <h3 className="font-semibold mb-2">الأولوية المنخفضة</h3>
                  <p className="text-sm text-gray-600">ميزات إضافية ومستقبلية</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Success Message */}
      <div className="mt-8 text-center bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-8">
        <div className="p-4 bg-green-100 rounded-full w-fit mx-auto mb-4">
          <Award className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-green-900 mb-2">🎉 تهانينا على الإطلاق الناجح!</h2>
        <p className="text-green-700 mb-6">
          لقد أكملت رحلة المؤسس بنجاح. مشروعك الآن بين أيدي المستخدمين ويسير بخطى واثقة نحو النمو والازدهار.
        </p>
        <div className="flex justify-center gap-4">
          <Button variant="outline" className="text-green-600 border-green-600">
            <ArrowRight className="w-4 h-4 ml-2" />
            العودة للرئيسية
          </Button>
          <Button className="bg-gradient-to-r from-green-600 to-emerald-600">
            <TrendingUp className="w-4 h-4 ml-2" />
            متابعة النمو
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FounderJourneyStep5;