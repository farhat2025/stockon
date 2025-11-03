import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Star, Users, DollarSign, 
  ChevronRight, Sparkles, Clock, Award,
  Code, MessageSquare, Image, BarChart3,
  Zap, Shield, Target, Brain
} from 'lucide-react';

const ExplorerJourneyStep1 = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiRecommendations, setAiRecommendations] = useState([]);

  useEffect(() => {
    // Initialize mock data
    const mockAgents = [
      {
        id: 1,
        name: 'مساعد الكتابة الذكي',
        description: 'وكيل ذكي متخصص في كتابة المحتوى والتسويق الرقمي',
        category: 'writing',
        price: 25,
        rating: 4.8,
        users: 1250,
        status: 'active',
        features: ['كتابة المقالات', 'تحسين المحتوى', 'الترجمة'],
        lastUsed: '2025-11-01'
      },
      {
        id: 2,
        name: 'محلل البيانات المتقدم',
        description: 'وكيل تحليل البيانات وإنشاء التقارير التفاعلية',
        category: 'analytics',
        price: 45,
        rating: 4.9,
        users: 890,
        status: 'active',
        features: ['تحليل البيانات', 'إنشاء الرسوم البيانية', 'التقارير'],
        lastUsed: '2025-10-30'
      },
      {
        id: 3,
        name: 'مساعد خدمة العملاء',
        description: 'وكيل ذكي للإجابة على استفسارات العملاء24/7',
        category: 'customer-service',
        price: 30,
        rating: 4.7,
        users: 2100,
        status: 'active',
        features: ['الرد التلقائي', 'إدارة التذاكر', 'التوجيه الذكي'],
        lastUsed: '2025-11-02'
      },
      {
        id: 4,
        name: 'منشئ الصور بالذكاء الاصطناعي',
        description: 'وكيل متخصص في إنشاء وتحرير الصور باستخدام الذكاء الاصطناعي',
        category: 'image-generation',
        price: 35,
        rating: 4.6,
        users: 756,
        status: 'active',
        features: ['إنشاء الصور', 'تحرير الصور', 'تصميم الشعارات'],
        lastUsed: '2025-10-28'
      },
      {
        id: 5,
        name: 'مترجم لغوي متقدم',
        description: 'وكيل ترجمة ذكي يدعم أكثر من 50 لغة',
        category: 'translation',
        price: 20,
        rating: 4.8,
        users: 1680,
        status: 'active',
        features: ['ترجمة فورية', 'دعم 50+ لغة', 'حفظ السياق'],
        lastUsed: '2025-11-01'
      },
      {
        id: 6,
        name: 'مدير الشبكات الاجتماعية',
        جدءال: 'وكيل ذكي لإدارة وتنظيم المحتوى على منصات التواصل الاجتماعي',
        category: 'social-media',
        price: 40,
        rating: 4.5,
        users: 645,
        status: 'active',
        features: ['جدولة المحتوى', 'تحليل الأداء', 'إدارة التعليقات'],
        lastUsed: '2025-10-25'
      }
    ];

    // Simulate AI recommendations based on user behavior
    const mockRecommendations = mockAgents
      .filter(agent => agent.rating >= 4.7)
      .slice(0, 3);

    setTimeout(() => {
      setAgents(mockAgents);
      setAiRecommendations(mockRecommendations);
      setLoading(false);
    }, 1500);
  }, []);

  // Supabase integration point
  const fetchAgentsFromSupabase = async () => {
    // TODO: Implement Supabase query
    // const { data, error } = await supabase
    //   .from('agents')
    //   .select('*')
    //   .eq('status', 'active')
    //   .order('rating', { ascending: false });
  };

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.name.includes(searchQuery) || 
                         agent.description.includes(searchQuery);
    const matchesCategory = selectedCategory === 'all' || agent.category === selectedCategory;
    const matchesPrice = priceFilter === 'all' || 
                        (priceFilter === 'low' && agent.price <= 25) ||
                        (priceFilter === 'medium' && agent.price > 25 && agent.price <= 40) ||
                        (priceFilter === 'high' && agent.price > 40);
    const matchesRating = ratingFilter === 'all' ||
                         (ratingFilter === 'high' && agent.rating >= 4.7);
    
    return matchesSearch && matchesCategory && matchesPrice && matchesRating;
  });

  const categories = [
    { id: 'all', name: 'جميع الفئات', icon: Target },
    { id: 'writing', name: 'الكتابة', icon: MessageSquare },
    { id: 'analytics', name: 'التحليل', icon: BarChart3 },
    { id: 'customer-service', name: 'خدمة العملاء', icon: Users },
    { id: 'image-generation', name: 'إنشاء الصور', icon: Image },
    { id: 'translation', name: 'الترجمة', icon: Code },
    { id: 'social-media', name: 'التواصل الاجتماعي', icon: Sparkles }
  ];

  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.icon : Target;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">البحث والاكتشاف</h1>
                <p className="text-gray-600">ابحث عن الوكلاء المناسبين لاحتياجاتك</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500">
              <span>الخطوة 1 من 4</span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{width: '25%'}}></div>
              </div>
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-4 mb-6">
            <div className="flex items-center space-x-2 space-x-reverse mb-3">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-purple-800">توصيات الذكاء الاصطناعي</h3>
            </div>
            <p className="text-purple-700 text-sm mb-3">بناءً على احتياجاتك، نوصي بهذه الوكلاء:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aiRecommendations.map((agent) => (
                <div key={agent.id} className="bg-white rounded-lg p-3 border border-purple-200">
                  <h4 className="font-medium text-sm text-gray-800 mb-1">{agent.name}</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">{agent.rating} ⭐</span>
                    <span className="text-xs font-medium text-purple-600">{agent.price} $</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="ابحث عن وكيل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {/* Price Filter */}
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">جميع الأسعار</option>
              <option value="low">أقل من 25$</option>
              <option value="medium">25$ - 40$</option>
              <option value="high">أكثر من 40$</option>
            </select>

            {/* Rating Filter */}
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">جميع التقييمات</option>
              <option value="high">4.7+ نجوم</option>
            </select>
          </div>

          {/* Active Filters */}
          {(selectedCategory !== 'all' || priceFilter !== 'all' || ratingFilter !== 'all') && (
            <div className="flex items-center space-x-2 space-x-reverse mb-4">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">الفلاتر النشطة:</span>
              {selectedCategory !== 'all' && (
                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs">
                  {categories.find(c => c.id === selectedCategory)?.name}
                </span>
              )}
              {priceFilter !== 'all' && (
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
                  {priceFilter === 'low' ? 'أقل من 25$' : priceFilter === 'medium' ? '25$ - 40$' : 'أكثر من 40$'}
                </span>
              )}
              {ratingFilter !== 'all' && (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                  4.7+ نجوم
                </span>
              )}
            </div>
          )}
        </div>

        {/* Agents Grid */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
              <span className="mr-3 text-gray-600">جاري تحميل الوكلاء...</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                  الوكلاء المتاحة ({filteredAgents.length})
                </h2>
                <div className="flex items-center space-x-2 space-x-reverse text-sm text-gray-500">
                  <span>ترتيب حسب: </span>
                  <select className="border border-gray-200 rounded-lg px-3 py-1">
                    <option>الأعلى تقييماً</option>
                    <option>الأكثر استخداماً</option>
                    <option>السعر (من الأقل للأعلى)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAgents.map((agent) => {
                  const IconComponent = getCategoryIcon(agent.category);
                  return (
                    <div key={agent.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 hover:border-purple-300">
                      {/* Agent Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3 space-x-reverse">
                          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-800">{agent.name}</h3>
                            <div className="flex items-center space-x-2 space-x-reverse">
                              <span className="flex items-center text-yellow-500">
                                <Star className="w-4 h-4 fill-current" />
                                <span className="text-sm text-gray-600 mr-1">{agent.rating}</span>
                              </span>
                              <span className="text-xs text-gray-500">({agent.users} مستخدم)</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-left">
                          <span className="text-xl font-bold text-purple-600">{agent.price}$</span>
                          <span className="text-xs text-gray-500 block">/شهر</span>
                        </div>
                      </div>

                      {/* Agent Description */}
                      <p className="text-gray-600 text-sm mb-4 leading-relaxed">{agent.description}</p>

                      {/* Features */}
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">الميزات الرئيسية:</h4>
                        <div className="flex flex-wrap gap-2">
                          {agent.features.slice(0, 3).map((feature, index) => (
                            <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded-lg text-xs">
                              {feature}
                            </span>
                          ))}
                          {agent.features.length > 3 && (
                            <span className="bg-purple-100 text-purple-600 px-2 py-1 rounded-lg text-xs">
                              +{agent.features.length - 3} المزيد
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Status and Last Used */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-xs text-green-600">متاح للاستخدام</span>
                        </div>
                        <div className="flex items-center space-x-1 space-x-reverse text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          <span>آخر استخدام: {agent.lastUsed}</span>
                        </div>
                      </div>

                      {/* Action Button */}
                      <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center justify-center space-x-2 space-x-reverse">
                        <span>تجربة الوكيل</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {filteredAgents.length === 0 && (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">لم يتم العثور على نتائج</h3>
                  <p className="text-gray-500">جرب تعديل معايير البحث أو الفلاتر</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button className="px-6 py-3 bg-gray-200 text-gray-600 rounded-xl hover:bg-gray-300 transition-colors">
            العودة
          </button>
          <div className="flex items-center space-x-2 space-x-reverse">
            <span className="text-sm text-gray-500">تم اكتشاف {filteredAgents.length} وكيل</span>
            <button className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center space-x-2 space-x-reverse">
              <span>متابعة للتجربة</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Agent Marketplace Manager Integration */}
      <div className="fixed bottom-6 left-6 bg-white rounded-2xl shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800">مدير السوق (Agent #14)</h4>
            <p className="text-xs text-gray-600">يتولى ترتيب وتحسين عرض الوكلاء</p>
          </div>
        </div>
      </div>

      {/* Performance Metrics Integration */}
      <div className="fixed bottom-6 right-6 bg-white rounded-2xl shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800">Performance Metrics (Agent #72)</h4>
            <p className="text-xs text-gray-600">يحلل أداء الوكلاء والتقييمات</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorerJourneyStep1;