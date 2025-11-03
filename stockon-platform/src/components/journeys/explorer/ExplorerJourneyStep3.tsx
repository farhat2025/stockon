import React, { useState, useEffect } from 'react';
import { 
  CreditCard, Wallet, Shield, Clock, 
  CheckCircle, AlertCircle, DollarSign,
  Receipt, Zap, Eye, EyeOff,
  ChevronRight, Lock, Smartphone,
  Building, QrCode, BarChart3
} from 'lucide-react';

const ExplorerJourneyStep3 = () => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('wallet');
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    walletAddress: '',
    phoneNumber: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [billingInfo, setBillingInfo] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Initialize mock data
    const mockSelectedAgent = {
      id: 1,
      name: 'مساعد الكتابة الذكي',
      plan: 'monthly',
      amount: 25.00,
      trialAmount: 2.50,
      description: 'وكيل ذكي متخصص في كتابة المحتوى والتسويق الرقمي',
      features: ['كتابة المقالات', 'تحسين المحتوى', 'الترجمة'],
      usage: 30, // minutes
      status: 'active'
    };

    const mockBilling = {
      subtotal: 25.00,
      trialCredit: -2.50,
      platformFee: 1.25,
      total: 23.75,
      taxes: 0.00,
      dueDate: '2025-12-02',
      invoiceNumber: 'INV-2025-001'
    };

    setTimeout(() => {
      setSelectedAgent(mockSelectedAgent);
      setBillingInfo(mockBilling);
      setLoading(false);
    }, 1000);
  }, []);

  const [loading, setLoading] = useState(true);

  // Supabase integration point
  const processPaymentInSupabase = async (paymentData) => {
    // TODO: Implement Supabase payment processing
    // const { data, error } = await supabase
    //   .from('agent_usage_logs')
    //   .insert({
    //     agent_id: selectedAgent.id,
    //     user_id: currentUser.id,
    //     payment_amount: billingInfo.total,
    //     payment_method: paymentMethod,
    //     payment_status: 'completed',
    //     transaction_id: generateTransactionId(),
    //     invoice_number: billingInfo.invoiceNumber
    //   });
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setPaymentStatus('completed');
      setIsProcessing(false);
      
      // Record transaction in Agent Usage Logs
      const transactionData = {
        agentId: selectedAgent.id,
        userId: 'user-123',
        amount: billingInfo.total,
        method: paymentMethod,
        timestamp: new Date().toISOString(),
        invoiceNumber: billingInfo.invoiceNumber
      };
      
      // TODO: Record in Agent Usage Logs table
      console.log('Recording transaction:', transactionData);
    }, 3000);
  };

  const paymentMethods = [
    {
      id: 'wallet',
      name: 'المحفظة الرقمية',
      icon: Wallet,
      description: 'دفع آمن باستخدام المحفظة الرقمية',
      popular: true
    },
    {
      id: 'card',
      name: 'بطاقة ائتمانية',
      icon: CreditCard,
      description: 'فيزا، ماستر كارد، أمريكان إكسبريس',
      popular: false
    },
    {
      id: 'bank',
      name: 'تحويل بنكي',
      icon: Building,
      description: 'تحويل مباشر من الحساب البنكي',
      popular: false
    },
    {
      id: 'mobile',
      name: 'الدفع عبر الجوال',
      icon: Smartphone,
      description: 'Apple Pay, Google Pay, Samsung Pay',
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">المعاملة والإيرادات</h1>
                <p className="text-gray-600">أكمل عملية الدفع لبدء الاستخدام الكامل</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-500">
              <span>الخطوة 3 من 4</span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full" style={{width: '75%'}}></div>
              </div>
            </div>
          </div>

          {/* Agent Summary */}
          <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-800 mb-1">{selectedAgent.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{selectedAgent.description}</p>
                <div className="flex items-center space-x-4 space-x-reverse text-sm">
                  <span className="text-emerald-600 font-medium">الاشتراك: {selectedAgent.amount}$/شهر</span>
                  <span className="text-gray-600">وقت الاستخدام: {selectedAgent.usage} دقيقة</span>
                </div>
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-emerald-600">
                  {billingInfo ? `${billingInfo.total}$` : '...'}
                </div>
                <div className="text-sm text-gray-600">المبلغ المطلوب</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payment Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">طريقة الدفع</h2>
            
            {/* Payment Method Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-300 ${
                    paymentMethod === method.id
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setPaymentMethod(method.id)}
                >
                  <div className="flex items-center space-x-3 space-x-reverse mb-2">
                    <method.icon className={`w-6 h-6 ${
                      paymentMethod === method.id ? 'text-emerald-600' : 'text-gray-600'
                    }`} />
                    <span className="font-medium text-gray-800">{method.name}</span>
                    {method.popular && (
                      <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs">
                        الأكثر شعبية
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{method.description}</p>
                </div>
              ))}
            </div>

            {/* Payment Details Form */}
            <div className="space-y-4">
              {paymentMethod === 'wallet' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    عنوان المحفظة الرقمية
                  </label>
                  <div className="relative">
                    <Wallet className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={paymentDetails.walletAddress}
                      onChange={(e) => setPaymentDetails({...paymentDetails, walletAddress: e.target.value})}
                      placeholder="0x1234...5678"
                      className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      رقم البطاقة
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={paymentDetails.cardNumber}
                        onChange={(e) => setPaymentDetails({...paymentDetails, cardNumber: e.target.value})}
                        placeholder="1234 5678 9012 3456"
                        className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        تاريخ الانتهاء
                      </label>
                      <input
                        type="text"
                        value={paymentDetails.expiryDate}
                        onChange={(e) => setPaymentDetails({...paymentDetails, expiryDate: e.target.value})}
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        value={paymentDetails.cvv}
                        onChange={(e) => setPaymentDetails({...paymentDetails, cvv: e.target.value})}
                        placeholder="123"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </>
              )}

              {paymentMethod === 'mobile' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم الهاتف
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={paymentDetails.phoneNumber}
                      onChange={(e) => setPaymentDetails({...paymentDetails, phoneNumber: e.target.value})}
                      placeholder="+966 50 123 4567"
                      className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Security Notice */}
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center space-x-2 space-x-reverse mb-2">
                <Shield className="w-5 h-5 text-green-600" />
                <span className="font-medium text-gray-800">دفع آمن ومحمي</span>
              </div>
              <p className="text-sm text-gray-600">
                جميع المعاملات محمية بتشفير SSL 256-bit ومعتمدة من قبل PCI DSS
              </p>
            </div>

            {/* Payment Button */}
            <button
              onClick={handlePayment}
              disabled={isProcessing || paymentStatus === 'completed'}
              className={`w-full mt-6 py-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-3 space-x-reverse ${
                isProcessing
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : paymentStatus === 'completed'
                  ? 'bg-green-500 text-white'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600'
              }`}
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>جاري المعالجة...</span>
                </>
              ) : paymentStatus === 'completed' ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>تم الدفع بنجاح</span>
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  <span>ادفع {billingInfo ? `${billingInfo.total}$` : '...'}</span>
                </>
              )}
            </button>
          </div>

          {/* Billing Summary */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">ملخص الفاتورة</h2>
            
            {billingInfo && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">اشتراك شهري</span>
                  <span className="font-medium">{billingInfo.subtotal}$</span>
                </div>
                <div className="flex justify-between items-center text-green-600">
                  <span>ائتمان التجربة المجانية</span>
                  <span>-{billingInfo.trialCredit}$</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">رسوم المنصة (5%)</span>
                  <span className="font-medium">{billingInfo.platformFee}$</span>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>المجموع</span>
                    <span className="text-emerald-600">{billingInfo.total}$</span>
                  </div>
                </div>
                
                <div className="pt-4 space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>رقم الفاتورة:</span>
                    <span>{billingInfo.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>تاريخ الاستحقاق:</span>
                    <span>{billingInfo.dueDate}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Features Included */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-medium text-gray-800 mb-3">الميزات المتضمنة:</h3>
              <div className="space-y-2">
                {selectedAgent?.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2 space-x-reverse">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Transaction Details Toggle */}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="w-full mt-6 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2 space-x-reverse"
            >
              {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showDetails ? 'إخفاء' : 'عرض'} تفاصيل المعاملة</span>
            </button>

            {showDetails && paymentStatus === 'completed' && (
              <div className="mt-4 p-4 bg-green-50 rounded-xl">
                <h4 className="font-medium text-green-800 mb-2">تفاصيل المعاملة</h4>
                <div className="space-y-2 text-sm text-green-700">
                  <div>معرف المعاملة: TXN-2025-001</div>
                  <div>الوقت: {new Date().toLocaleString('ar-SA')}</div>
                  <div>الحالة: مكتملة</div>
                  <div>الطريقة: {paymentMethods.find(m => m.id === paymentMethod)?.name}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button className="px-6 py-3 bg-gray-200 text-gray-600 rounded-xl hover:bg-gray-300 transition-colors">
            العودة للتجربة
          </button>
          <div className="flex items-center space-x-4 space-x-reverse">
            <div className="text-sm text-gray-600">
              المعاملة آمنة ومحمية
            </div>
            <button
              disabled={paymentStatus !== 'completed'}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 space-x-reverse ${
                paymentStatus === 'completed'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <span>متابعة للتقييم</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Smart Contract Custodian Integration */}
      <div className="fixed bottom-6 left-6 bg-white rounded-2xl shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800">Smart Contract Custodian (Agent #2)</h4>
            <p className="text-xs text-gray-600">يدير حفظ المعاملات والأرباح</p>
          </div>
        </div>
      </div>

      {/* Performance Metrics Integration */}
      <div className="fixed bottom-6 right-6 bg-white rounded-2xl shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-medium text-gray-800">Performance Metrics (Agent #72)</h4>
            <p className="text-xs text-gray-600">يتتبع أداء الوكلاء والإيرادات</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorerJourneyStep3;