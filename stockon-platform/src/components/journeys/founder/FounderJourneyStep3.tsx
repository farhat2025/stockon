import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CreditCard, 
  FileText, 
  Shield, 
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  Download,
  Upload,
  Eye,
  PenTool,
  Building,
  Globe,
  Smartphone,
  Zap,
  Target,
  TrendingUp,
  Calendar,
  Lock,
  Unlock,
  Award,
  ArrowRight,
  Copy,
  ExternalLink,
  Settings,
  Bell
} from 'lucide-react';

// Mock contract and payment data
const projectDetails = {
  title: 'تطوير منصة تداول ذكية',
  description: 'منصة تداول آلية متطورة تستخدم الذكاء الاصطناعي لتحليل الأسواق وتنفيذ الصفقات',
  budget: 50000,
  timeline: '3 أشهر',
  category: 'FinTech',
  status: 'contracting',
  developer: 'أحمد محمد',
  developerRating: 4.8,
  escrowAmount: 50000,
  milestones: 3,
};

const contractTerms = {
  intellectualProperty: {
    ownership: 'مؤسس المشروع',
    licensing: 'حق الاستخدام للمطور للأغراض التعليمية',
    restrictions: 'لا يجوز استخدام الكود في مشاريع منافسة',
  },
  paymentTerms: {
    milestone1: { amount: 25000, percentage: 50, condition: 'توقيع العقد' },
    milestone2: { amount: 15000, percentage: 30, condition: 'تسليم النسخة التجريبية' },
    milestone3: { amount: 10000, percentage: 20, condition: 'التسليم النهائي' },
  },
  confidentiality: {
    duration: '5 سنوات',
    scope: 'جميع المعلومات التجارية والتقنية',
    penalties: 'غرامة 100,000$ في حالة الانتهاك',
  },
  liability: {
    limit: 'قيمة العقد',
    insurance: 'تأمين مهني 1,000,000$',
    warranty: 'ضمان 12 شهر على البرمجيات',
  },
};

const paymentMethods = [
  {
    id: 1,
    name: 'التحويل البنكي',
    description: 'تحويل مباشر إلى حساب المستفيد',
    fee: '25$',
    processing: '1-3 أيام عمل',
    minAmount: 1000,
    maxAmount: 1000000,
    available: true,
  },
  {
    id: 2,
    name: 'العملات الرقمية',
    description: 'دفع باستخدام Bitcoin أو Ethereum',
    fee: '10$',
    processing: 'فوري',
    minAmount: 500,
    maxAmount: 500000,
    available: true,
  },
  {
    id: 3,
    name: 'إيداع آمن (Escrow)',
    description: 'إيداع في حساب آمن حتى إتمام المشروع',
    fee: '2%',
    processing: 'فوري',
    minAmount: 5000,
    maxAmount: 1000000,
    available: true,
  },
];

const legalTemplates = [
  { name: 'عقد تطوير برمجيات - نسخة أساسية', type: 'software', lastModified: '2024-11-01' },
  { name: 'اتفاقية السرية - NDA', type: 'nda', lastModified: '2024-10-15' },
  { name: 'عقد الذكاء الاصطناعي - متقدم', type: 'ai_contract', lastModified: '2024-11-01' },
  { name: 'اتفاقية الترخيص', type: 'license', lastModified: '2024-10-20' },
];

const paymentSchedule = [
  { milestone: 'المرحلة الأولى', amount: 25000, percentage: 50, dueDate: '2024-11-15', status: 'pending' },
  { milestone: 'المرحلة الثانية', amount: 15000, percentage: 30, dueDate: '2024-12-30', status: 'scheduled' },
  { milestone: 'المرحلة الثالثة', amount: 10000, percentage: 20, dueDate: '2025-01-15', status: 'scheduled' },
];

// Supabase integration functions (to be implemented)
// const createContract = async (contractData) => {
//   const { data, error } = await supabase
//     .from('contracts')
//     .insert([contractData]);
// };

// const processPayment = async (paymentData) => {
//   const { data, error } = await supabase
//     .from('payments')
//     .insert([paymentData]);
// };

// const signContract = async (contractId, userId, signature) => {
//   const { data, error } = await supabase
//     .from('contract_signatures')
//     .insert({
//       contract_id: contractId,
//       user_id: userId,
//       signature_data: signature,
//       signed_at: new Date().toISOString()
//     });
// };

const FounderJourneyStep3: React.FC = () => {
  const [activeTab, setActiveTab] = useState('contract');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(3); // Default to escrow
  const [contractData, setContractData] = useState({
    terms: '',
    deliverables: '',
    timeline: '',
    budget: projectDetails.budget,
  });

  const handleContractGeneration = async () => {
    setIsLoading(true);
    try {
      // Mock contract generation
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // TODO: Implement Supabase integration
      // const contractId = await createContract({
      //   project_id: projectId,
      //   founder_id: user.id,
      //   developer_id: developerId,
      //   terms: contractData.terms,
      //   deliverables: contractData.deliverables,
      //   timeline: contractData.timeline,
      //   total_amount: projectDetails.budget,
      //   status: 'generated'
      // });
      
      alert('تم إنشاء العقد بنجاح!');
    } catch (error) {
      console.error('Error generating contract:', error);
      alert('حدث خطأ أثناء إنشاء العقد');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentProcessing = async () => {
    setIsLoading(true);
    try {
      // Mock payment processing
      await new Promise(resolve => setTimeout(resolve, 4000));
      
      // TODO: Implement Supabase integration
      // await processPayment({
      //   contract_id: contractId,
      //   amount: projectDetails.budget,
      //   method: selectedPaymentMethod,
      //   status: 'pending_verification'
      // });
      
      alert('تم إرسال طلب الدفع بنجاح! سيتم التحقق من المعاملة خلال 24 ساعة.');
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('حدث خطأ أثناء معالجة الدفع');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('تم نسخ النص إلى الحافظة');
  };

  const getMethodIcon = (methodName: string) => {
    if (methodName.includes('بنكي')) return <Building className="w-5 h-5" />;
    if (methodName.includes('رقمية')) return <Globe className="w-5 h-5" />;
    return <Shield className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl text-white">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">العقد والدفع</h1>
            <p className="text-gray-600">مراجعة العقد ومعالجة الدفع الآمن</p>
          </div>
        </div>
        
        {/* Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تقدم رحلة المؤسس</h3>
            <Badge variant="outline" className="text-amber-600 border-amber-600">
              المرحلة 3 من 5 - 60%
            </Badge>
          </div>
          <Progress value={60} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-amber-600">{projectDetails.budget}$</div>
              <div className="text-sm text-gray-600">الميزانية الإجمالية</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">50%</div>
              <div className="text-sm text-gray-600">الدفعة الأولى</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">3</div>
              <div className="text-sm text-gray-600">مراحل المشروع</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">آمن</div>
              <div className="text-sm text-gray-600">نظام الدفع</div>
            </div>
          </div>
        </div>
      </div>

      {/* Project Summary */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-600" />
            ملخص المشروع
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{projectDetails.title}</h3>
              <p className="text-gray-600 mb-4">{projectDetails.description}</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">الفئة:</span>
                  <Badge variant="outline">{projectDetails.category}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المدة:</span>
                  <span className="font-medium">{projectDetails.timeline}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الميزانية:</span>
                  <span className="font-bold text-green-600">{projectDetails.budget}$</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">المطور المختار</h4>
              <div className="flex items-center gap-3 p-4 border rounded-lg">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">{projectDetails.developer}</div>
                  <div className="text-sm text-gray-600">التقييم: {projectDetails.developerRating}/5</div>
                </div>
                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 ml-2" />
                  عرض الملف
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="contract" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            العقد القانوني
          </TabsTrigger>
          <TabsTrigger value="payment" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            طرق الدفع
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            جدول المدفوعات
          </TabsTrigger>
          <TabsTrigger value="legal" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            الحماية القانونية
          </TabsTrigger>
        </TabsList>

        {/* Contract Tab */}
        <TabsContent value="contract" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contract Editor */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PenTool className="w-5 h-5 text-blue-600" />
                  محرر العقد
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="terms">الشروط والأحكام</Label>
                  <Textarea
                    id="terms"
                    value={contractData.terms}
                    onChange={(e) => setContractData(prev => ({ ...prev, terms: e.target.value }))}
                    placeholder="أدخل الشروط والأحكام التفصيلية..."
                    rows={6}
                  />
                </div>
                <div>
                  <Label htmlFor="deliverables">المخرجات المطلوبة</Label>
                  <Textarea
                    id="deliverables"
                    value={contractData.deliverables}
                    onChange={(e) => setContractData(prev => ({ ...prev, deliverables: e.target.value }))}
                    placeholder="حدد المخرجات والمعالم الرئيسية..."
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="timeline">الجدول الزمني</Label>
                  <Textarea
                    id="timeline"
                    value={contractData.timeline}
                    onChange={(e) => setContractData(prev => ({ ...prev, timeline: e.target.value }))}
                    placeholder="حدد الجدول الزمني والتفاصيل..."
                    rows={3}
                  />
                </div>
                <Button 
                  onClick={handleContractGeneration}
                  disabled={isLoading || !contractData.terms}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Clock className="w-4 h-4 ml-2 animate-spin" />
                      جاري إنشاء العقد...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 ml-2" />
                      إنشاء العقد
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Contract Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-green-600" />
                  معاينة العقد
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-900">العقد جاهز للمراجعة</span>
                    </div>
                    <p className="text-sm text-green-700">
                      تم إنشاء العقد بنجاح. يرجى مراجعة التفاصيل والتوقيع عليه
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">المعلومات الأساسية</h4>
                      <div className="text-sm space-y-1">
                        <div>المشروع: {projectDetails.title}</div>
                        <div>المطور: {projectDetails.developer}</div>
                        <div>الميزانية: {projectDetails.budget}$</div>
                        <div>المدة: {projectDetails.timeline}</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">ملكية الملكية الفكرية</h4>
                      <div className="text-sm text-gray-600">
                        {contractTerms.intellectualProperty.ownership}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">شروط السرية</h4>
                      <div className="text-sm text-gray-600">
                        مدة: {contractTerms.confidentiality.duration}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">
                      <Download className="w-4 h-4 ml-2" />
                      تحميل PDF
                    </Button>
                    <Button className="flex-1">
                      <PenTool className="w-4 h-4 ml-2" />
                      توقيع إلكتروني
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Legal Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                قوالب قانونية جاهزة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {legalTemplates.map((template, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div>
                      <div className="font-medium">{template.name}</div>
                      <div className="text-sm text-gray-600">آخر تعديل: {template.lastModified}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Upload className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Methods Tab */}
        <TabsContent value="payment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                اختر طريقة الدفع
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div 
                    key={method.id} 
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedPaymentMethod === method.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedPaymentMethod(method.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          checked={selectedPaymentMethod === method.id}
                          onChange={() => setSelectedPaymentMethod(method.id)}
                          className="w-4 h-4 text-blue-600"
                        />
                        <div className="p-2 bg-gray-100 rounded-lg">
                          {getMethodIcon(method.name)}
                        </div>
                        <div>
                          <div className="font-medium">{method.name}</div>
                          <div className="text-sm text-gray-600">{method.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">الرسوم: {method.fee}</div>
                        <div className="text-sm text-gray-600">المعالجة: {method.processing}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payment Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  ملخص الدفع
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="font-medium">إجمالي المبلغ</span>
                    <span className="text-xl font-bold text-green-600">{projectDetails.budget}$</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>رسوم المعالجة</span>
                    <span className="text-orange-600">
                      {selectedPaymentMethod === 1 ? '25$' :
                       selectedPaymentMethod === 2 ? '10$' :
                       `${(projectDetails.budget * 0.02).toFixed(0)}$`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>الضريبة</span>
                    <span className="text-red-600">0$</span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold">المبلغ النهائي</span>
                      <span className="text-xl font-bold text-blue-600">
                        {projectDetails.budget + (selectedPaymentMethod === 1 ? 25 : selectedPaymentMethod === 2 ? 10 : projectDetails.budget * 0.02)}$
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                    ضمانات الأمان
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-green-600" />
                    <div>
                      <div className="font-medium">تشفير SSL</div>
                      <div className="text-sm text-gray-600">حماية 256-bit للمعاملات</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="font-medium">ضمان استرداد</div>
                      <div className="text-sm text-gray-600">استرداد كامل في حالة عدم التسليم</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-purple-600" />
                    <div>
                      <div className="font-medium">معتمد من FCA</div>
                      <div className="text-sm text-gray-600">مرخص من هيئة السلوك المالي</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-orange-600" />
                    <div>
                      <div className="font-medium">دعم 24/7</div>
                      <div className="text-sm text-gray-600">فريق دعم متخصص دائماً</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Action */}
          <Card>
            <CardContent className="pt-6">
              <Button 
                onClick={handlePaymentProcessing}
                disabled={isLoading}
                size="lg"
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Clock className="w-5 h-5 ml-2 animate-spin" />
                    جاري معالجة الدفع...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 ml-2" />
                    تأكيد ودفع {projectDetails.budget}$
                  </>
                )}
              </Button>
              <p className="text-center text-sm text-gray-600 mt-4">
                بالضغط على "تأكيد ودفع" أنت توافق على شروط الخدمة وسياسة الخصوصية
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Schedule Tab */}
        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-600" />
                جدول المدفوعات المرحلي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentSchedule.map((payment, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${
                        payment.status === 'pending' ? 'bg-yellow-100' :
                        payment.status === 'scheduled' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        <Clock className={`w-6 h-6 ${
                          payment.status === 'pending' ? 'text-yellow-600' :
                          payment.status === 'scheduled' ? 'text-blue-600' : 'text-green-600'
                        }`} />
                      </div>
                      <div>
                        <div className="font-medium">{payment.milestone}</div>
                        <div className="text-sm text-gray-600">تاريخ الاستحقاق: {payment.dueDate}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-gray-900">{payment.amount}$</div>
                      <div className="text-sm text-gray-600">{payment.percentage}% من الإجمالي</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Milestone Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                تفاصيل المعالم
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600 mb-2">المرحلة 1</div>
                  <h3 className="font-semibold mb-2">توقيع العقد</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    دفعة مقدمة لبدء العمل وتأكيد الجدية
                  </p>
                  <Badge className="bg-yellow-100 text-yellow-800">معلق</Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-2">المرحلة 2</div>
                  <h3 className="font-semibold mb-2">النسخة التجريبية</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    تسليم النسخة التجريبية للمراجعة والاختبار
                  </p>
                  <Badge variant="outline">مجدول</Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-2">المرحلة 3</div>
                  <h3 className="font-semibold mb-2">التسليم النهائي</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    تسليم النسخة النهائية مع جميع الملفات والتوثيق
                  </p>
                  <Badge variant="outline">مجدول</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Legal Protection Tab */}
        <TabsContent value="legal" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Intellectual Property */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-600" />
                  حماية الملكية الفكرية
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">الملكية</h4>
                  <p className="text-sm text-gray-600">{contractTerms.intellectualProperty.ownership}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">الترخيص</h4>
                  <p className="text-sm text-gray-600">{contractTerms.intellectualProperty.licensing}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">القيود</h4>
                  <p className="text-sm text-gray-600">{contractTerms.intellectualProperty.restrictions}</p>
                </div>
              </CardContent>
            </Card>

            {/* Liability Protection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-600" />
                  حماية المسؤولية
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">حد المسؤولية</h4>
                  <p className="text-sm text-gray-600">{contractTerms.liability.limit}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">التأمين المهني</h4>
                  <p className="text-sm text-gray-600">{contractTerms.liability.insurance}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">الضمان</h4>
                  <p className="text-sm text-gray-600">{contractTerms.liability.warranty}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Confidentiality Agreement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-orange-600" />
                اتفاقية السرية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <Clock className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">مدة السرية</h4>
                  <p className="text-sm text-gray-600">{contractTerms.confidentiality.duration}</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Eye className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">نطاق المعلومات</h4>
                  <p className="text-sm text-gray-600">{contractTerms.confidentiality.scope}</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">الجزاءات</h4>
                  <p className="text-sm text-gray-600">{contractTerms.confidentiality.penalties}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Legal Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                الدعم القانوني
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold">خدمات متاحة:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• مراجعة قانونية مجانية للعقود</li>
                    <li>• استشارة قانونية متخصصة</li>
                    <li>• خدمة الوساطة في النزاعات</li>
                    <li>• دعم في تطبيق البنود القانونية</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold">فريق الدعم:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• محامون متخصصون في التقنية</li>
                    <li>• خدمة عملاء قانونية 24/7</li>
                    <li>• شبكة من الخبراء المحليين</li>
                    <li>• فريق تسوية النزاعات</li>
                  </ul>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <Button variant="outline">
                  <Users className="w-4 h-4 ml-2" />
                  تواصل مع律师
                </Button>
                <Button variant="outline">
                  <Bell className="w-4 h-4 ml-2" />
                  اشترك في التنبيهات
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Navigation */}
      <div className="mt-8 flex justify-center gap-4">
        <Button variant="outline" size="lg">
          <ArrowRight className="w-4 h-4 ml-2" />
          العودة للتقييم
        </Button>
        <Button size="lg" className="px-8 bg-gradient-to-r from-amber-600 to-orange-600">
          <CheckCircle className="w-4 h-4 ml-2" />
          الانتقال للتطوير
        </Button>
      </div>
    </div>
  );
};

export default FounderJourneyStep3;