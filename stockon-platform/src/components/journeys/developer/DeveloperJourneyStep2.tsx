import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  Eye,
  Clock,
  DollarSign,
  Star,
  TrendingUp,
  Users,
  Calendar,
  MapPin,
  Zap,
  Target,
  Code,
  Globe,
  Smartphone,
  Shield,
  Award,
  BookOpen,
  Briefcase,
  ArrowRight,
  Heart,
  Share2,
  Download,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Play,
  Pause,
  Plus,
  Minus,
  SlidersHorizontal,
  Settings,
  Lightbulb
} from 'lucide-react';

// Mock bounty data
const bountyCategories = [
  { value: 'all', label: 'جميع الفئات', count: 156, icon: Code },
  { value: 'web_development', label: 'تطوير الويب', count: 45, icon: Globe },
  { value: 'mobile_development', label: 'تطبيقات الموبايل', count: 32, icon: Smartphone },
  { value: 'ai_ml', label: 'الذكاء الاصطناعي', count: 28, icon: Zap },
  { value: 'blockchain', label: 'البلوك تشين', count: 18, icon: Shield },
  { value: 'devops', label: 'DevOps', count: 15, icon: Settings },
  { value: 'data_science', label: 'علوم البيانات', count: 12, icon: TrendingUp },
  { value: 'ui_ux', label: 'تصميم UI/UX', count: 8, icon: Award },
];

const bounties = [
  {
    id: 1,
    title: 'تطوير منصة تداول ذكية',
    description: 'منصة تداول آلية متطورة تستخدم الذكاء الاصطناعي لتحليل الأسواق وتنفيذ الصفقات بشكل آلي',
    category: 'web_development',
    difficulty: 'Expert',
    budget: 15000,
    duration: '6-8 أسابيع',
    proposals: 23,
    urgency: 'high',
    tags: ['React', 'Node.js', 'Python', 'PostgreSQL', 'AI'],
    company: 'STOCKON Technologies',
    rating: 4.9,
    reviews: 47,
    verified: true,
    featured: true,
    deadline: '2024-12-20',
    skills: ['React.js', 'Node.js', 'Python', 'Machine Learning', 'PostgreSQL'],
    experience: '5+ years',
    status: 'active',
    published: 'منذ 2 يوم',
    featuredUntil: '2024-12-05',
  },
  {
    id: 2,
    title: 'تطوير تطبيق محفظة رقمية',
    description: 'تطبيق محفظة رقمية متقدم مع دعم العملات المشفرة والمدفوعات التقليدية',
    category: 'mobile_development',
    difficulty: 'Advanced',
    budget: 8500,
    duration: '4-6 أسابيع',
    proposals: 15,
    urgency: 'medium',
    tags: ['React Native', 'TypeScript', 'Blockchain', 'Security'],
    company: 'CryptoWallet Inc',
    rating: 4.7,
    reviews: 23,
    verified: true,
    featured: false,
    deadline: '2024-12-30',
    skills: ['React Native', 'TypeScript', 'Blockchain', 'Security'],
    experience: '3+ years',
    status: 'active',
    published: 'منذ 5 أيام',
    featuredUntil: null,
  },
  {
    id: 3,
    title: 'نظام تحليل البيانات التوقعي',
    description: 'تطوير نظام ذكي لتحليل البيانات التنبؤية باستخدام التعلم الآلي',
    category: 'ai_ml',
    difficulty: 'Expert',
    budget: 22000,
    duration: '8-10 أسابيع',
    proposals: 31,
    urgency: 'low',
    tags: ['Python', 'TensorFlow', 'AWS', 'Data Science'],
    company: 'DataInsights Pro',
    rating: 4.8,
    reviews: 65,
    verified: true,
    featured: true,
    deadline: '2025-01-15',
    skills: ['Python', 'TensorFlow', 'AWS', 'Data Science'],
    experience: '4+ years',
    status: 'active',
    published: 'منذ 1 يوم',
    featuredUntil: '2024-12-08',
  },
  {
    id: 4,
    title: 'تطوير منصة NFTs',
    description: 'منصة لإنشاء وتداول NFTs مع ميزات السوق اللامركزي',
    category: 'blockchain',
    difficulty: 'Advanced',
    budget: 12000,
    duration: '6-8 أسابيع',
    proposals: 18,
    urgency: 'high',
    tags: ['Solidity', 'Web3', 'Ethereum', 'IPFS'],
    company: 'NFT Marketplace',
    rating: 4.6,
    reviews: 34,
    verified: true,
    featured: false,
    deadline: '2024-12-25',
    skills: ['Solidity', 'Web3', 'Ethereum', 'IPFS'],
    experience: '3+ years',
    status: 'active',
    published: 'منذ 3 أيام',
    featuredUntil: null,
  },
  {
    id: 5,
    title: 'إعداد CI/CD Pipeline',
    description: 'تطوير نظام نشر مستمر متقدم مع مراقبة الأداء والأمان',
    category: 'devops',
    difficulty: 'Intermediate',
    budget: 5500,
    duration: '3-4 أسابيع',
    proposals: 12,
    urgency: 'medium',
    tags: ['Docker', 'Kubernetes', 'AWS', 'Jenkins'],
    company: 'CloudTech Solutions',
    rating: 4.5,
    reviews: 28,
    verified: false,
    featured: false,
    deadline: '2025-01-10',
    skills: ['Docker', 'Kubernetes', 'AWS', 'Jenkins'],
    experience: '2+ years',
    status: 'active',
    published: 'منذ 1 أسبوع',
    featuredUntil: null,
  },
];

const featuredBounties = [
  {
    id: 6,
    title: 'مشروع الذكي الاصطناعي',
    description: 'أضخم مشروع ذكاء اصطناعي في المنطقة',
    budget: 50000,
    timeLeft: '5 أيام',
    applicants: 89,
  },
];

const companyReputation = [
  { name: 'STOCKON Technologies', score: 98, projects: 156, color: '#10b981' },
  { name: 'CryptoWallet Inc', score: 92, projects: 89, color: '#3b82f6' },
  { name: 'DataInsights Pro', score: 96, projects: 203, color: '#8b5cf6' },
  { name: 'NFT Marketplace', score: 89, projects: 67, color: '#f59e0b' },
];

// Supabase integration functions (to be implemented)
// const getBounties = async (filters) => {
//   const { data, error } = await supabase
//     .from('bounties')
//     .select('*')
//     .eq('status', 'active')
//     .order('created_at', { ascending: false });
// };

// const saveBountyBookmark = async (bountyId, userId) => {
//   const { data, error } = await supabase
//     .from('user_bounty_bookmarks')
//     .insert({ user_id: userId, bounty_id: bountyId });
// };

// const getUserBookmarks = async (userId) => {
//   const { data, error } = await supabase
//     .from('user_bounty_bookmarks')
//     .select('bounty_id')
//     .eq('user_id', userId);
// };

const DeveloperJourneyStep2: React.FC = () => {
  const [activeTab, setActiveTab] = useState('discover');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedBudget, setSelectedBudget] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [bookmarkedBounties, setBookmarkedBounties] = useState<number[]>([]);
  const [likedBounties, setLikedBounties] = useState<number[]>([]);

  const difficultyLevels = [
    { value: 'all', label: 'جميع المستويات' },
    { value: 'beginner', label: 'مبتدئ' },
    { value: 'intermediate', label: 'متوسط' },
    { value: 'advanced', label: 'متقدم' },
    { value: 'expert', label: 'خبير' },
  ];

  const budgetRanges = [
    { value: 'all', label: 'جميع المبالغ' },
    { value: '0-5000', label: 'أقل من 5,000$' },
    { value: '5000-15000', label: '5,000$ - 15,000$' },
    { value: '15000-30000', label: '15,000$ - 30,000$' },
    { value: '30000+', label: 'أكثر من 30,000$' },
  ];

  const filteredBounties = bounties.filter(bounty => {
    const matchesSearch = bounty.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         bounty.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         bounty.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || bounty.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || 
                             bounty.difficulty.toLowerCase() === selectedDifficulty;
    
    const matchesBudget = selectedBudget === 'all' ||
                         (selectedBudget === '0-5000' && bounty.budget < 5000) ||
                         (selectedBudget === '5000-15000' && bounty.budget >= 5000 && bounty.budget < 15000) ||
                         (selectedBudget === '15000-30000' && bounty.budget >= 15000 && bounty.budget < 30000) ||
                         (selectedBudget === '30000+' && bounty.budget >= 30000);
    
    return matchesSearch && matchesCategory && matchesDifficulty && matchesBudget;
  });

  const handleBountyAction = (bountyId: number, action: 'view' | 'bookmark' | 'like') => {
    switch (action) {
      case 'view':
        // Navigate to bounty details
        console.log('Viewing bounty:', bountyId);
        break;
      case 'bookmark':
        setBookmarkedBounties(prev => 
          prev.includes(bountyId) 
            ? prev.filter(id => id !== bountyId)
            : [...prev, bountyId]
        );
        break;
      case 'like':
        setLikedBounties(prev => 
          prev.includes(bountyId) 
            ? prev.filter(id => id !== bountyId)
            : [...prev, bountyId]
        );
        break;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-blue-100 text-blue-800';
      case 'advanced': return 'bg-yellow-100 text-yellow-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyText = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'high': return 'عاجل';
      case 'medium': return 'متوسط';
      case 'low': return 'مرن';
      default: return 'غير محدد';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-rose-600 to-pink-600 rounded-xl text-white">
            <Target className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">اكتشاف المهام المأجورة</h1>
            <p className="text-gray-600">اكتشف أفضل الفرص الاستثمارية وتنمية خبراتك</p>
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">مهام متاحة</p>
                  <p className="text-2xl font-bold text-rose-600">156</p>
                </div>
                <div className="p-3 bg-rose-100 rounded-full">
                  <Target className="w-6 h-6 text-rose-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">متوسط المكافأة</p>
                  <p className="text-2xl font-bold text-pink-600">$8,500</p>
                </div>
                <div className="p-3 bg-pink-100 rounded-full">
                  <DollarSign className="w-6 h-6 text-pink-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">شركات موثوقة</p>
                  <p className="text-2xl font-bold text-purple-600">89</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">مشاريع جديدة</p>
                  <p className="text-2xl font-bold text-orange-600">23</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <Plus className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Featured Bounties Banner */}
      {featuredBounties.length > 0 && (
        <Card className="mb-8 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white bg-opacity-20 rounded-full">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">مهمات مميزة 🔥</h3>
                  <p className="text-purple-100">
                    {featuredBounties[0].title} - {featuredBounties[0].budget.toLocaleString()}$
                  </p>
                  <p className="text-sm text-purple-200">
                    {featuredBounties[0].applicants} متقدم • {featuredBounties[0].timeLeft} متبقية
                  </p>
                </div>
              </div>
              <Button variant="outline" className="bg-white text-purple-600 border-white hover:bg-purple-50">
                <Eye className="w-4 h-4 ml-2" />
                عرض التفاصيل
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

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
                  placeholder="البحث في المهام..."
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
              {bountyCategories.map(category => {
                const IconComponent = category.icon;
                return (
                  <Button
                    key={category.value}
                    variant={selectedCategory === category.value ? "default" : "ghost"}
                    className="w-full justify-between"
                    onClick={() => setSelectedCategory(category.value)}
                  >
                    <div className="flex items-center gap-2">
                      <IconComponent className="w-4 h-4" />
                      <span>{category.label}</span>
                    </div>
                    <Badge variant="secondary" className="ml-2">{category.count}</Badge>
                  </Button>
                );
              })}
            </CardContent>
          </Card>

          {/* Difficulty Level */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">مستوى الصعوبة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {difficultyLevels.map(level => (
                <Button
                  key={level.value}
                  variant={selectedDifficulty === level.value ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setSelectedDifficulty(level.value)}
                >
                  {level.label}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Budget Range */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">نطاق المكافأة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {budgetRanges.map(range => (
                <Button
                  key={range.value}
                  variant={selectedBudget === range.value ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setSelectedBudget(range.value)}
                >
                  {range.label}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="discover" className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                اكتشاف المهام
              </TabsTrigger>
              <TabsTrigger value="featured" className="flex items-center gap-2">
                <Award className="w-4 h-4" />
                المهام المميزة
              </TabsTrigger>
              <TabsTrigger value="trending" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                الشائعة
              </TabsTrigger>
            </TabsList>

            {/* Discover Tab */}
            <TabsContent value="discover" className="space-y-6">
              {/* Results Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">
                    {filteredBounties.length} مهمة متاحة
                  </h3>
                  <p className="text-sm text-gray-600">
                    {searchQuery && `نتائج البحث عن "${searchQuery}"`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <SlidersHorizontal className="w-4 h-4 ml-2" />
                    تصفية متقدمة
                  </Button>
                  <Button variant="outline" size="sm">
                    ترتيب حسب
                  </Button>
                </div>
              </div>

              {/* Bounty Cards */}
              <div className="space-y-6">
                {filteredBounties.map((bounty) => (
                  <Card key={bounty.id} className="hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-rose-100 rounded-lg">
                            <Code className="w-5 h-5 text-rose-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <CardTitle className="text-xl">{bounty.title}</CardTitle>
                              {bounty.featured && (
                                <Badge className="bg-yellow-100 text-yellow-800">
                                  <Award className="w-3 h-3 ml-1" />
                                  مميز
                                </Badge>
                              )}
                              {bounty.verified && (
                                <Badge className="bg-green-100 text-green-800">
                                  <CheckCircle className="w-3 h-3 ml-1" />
                                  موثق
                                </Badge>
                              )}
                            </div>
                            <p className="text-gray-600 mb-3">{bounty.description}</p>
                            
                            {/* Company Info */}
                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                              <div className="flex items-center gap-1">
                                <Briefcase className="w-4 h-4" />
                                {bounty.company}
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-current text-yellow-500" />
                                {bounty.rating} ({bounty.reviews} تقييم)
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {bounty.published}
                              </div>
                            </div>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-2 mb-4">
                              {bounty.tags.slice(0, 5).map((tag, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {bounty.tags.length > 5 && (
                                <Badge variant="outline" className="text-xs">
                                  +{bounty.tags.length - 5} المزيد
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex flex-col gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleBountyAction(bounty.id, 'like')}
                            className={likedBounties.includes(bounty.id) ? 'text-red-500' : 'text-gray-400'}
                          >
                            <Heart className={`w-4 h-4 ${likedBounties.includes(bounty.id) ? 'fill-current' : ''}`} />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleBountyAction(bounty.id, 'bookmark')}
                            className={bookmarkedBounties.includes(bounty.id) ? 'text-blue-500' : 'text-gray-400'}
                          >
                            <BookOpen className={`w-4 h-4 ${bookmarkedBounties.includes(bounty.id) ? 'fill-current' : ''}`} />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">{bounty.budget.toLocaleString()}$</div>
                          <div className="text-sm text-gray-600">المكافأة</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-blue-600">{bounty.duration}</div>
                          <div className="text-sm text-gray-600">المدة المتوقعة</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-purple-600">{bounty.proposals}</div>
                          <div className="text-sm text-gray-600">متقدم</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-orange-600">{bounty.experience}</div>
                          <div className="text-sm text-gray-600">خبرة مطلوبة</div>
                        </div>
                      </div>

                      {/* Badges Row */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge className={getDifficultyColor(bounty.difficulty)}>
                            {bounty.difficulty}
                          </Badge>
                          <Badge className={getUrgencyColor(bounty.urgency)}>
                            {getUrgencyText(bounty.urgency)}
                          </Badge>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 ml-2" />
                            معاينة
                          </Button>
                          <Button size="sm" className="bg-gradient-to-r from-rose-600 to-pink-600">
                            <ArrowRight className="w-4 h-4 ml-2" />
                            التقديم
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Load More */}
              <div className="text-center pt-6">
                <Button variant="outline" size="lg">
                  <Plus className="w-4 h-4 ml-2" />
                  تحميل المزيد من المهام
                </Button>
              </div>
            </TabsContent>

            {/* Featured Tab */}
            <TabsContent value="featured">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">المهام المميزة</h3>
                    <p className="text-gray-500">قائمة بأفضل المهام المختارة بعناية</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Trending Tab */}
            <TabsContent value="trending">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">المهام الشائعة</h3>
                    <p className="text-gray-500">المهام الأكثر طلباً هذا الشهر</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Company Reputation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                تقييم الشركات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {companyReputation.map((company, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: company.color }}
                      />
                      <span className="font-medium">{company.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold" style={{ color: company.color }}>
                        {company.score}/100
                      </div>
                      <div className="text-sm text-gray-600">{company.projects} مشروع</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tips Section */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <Lightbulb className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 mb-1">نصائح للحصول على المهام</h3>
            <p className="text-sm text-blue-700">
              ملف شخصي مكتمل، معدل استجابة سريع، وتقييمات إيجابية تزيد فرصك في الحصول على المهام بأكثر من 3 أضعاف
            </p>
          </div>
          <Button variant="outline" className="text-blue-600 border-blue-600">
            <ArrowRight className="w-4 h-4 ml-2" />
            تحسين الملف الشخصي
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeveloperJourneyStep2;