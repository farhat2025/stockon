import React, { useState, useEffect } from 'react';
import { 
  Play, Pause, Square, BarChart3, Clock, 
  DollarSign, Zap, Activity, Settings,
  ChevronRight, AlertCircle, CheckCircle,
  MessageSquare, Upload, Download, RefreshCw
} from 'lucide-react';

const ExplorerJourneyStep2 = () => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [usageHistory, setUsageHistory] = useState([]);
  const [usageCount, setUsageCount] = useState(0);
  const [trialMinutes, setTrialMinutes] = useState(30);
  const [isActive, setIsActive] = useState(false);
  const [cost, setCost] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize mock data
    const mockSelectedAgent = {
      id: 1,
      name: 'مساعد الكتابة الذكي',
      price: 25,
      trialPrice: 0.5, // per minute trial
      description: 'وكيل ذكي متخصص في كتابة المحتوى والتسويق الرقمي',
      features: ['كتابة المقالات', 'تحسين المحتوى', 'الترجمة'],
      status: 'active'
    };

    const mockUsageHistory = [
      {
        id: 1,
        timestamp: '2025-11-02 06:30:00',
        action: 'إنشاء مقال',
        duration: 5,
        cost: 2.50,
        status: 'completed'
      },
      {
        id: 2,
        timestamp: '2025-11-02 06:25:00',
        action: 'تحسين نص',
        duration: 3,
        cost: 1.50,
        status: 'completed'
      },
      {
        id: 3,
        timestamp: '2025-11-02 06:20:00',
        action: 'ترجمة محتوى',
        duration: 2,
        cost: 1.00,
        status: 'completed'
      }
    ];

    setTimeout(() => {
      setSelectedAgent(mockSelectedAgent);
      setUsageHistory(mockUsageHistory);
      setUsageCount(mockUsageHistory.length);
      setLoading(false);
    }, 1000);
  }, []);

  // Supabase integration point
  const trackUsageInSupabase = async (action, duration, cost) => {
    // TODO: Implement Supabase usage tracking
    // const { data, error } = await supabase
    //   .from('agent_usage_logs')
    //   .insert({
    //     agent_id: selectedAgent.id,
    //     user_id: currentUser.id,
    //     action_type: action,
    //     duration_minutes: duration,
    //     cost_usd: cost,
    //     status: 'trial'
    //   });
  };

  const handleStartTrial = () => {
    setIsActive(true);
    const startTime = Date.now();
    
    // Simulate usage tracking
    const usageInterval = setInterval(() => {
      const elapsedMinutes = Math.floor((Date.now() - startTime) / 60000);
      const newCost = elapsedMinutes * selectedAgent.trialPrice;
      setTrialMinutes(elapsedMinutes + 30); // base 30 minutes
      setCost(newCost);
      
      // Update usage history
      const newUsage = {
        id: Date.now(),
        timestamp: new Date().toLocaleString('ar-SA'),
        action: 'استخدام تجريبي',
        duration: elapsedMinutes,
        cost: newCost,
        status: 'active'
      };
      setUsageHistory(prev => [newUsage, ...prev.slice(0, 9)]);
      setUsageCount(prev => prev + 1);
      
      // Auto-stop after 30 minutes trial
      if (elapsedMinutes >= 30) {
        handleStopTrial();
        clearInterval(usageInterval);
      }
    }, 60000); // Update every minute
  };

  const handleStopTrial = () => {
    setIsActive(false);
    // Track final usage
    trackUsageInSupabase('trial_usage', trialMinutes, cost);
  };

  const handleDirectAction = (actionType: string) => {
    const mockActions = {
      'write_article': { duration: 5, cost: 2.50, description: 'مقال جديد' },
      'improve_text': { duration: 3, cost: 1.50, description: 'تحسين النص' },
      'translate': { duration: 2, cost: 1.00, description: 'ترجمة محتوى' }
    };

    const action = mockActions[actionType];
    if (action) {
      const newUsage = {
        id: Date.now(),
        timestamp: new Date().toLocaleString('ar-SA'),
        action: action.description,
        duration: action.duration,
        cost: action.cost,
        status: 'completed'
      };
      setUsageHistory(prev => [newUsage, ...prev.slice(0, 9)]);
      setUsageCount(prev => prev + 1);
      setCost(prev => prev + action.cost);
    }
  };

  const getUsageStatus = () => {
    if (isActive) return 'active';
    if (usageCount > 0) return 'used';
    return 'ready';
  };

  const getStatusColor = () => {
    const status = getUsageStatus();
    if (status === 'active') return 'text-green-600';
    if (status === 'used') return 'text-blue-600';
    return 'text-gray-600';
  };

  const getStatusText = () => {
    const status = getUsageStatus();
    if (status === 'active') return 'نشط';
    if (status === 'used') return 'مستخدم';
    return 'جاهز للتجربة';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-cyan-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
        <span className="mr-3 text-gray-600">جاري تحميل واجهة التجربة...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-cyan-100">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Play className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">الاستخدام والتجربة</h1>
                <p className="text-gray-600">جرب الوكيل واكتشف قدراته</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500">
              <span>الخطوة 2 من 4</span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" style={{width: '50%'}}></div>
              </div>
            </div>
          </div>

          {/* Selected Agent Info */}
          <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">{selectedAgent.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{selectedAgent.description}</p>
                <div className="flex items-center space-x-4 space-x-reverse text-sm">
                  <span className="text-green-600 font-medium">التجربة: {selectedAgent.trialPrice}$/دقيقة</span>
                  <span className="text-gray-600">السعر العادي: {selectedAgent.price}$/شهر</span>
                </div>
              </div>
              <div className="text-left">
                <div className={`text-lg font-bold ${getStatusColor()}`}>
                  {getStatusText()}
                </div>
                {isActive && (
                  <div className="text-sm text-gray-600 mt-1">
                    {trialMinutes} دقيقة
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Trial Controls */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">واجهة التجربة</h2>
            
            {/* Main Trial Button */}
            <div className="text-center mb-6">
              {!isActive ? (
                <button
                  onClick={handleStartTrial}
                  className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-8 py-4 rounded-xl font-semibold hover:from-green-600 hover:to-blue-600 transition-all duration-300 flex items-center space-x-3 space-x-reverse mx-auto"
                >
                  <Play className="w-5 h-5" />
                  <span>بدء التجربة المجانية</span>
                </button>
              ) : (
                <button
                  onClick={handleStopTrial}
                  className="bg-red-500 text-white px-8 py-4 rounded-xl font-semibold hover:bg-red-600 transition-all duration-300 flex items-center space-x-3 space-x-reverse mx-auto"
                >
                  <Pause className="w-5 h-5" />
                  <span>إيقاف التجربة</span>
                </button>
              )}
              <p className="text-sm text-gray-600 mt-2">30 دقيقة مجانية للتجربة</p>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-800 mb-3">الإجراءات السريعة:</h3>
              
              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => handleDirectAction('write_article')}
                  disabled={isActive}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <MessageSquare className="w-5 h-5 text-blue-500" />
                    <span className="font-medium">إنشاء مقال</span>
                  </div>
                  <span className="text-sm text-gray-600">2.50$</span>
                </button>

                <button
                  onClick={() => handleDirectAction('improve_text')}
                  disabled={isActive}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <RefreshCw className="w-5 h-5 text-green-500" />
                    <span className="font-medium">تحسين نص</span>
                  </div>
                  <span className="text-sm text-gray-600">1.50$</span>
                </button>

                <button
                  onClick={() => handleDirectAction('translate')}
                  disabled={isActive}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <Upload className="w-5 h-5 text-purple-500" />
                    <span className="font-medium">ترجمة محتوى</span>
                  </div>
                  <span className="text-sm text-gray-600">1.00$</span>
                </button>
              </div>
            </div>

            {/* Real-time Stats */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{usageCount}</div>
                  <div className="text-xs text-gray-600">عدد الاستخدامات</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{trialMinutes}</div>
                  <div className="text-xs text-gray-600">دقيقة</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{cost.toFixed(2)}$</div>
                  <div className="text-xs text-gray-600">التكلفة</div>
                </div>
              </div>
            </div>
          </div>

          {/* Usage History */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">سجل الاستخدام</h2>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {usageHistory.map((usage) => (
                <div key={usage.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <div className={`w-3 h-3 rounded-full ${
                      usage.status === 'active' ? 'bg-green-500 animate-pulse' :
                      usage.status === 'completed' ? 'bg-blue-500' : 'bg-gray-400'
                    }`}></div>
                    <div>
                      <div className="font-medium text-gray-800">{usage.action}</div>
                      <div className="text-sm text-gray-600">{usage.timestamp}</div>
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-800">{usage.duration} دقيقة</div>
                    <div className="text-sm text-gray-600">{usage.cost.toFixed(2)}$</div>
                  </div>
                </div>
              ))}
            </div>

            {usageHistory.length === 0 && (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد استخدامات بعد</p>
                <p className="text-sm text-gray-400">ابدأ تجربة الوكيل لرؤية السجل هنا</p>
              </div>
            )}
          </div>
        </div>

        {/* Cost Calculator */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">حاسبة التكلفة</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl">
              <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600">{trialMinutes}</div>
              <div className="text-sm text-gray-600">دقيقة مستخدمة</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-r from-green-100 to-teal-100 rounded-xl">
              <Zap className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600">{cost.toFixed(2)}$</div>
              <div className="text-sm text-gray-600">تكلفة التجربة</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl">
              <DollarSign className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600">{selectedAgent.price}$</div>
              <div className="text-sm text-gray-600">سعر الاشتراك الشهري</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button className="px-6 py-3 bg-gray-200 text-gray-600 rounded-xl hover:bg-gray-300 transition-colors">
            العودة للبحث
          </button>
          <div className="flex items-center space-x-4 space-x-reverse">
            <div className="text-sm text-gray-600">
              إجمالي الاستخدام: {usageCount} | التكلفة: {cost.toFixed(2)}$
            </div>
            <button className="px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-300 flex items-center space-x-2 space-x-reverse">
              <span>متابعة للدفع</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Agent Instance Integration */}
      <div className="fixed bottom-6 left-6 bg-white rounded-2xl shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl flex items-center justify-center">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800">Agent Instance</h4>
            <p className="text-xs text-gray-600">يدير عمليات الاستخدام والتجربة</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorerJourneyStep2;