import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Avatar } from '@/components/ui/avatar';
import { 
  Search, 
  Filter, 
  TrendingUp, 
  Star, 
  Users, 
  DollarSign,
  BarChart3,
  Zap,
  Target,
  Globe,
  Smartphone,
  Brain,
  TrendingDown,
  Sparkles,
  ArrowRight,
  Heart,
  Eye,
  Play,
  Download,
  Share2,
  BookmarkPlus,
  AlertCircle,
  CheckCircle,
  Clock,
  Award,
  Lightbulb,
  Cpu,
  Shield,
  Activity
} from 'lucide-react';

// Mock AI recommendations data
const aiRecommendations = [
  {
    id: 1,
    name: 'STOCKON Trading Bot',
    category: 'Trading',
    rating: 4.8,
    price: '$299/month',
    performance: '+45.2%',
    risk: 'Medium',
    trustScore: 96,
    activeUsers: 1250,
    description: 'ذكاء اصطناعي متقدم للتداول الآلي في الأسهم والعملات الرقمية',
    features: ['تداول آلي 24/7', 'تحليل فني متقدم', 'إدارة المخاطر', 'تقارير يومية'],
    tags: ['AI', 'Trading', 'Automated', 'Stocks'],
    compatibility: ['High', 'High', 'Medium', 'Low'],
    expectedROI: '25-35%',
    developer: 'STOCKON Team',
    verified: true,
    trending: true,
    new: false,
  },
  {
    id: 2,
    name: 'AI Portfolio Optimizer',
    category: 'Portfolio Management',
    rating: 4.6,
    price: '$199/month',
    performance: '+32.1%',
    risk: 'Low',
    trustScore: 92,
    activeUsers: 890,
    description: 'محسن المحفظة الاستثمارية باستخدام خوارزميات التعلم الآلي',
    features: ['تحسين المحفظة', 'إعادة موازنة تلقائية', 'توزيع الأصول', 'تنبؤ الأداء'],
    tags: ['AI', 'Portfolio', 'Optimization', 'ML'],
    compatibility: ['High', 'High', 'High', 'Medium'],
    expectedROI: '15-25%',
    developer: 'AI Finance Labs',
    verified: true,
    trending: false,
    new: true,
  },
  {
    id: 3,
    name: 'Market Sentiment Analyzer',
    category: 'Analysis',
    rating: 4.7,
    price: '$149/month',
    performance: '+28.9%',
    risk: 'Low',
    trustScore: 94,
    activeUsers: 2100,
    description: 'تحليل مشاعر السوق من الأخبار ووسائل التواصل الاجتماعي',
    features: ['تحليل المشاعر', 'تحليل الأخبار', 'تنبؤ الاتجاهات', 'إشارات تداول'],
    tags: ['Sentiment', 'News', 'Social Media', 'Predictions'],
    compatibility: ['High', 'Medium', 'High', 'High'],
    expectedROI: '20-30%',
    developer: 'Sentiment AI',
    verified: true,
    trending: true,
    new: false,
  },
  {
    id: 4,
    name: 'Risk Assessment Bot',
    category: 'Risk Management',
    rating: 4.5,
    price: '$99/month',
    performance: '+18.7%',
    risk: 'Very Low',
    trustScore: 98,
    activeUsers: 450,
    description: 'تقييم وإدارة المخاطر الاستثمارية باستخدام الذكاء الاصطناعي',
    features: ['تقييم المخاطر', 'تحذيرات فورية', 'استراتيجيات حماية', 'حدود أمان'],
    tags: ['Risk', 'Safety', 'Protection', 'Alerts'],
    compatibility: ['Medium', 'High', 'Low', 'High'],
    expectedROI: '10-20%',
    developer: 'SafeInvest AI',
    verified: true,
    trending: false,
    new: false,
  },
  {
    id: 5,
    name: 'Crypto Arbitrage Scanner',
    category: 'Arbitrage',
    rating: 4.4,
    price: '$399/month',
    performance: '+52.3%',
    risk: 'High',
    trustScore: 88,
    activeUsers: 320,
    description: 'مسح فرص المراجحة في أسواق العملات الرقمية',
    features: ['مسح المراجحة', 'فرص فورية', 'تحليل الرسوم', 'تنفيذ تلقائي'],
    tags: ['Crypto', 'Arbitrage', 'Real-time', 'High-yield'],
    compatibility: ['Low', 'High', 'Medium', 'Medium'],
    expectedROI: '40-60%',
    developer: 'Crypto Arb AI',
    verified: true,
    trending: true,
    new: false,
  },
];

const categories = [
  { value: 'all', label: 'جميع الفئات', count: 150 },
  { value: 'trading', label: 'التداول', count: 45 },
  { value: 'portfolio', label: 'إدارة المحفظة', count: 32 },
  { value: 'analysis', label: 'التحليل', count: 28 },
  { value: 'risk', label: 'إدارة المخاطر', count: 22 },
  { value: 'arbitrage', label: 'المراجحة', count: 15 },
  { value: 'news', label: 'الأخبار', count: 8 },
];

const riskLevels = [
  { value: 'all', label: 'جميع المستويات' },
  { value: 'very_low', label: 'منخفض جداً' },
  { value: 'low', label: 'منخفض' },
  { value: 'medium', label: 'متوسط' },
  { value: 'high', label: 'عالي' },
];

const priceRanges = [
  { value: 'all', label: 'جميع الأسعار' },
  { value: 'free', label: 'مجاني' },
  { value: '0-100', label: '0$ - 100$' },
  { value: '100-300', label: '100$ - 300$' },
  { value: '300+', label: '300$+' },
];

// Supabase integration functions (to be implemented)
// const getAIRecommendations = async (investorProfile) => {
//   const { data, error } = await supabase
//     .rpc('get_ai_agent_recommendations', {
//       investor_risk_profile: investorProfile.riskProfile,
//       investment_range: investorProfile.investmentRange,
//       preferred_sectors: investorProfile.preferredSectors
//     });
// };

// const recordAgentView = async (agentId, investorId) => {
//   await supabase
//     .from('agent_interactions')
//     .insert({
//       investor_id: investorId,
//       agent_id: agentId,
//       interaction_type: 'viewed',
//       timestamp: new Date().toISOString()
//     });
// };

// const addToWatchlist = async (agentId, investorId) => {
//   const { error } = await supabase
//     .from('investor_watchlist')
//     .insert({
//       investor_id: investorId,
//       agent_id: agentId,
//       added_at: new Date().toISOString()
//     });
// };

const InvestorJourneyStep2: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ai-recommendations');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [performanceFilter, setPerformanceFilter] = useState([0, 100]);
  const [isLoading, setIsLoading] = useState(false);
  const [watchlist, setWatchlist] = useState<number[]>([]);
  const [likedAgents, setLikedAgents] = useState<number[]>([]);
  const [viewedAgents, setViewedAgents] = useState<number[]>([]);

  // Mock investor profile
  const investorProfile = {
    riskProfile: 'moderate',
    investmentRange: '100k-500k',
    preferredSectors: ['technology', 'finance', 'ai'],
    experience: '3-5 years'
  };

  const filteredRecommendations = aiRecommendations.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         agent.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         agent.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || 
                           agent.category.toLowerCase().includes(selectedCategory);
    
    const matchesRisk = selectedRiskLevel === 'all' || 
                       agent.risk.toLowerCase() === selectedRiskLevel.replace('_', ' ');
    
    const performance = parseFloat(agent.performance.replace('%', '').replace('+', ''));
    const matchesPerformance = performance >= performanceFilter[0] && performance <= performanceFilter[1];
    
    return matchesSearch && matchesCategory && matchesRisk && matchesPerformance;
  });

  const handleAgentAction = (agentId: number, action: 'view' | 'like' | 'watchlist') => {
    switch (action) {
      case 'view':
        setViewedAgents(prev => [...prev, agentId]);
        // TODO: recordAgentView(agentId, investorId);
        break;
      case 'like':
        setLikedAgents(prev => 
          prev.includes(agentId) 
            ? prev.filter(id => id !== agentId)
            : [...prev, agentId]
        );
        break;
      case 'watchlist':
        setWatchlist(prev => 
          prev.includes(agentId) 
            ? prev.filter(id => id !== agentId)
            : [...prev, agentId]
        );
        // TODO: addToWatchlist(agentId, investorId);
        break;
    }
  };

  const getCompatibilityColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-green-600 bg-green-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'Low': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Very Low': return 'text-green-600 bg-green-50';
      case 'Low': return 'text-blue-600 bg-blue-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'High': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl text-white">
            <Brain className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">اكتشاف الوكلاء بالذكاء الاصطناعي</h1>
            <p className="text-gray-600">وكلاء مخصصون بناءً على ملفك الاستثماري</p>
          </div>
        </div>
        
        {/* Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تقدم رحلة المستثمر</h3>
            <Badge variant="outline" className="text-indigo-600 border-indigo-600">
              المرحلة 2 من 6 - 17%
            </Badge>
          </div>
          <Progress value={17} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-indigo-600">5</div>
              <div className="text-sm text-gray-600">توصيات AI مخصصة</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">96%</div>
              <div className="text-sm text-gray-600">متوسط دقة التوصيات</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">+42%</div>
              <div className="text-sm text-gray-600">متوسط العوائد</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">1,250</div>
              <div className="text-sm text-gray-600">مستخدم نشط</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute right-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="البحث في الوكلاء..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="w-5 h-5" />
                الفئات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {categories.map(category => (
                <Button
                  key={category.value}
                  variant={selectedCategory === category.value ? "default" : "ghost"}
                  className="w-full justify-between"
                  onClick={() => setSelectedCategory(category.value)}
                >
                  <span>{category.label}</span>
                  <Badge variant="secondary" className="ml-2">{category.count}</Badge>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Risk Level */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">مستوى المخاطر</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {riskLevels.map(level => (
                <Button
                  key={level.value}
                  variant={selectedRiskLevel === level.value ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setSelectedRiskLevel(level.value)}
                >
                  {level.label}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Performance Range */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">نطاق العوائد</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>{performanceFilter[0]}%</span>
                  <span>{performanceFilter[1]}%</span>
                </div>
                <Slider
                  value={performanceFilter}
                  onValueChange={setPerformanceFilter}
                  max={100}
                  min={0}
                  step={5}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="ai-recommendations" className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                توصيات AI
              </TabsTrigger>
              <TabsTrigger value="trending" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                الشائع
              </TabsTrigger>
              <TabsTrigger value="top-rated" className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                الأعلى تقييماً
              </TabsTrigger>
              <TabsTrigger value="watchlist" className="flex items-center gap-2">
                <BookmarkPlus className="w-4 h-4" />
                قائمة المراقبة
              </TabsTrigger>
            </TabsList>

            {/* AI Recommendations Tab */}
            <TabsContent value="ai-recommendations" className="space-y-6">
              {/* AI Insights Banner */}
              <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-100 rounded-full">
                      <Brain className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-indigo-900 mb-1">
                        تحليل AI مخصص لملفك الاستثماري
                      </h3>
                      <p className="text-sm text-indigo-700">
                        بناءً على ملف المخاطر المتوسط ونطاق الاستثمار 100-500 ألف دولار
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-indigo-600">96%</div>
                      <div className="text-xs text-indigo-600">دقة التوصيات</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Agent Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredRecommendations.map((agent) => (
                  <Card key={agent.id} className="hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-100 rounded-lg">
                            <Zap className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              {agent.name}
                              {agent.verified && <CheckCircle className="w-4 h-4 text-green-600" />}
                              {agent.trending && <TrendingUp className="w-4 h-4 text-orange-600" />}
                              {agent.new && <Badge variant="secondary" className="text-xs">جديد</Badge>}
                            </CardTitle>
                            <p className="text-sm text-gray-600 mt-1">{agent.description}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAgentAction(agent.id, 'like')}
                          className={likedAgents.includes(agent.id) ? 'text-red-500' : 'text-gray-400'}
                        >
                          <Heart className={`w-4 h-4 ${likedAgents.includes(agent.id) ? 'fill-current' : ''}`} />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Stats Row */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div>
                          <div className="flex items-center justify-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500" />
                            <span className="font-semibold">{agent.rating}</span>
                          </div>
                          <div className="text-xs text-gray-600">التقييم</div>
                        </div>
                        <div>
                          <div className="font-semibold text-green-600">{agent.performance}</div>
                          <div className="text-xs text-gray-600">الأداء</div>
                        </div>
                        <div>
                          <div className="font-semibold text-purple-600">{agent.trustScore}</div>
                          <div className="text-xs text-gray-600">نقاط الثقة</div>
                        </div>
                        <div>
                          <div className="font-semibold text-blue-600">{agent.activeUsers}</div>
                          <div className="text-xs text-gray-600">مستخدم</div>
                        </div>
                      </div>

                      {/* Risk and Price */}
                      <div className="flex items-center justify-between">
                        <Badge className={getRiskColor(agent.risk)}>
                          {agent.risk} Risk
                        </Badge>
                        <div className="text-lg font-bold text-indigo-600">{agent.price}</div>
                      </div>

                      {/* Features */}
                      <div>
                        <div className="text-sm font-medium mb-2">المميزات الرئيسية:</div>
                        <div className="flex flex-wrap gap-1">
                          {agent.features.map((feature, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Compatibility */}
                      <div>
                        <div className="text-sm font-medium mb-2">التوافق مع ملفك:</div>
                        <div className="grid grid-cols-4 gap-2">
                          <div className="text-center">
                            <div className={`text-xs px-2 py-1 rounded ${getCompatibilityColor(agent.compatibility[0])}`}>
                              الأسهم
                            </div>
                          </div>
                          <div className="text-center">
                            <div className={`text-xs px-2 py-1 rounded ${getCompatibilityColor(agent.compatibility[1])}`}>
                              Crypto
                            </div>
                          </div>
                          <div className="text-center">
                            <div className={`text-xs px-2 py-1 rounded ${getCompatibilityColor(agent.compatibility[2])}`}>
                              الفوركس
                            </div>
                          </div>
                          <div className="text-center">
                            <div className={`text-xs px-2 py-1 rounded ${getCompatibilityColor(agent.compatibility[3])}`}>
                              السلع
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Expected ROI */}
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Target className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium text-green-800">العائد المتوقع</span>
                        </div>
                        <div className="text-lg font-bold text-green-600">{agent.expectedROI}</div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button 
                          className="flex-1"
                          onClick={() => handleAgentAction(agent.id, 'view')}
                        >
                          <Eye className="w-4 h-4 ml-2" />
                          عرض التفاصيل
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => handleAgentAction(agent.id, 'watchlist')}
                          className={watchlist.includes(agent.id) ? 'text-blue-600' : ''}
                        >
                          <BookmarkPlus className="w-4 h-4" />
                        </Button>
                        <Button variant="outline">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Load More */}
              <div className="text-center pt-6">
                <Button variant="outline" size="lg">
                  <TrendingDown className="w-4 h-4 ml-2" />
                  عرض المزيد من التوصيات
                </Button>
              </div>
            </TabsContent>

            {/* Other Tabs Placeholder */}
            <TabsContent value="trending">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">الوكلاء الشائعة</h3>
                    <p className="text-gray-500">قائمة بأكثر الوكلاء استخداماً هذا الشهر</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="top-rated">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">الأعلى تقييماً</h3>
                    <p className="text-gray-500">الوكلاء الأعلى تقييماً من قبل المستثمرين</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="watchlist">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <BookmarkPlus className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">قائمة المراقبة</h3>
                    <p className="text-gray-500">الوكلاء التي أضفتها إلى قائمة المراقبة</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* AI Insights Footer */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <Lightbulb className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 mb-1">نصائح من الذكاء الاصطناعي</h3>
            <p className="text-sm text-blue-700">
              بناءً على ملفك الاستثماري، نوصي بالتركيز على الوكلاء منخفضة إلى متوسطة المخاطر لتحقيق توازن مثالي
            </p>
          </div>
          <Button variant="outline" className="text-blue-600 border-blue-600">
            <ArrowRight className="w-4 h-4 ml-2" />
            اقرأ التحليل المفصل
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InvestorJourneyStep2;