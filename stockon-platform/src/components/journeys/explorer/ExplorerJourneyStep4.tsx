import React, { useState, useEffect } from 'react';
import { 
  Star, MessageSquare, ThumbsUp, ThumbsDown,
  CheckCircle, ArrowRight, Send, Heart,
  Award, TrendingUp, Users, Zap,
  ChevronRight, Flag, Share2, Download
} from 'lucide-react';

const ExplorerJourneyStep4 = () => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [categoryRatings, setCategoryRatings] = useState({
    performance: 0,
    usability: 0,
    reliability: 0,
    value: 0
  });
  const [recommendToFriend, setRecommendToFriend] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedbackId, setFeedbackId] = useState(null);

  useEffect(() => {
    // Initialize mock data
    const mockSelectedAgent = {
      id: 1,
      name: 'مساعد الكتابة الذكي',
      description: 'وكيل ذكي متخصص في كتابة المحتوى والتسويق الرقمي',
      totalUsers: 1250,
      averageRating: 4.8,
      completionRate: 94,
      lastUpdate: '2025-10-15',
      features: ['كتابة المقالات', 'تحسين المحتوى', 'الترجمة']
    };

    setTimeout(() => {
      setSelectedAgent(mockSelectedAgent);
      setLoading(false);
    }, 1000);
  }, []);

  const [loading, setLoading] = useState(true);

  // Supabase integration point
  const submitFeedbackToSupabase = async (feedbackData) => {
    // TODO: Implement Supabase feedback submission
    // const { data, error } = await supabase
    //   .from('agent_ratings')
    //   .insert({
    //     agent_id: selectedAgent.id,
    //     user_id: currentUser.id,
    //     overall_rating: rating,
    //     category_ratings: categoryRatings,
    //     feedback_text: feedback,
    //     recommend_to_friend: recommendToFriend,
    //     usage_duration: 30, // minutes
    //     created_at: new Date().toISOString()
    //   });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    // Simulate feedback submission
    setTimeout(() => {
      const feedbackData = {
        rating,
        feedback,
        categoryRatings,
        recommendToFriend,
        timestamp: new Date().toISOString()
      };
      
      // Generate feedback ID
      const newFeedbackId = 'FB-' + Date.now();
      setFeedbackId(newFeedbackId);
      
      // Submit to database
      submitFeedbackToSupabase(feedbackData);
      
      setIsSubmitting(false);
      setSubmitted(true);
    }, 2000);
  };

  const getRatingText = (value: number) => {
    const texts = {
      1: 'ضعيف جداً',
      2: 'ضعيف',
      3: 'مقبول',
      4: 'جيد',
      5: 'ممتاز'
    };
    return texts[value] || '';
  };

  const renderStars = (currentRating: number, onRatingChange?: (rating: number) => void, interactive: boolean = true) => {
    return (
      <div className="flex space-x-1 space-x-reverse">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onRatingChange && onRatingChange(star)}
            onMouseEnter={() => interactive && setHoveredRating(star)}
            onMouseLeave={() => interactive && setHoveredRating(0)}
            disabled={!interactive}
            className={`transition-all duration-200 ${
              interactive ? 'hover:scale-110 cursor-pointer' : 'cursor-default'
            }`}
          >
            <Star
              className={`w-8 h-8 ${
                star <= (hoveredRating || currentRating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  const feedbackCategories = [
    { id: 'performance', name: 'الأداء', description: 'سرعة الاستجابة ودقة النتائج' },
    { id: 'usability', name: 'سهولة الاستخدام', description: 'وضوح الواجهة وسهولة التحكم' },
    { id: 'reliability', name: 'الموثوقية', description: 'استقرار الخدمة وعدم وجود أخطاء' },
    { id: 'value', name: 'القيمة مقابل المال', description: 'رضاك عن جودة الخدمة مقابل السعر' }
  ];

  const completionSteps = [
    { id: 1, title: 'البحث', completed: true, current: false },
    { id: 2, title: 'التجربة', completed: true, current: false },
    { id: 3, title: 'الدفع', completed: true, current: false },
    { id: 4, title: 'التقييم', completed: submitted, current: true }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        <span className="mr-3 text-gray-600">جاري تحميل نموذج التقييم...</span>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-100">
        <div className="max-w-4xl mx-auto p-6">
          {/* Success Message */}
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-800 mb-4">شكراً لتقييمك!</h1>
            <p className="text-gray-600 mb-6">
              تم حفظ تقييمك بنجاح. سيساعد هذا في تحسين تجربة المستخدمين الآخرين.
            </p>

            {/* Feedback Summary */}
            <div className="bg-gradient-to-r from-orange-100 to-red-100 rounded-xl p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600 mb-2">{rating}</div>
                  <div className="text-sm text-gray-700">التقييم العام</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600 mb-2">
                    {recommendToFriend ? 'نعم' : 'لا'}
                  </div>
                  <div className="text-sm text-gray-700">توصي به للآخرين</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-pink-600 mb-2">{feedbackId}</div>
                  <div className="text-sm text-gray-700">رقم التقييم</div>
                </div>
              </div>
            </div>

            {/* What's Next */}
            <div className="text-left">
              <h3 className="text-xl font-bold text-gray-800 mb-4">الخطوات التالية:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 space-x-reverse p-4 border border-gray-200 rounded-xl">
                  <Heart className="w-6 h-6 text-red-500" />
                  <div>
                    <div className="font-medium text-gray-800">ابدأ استخدام الوكيل</div>
                    <div className="text-sm text-gray-600">استمتع بالميزات الكاملة</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 space-x-reverse p-4 border border-gray-200 rounded-xl">
                  <Share2 className="w-6 h-6 text-blue-500" />
                  <div>
                    <div className="font-medium text-gray-800">شارك التجربة</div>
                    <div className="text-sm text-gray-600">أخبر أصدقاءك عن الوكيل</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 space-x-reverse mt-8">
              <button className="px-6 py-3 bg-gray-200 text-gray-600 rounded-xl hover:bg-gray-300 transition-colors">
                العودة للسوق
              </button>
              <button className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 flex items-center space-x-2 space-x-reverse">
                <span>استخدام الوكيل</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-100">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">تقديم التقييم</h1>
                <p className="text-gray-600">شاركنا تجربتك مع الوكيل</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500">
              <span>الخطوة 4 من 4</span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full" style={{width: '100%'}}></div>
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-6">
            {completionSteps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step.completed 
                    ? 'bg-green-500 text-white' 
                    : step.current 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step.completed ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <span className="text-sm font-bold">{step.id}</span>
                  )}
                </div>
                <span className="text-sm text-gray-600 mr-2">{step.title}</span>
                {index < completionSteps.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />
                )}
              </div>
            ))}
          </div>

          {/* Agent Summary */}
          <div className="bg-gradient-to-r from-orange-100 to-red-100 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">{selectedAgent.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{selectedAgent.description}</p>
                <div className="flex items-center space-x-4 space-x-reverse text-sm">
                  <span className="text-orange-600 font-medium">المستخدمون: {selectedAgent.totalUsers.toLocaleString()}</span>
                  <span className="text-gray-600">متوسط التقييم: {selectedAgent.averageRating}</span>
                </div>
              </div>
              <div className="text-left">
                <div className="flex items-center space-x-1 space-x-reverse">
                  {renderStars(selectedAgent.averageRating, undefined, false)}
                </div>
                <div className="text-sm text-gray-600 mt-1">{selectedAgent.totalUsers} تقييم</div>
              </div>
            </div>
          </div>
        </div>

        {/* Rating Form */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          {/* Overall Rating */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">التقييم العام</h2>
            <div className="text-center">
              <div className="mb-4">
                {renderStars(rating, setRating, true)}
              </div>
              <div className="text-2xl font-bold text-gray-800 mb-2">
                {rating > 0 ? `${rating}/5` : 'اختر تقييماً'}
              </div>
              {rating > 0 && (
                <div className="text-orange-600 font-medium">
                  {getRatingText(rating)}
                </div>
              )}
            </div>
          </div>

          {/* Category Ratings */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">تقييم الفئات</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {feedbackCategories.map((category) => (
                <div key={category.id} className="p-4 border border-gray-200 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-800">{category.name}</h4>
                      <p className="text-sm text-gray-600">{category.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-800">
                        {categoryRatings[category.id] || 0}/5
                      </div>
                    </div>
                  </div>
                  {renderStars(categoryRatings[category.id], (value) => 
                    setCategoryRatings({...categoryRatings, [category.id]: value})
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Feedback Text */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">التعليقات المفصلة</h3>
            <div className="relative">
              <MessageSquare className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="شاركنا تفاصيل تجربتك مع الوكيل، ما الذي أعجبك؟ وما الذي يمكن تحسينه؟"
                rows={5}
                className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              />
            </div>
            <div className="text-sm text-gray-500 mt-2">
              {feedback.length}/500 حرف
            </div>
          </div>

          {/* Recommendation */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">هل تنصح به للآخرين؟</h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setRecommendToFriend(true)}
                className={`p-4 border-2 rounded-xl transition-all duration-300 flex items-center space-x-3 space-x-reverse ${
                  recommendToFriend === true
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <ThumbsUp className={`w-6 h-6 ${
                  recommendToFriend === true ? 'text-green-600' : 'text-gray-600'
                }`} />
                <span className="font-medium text-gray-800">نعم، أنصح به</span>
              </button>
              <button
                onClick={() => setRecommendToFriend(false)}
                className={`p-4 border-2 rounded-xl transition-all duration-300 flex items-center space-x-3 space-x-reverse ${
                  recommendToFriend === false
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <ThumbsDown className={`w-6 h-6 ${
                  recommendToFriend === false ? 'text-red-600' : 'text-gray-600'
                }`} />
                <span className="font-medium text-gray-800">لا أنصح به</span>
              </button>
            </div>
          </div>

          {/* Quick Feedback Options */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">تقييم سريع</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: Zap, text: 'سريع جداً', color: 'text-yellow-600' },
                { icon: Award, text: 'دقيق جداً', color: 'text-blue-600' },
                { icon: Users, text: 'سهل الاستخدام', color: 'text-green-600' },
                { icon: TrendingUp, text: 'قيمة ممتازة', color: 'text-purple-600' }
              ].map((option, index) => (
                <div
                  key={index}
                  className="p-3 border border-gray-200 rounded-xl text-center hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <option.icon className={`w-6 h-6 mx-auto mb-2 ${option.color}`} />
                  <div className="text-sm font-medium text-gray-700">{option.text}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={rating === 0 || isSubmitting}
            className={`w-full py-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-3 space-x-reverse ${
              rating === 0 || isSubmitting
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600'
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>جاري حفظ التقييم...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>إرسال التقييم</span>
              </>
            )}
          </button>

          {/* Privacy Notice */}
          <div className="mt-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center space-x-2 space-x-reverse mb-2">
              <Flag className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">سياسة الخصوصية</span>
            </div>
            <p className="text-sm text-gray-600">
              تقييمك مهم لنا وسيتم استخدامه لتحسين服务质量. قد نعرض تقييمك (بدون معلومات شخصية) لمساعدة الآخرين.
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button className="px-6 py-3 bg-gray-200 text-gray-600 rounded-xl hover:bg-gray-300 transition-colors">
            العودة للدفع
          </button>
          <div className="flex items-center space-x-4 space-x-reverse">
            <div className="text-sm text-gray-600">
              مساعدتك تساعد الآخرين
            </div>
            <button
              disabled={rating === 0}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 space-x-reverse ${
                rating > 0
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <span>إرسال التقييم</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Collector Integration */}
      <div className="fixed bottom-6 left-6 bg-white rounded-2xl shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800">Feedback Collector (Agent #33)</h4>
            <p className="text-xs text-gray-600">يجمع ويحلل تقييمات المستخدمين</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorerJourneyStep4;