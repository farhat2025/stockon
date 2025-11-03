import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, 
  Upload, 
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye,
  Star,
  Award,
  Users,
  Calendar,
  DollarSign,
  Target,
  Code,
  Send,
  MessageSquare,
  Download,
  Play,
  Pause,
  RotateCcw,
  Settings,
  Shield,
  Zap,
  Globe,
  Smartphone,
  Brain,
  BookOpen,
  Briefcase,
  TrendingUp,
  ArrowRight,
  Plus,
  Minus,
  X,
  Save,
  Share2,
  Camera,
  Paperclip,
  CheckCircle2
} from 'lucide-react';

// Mock application data
const applicationStatus = {
  step: 2,
  totalSteps: 6,
  applicationProgress: 33,
  bountyId: 1,
  status: 'in_progress',
  deadline: '2024-12-20',
  timeRemaining: '18 يوم متبقي',
};

const bountyDetails = {
  title: 'تطوير منصة تداول ذكية',
  company: 'STOCKON Technologies',
  budget: 15000,
  duration: '6-8 أسابيع',
  difficulty: 'Expert',
  urgency: 'high',
  proposals: 23,
  deadline: '2024-12-20',
  skills: ['React.js', 'Node.js', 'Python', 'Machine Learning', 'PostgreSQL'],
  experience: '5+ years',
  description: 'منصة تداول آلية متطورة تستخدم الذكاء الاصطناعي لتحليل الأسواق وتنفيذ الصفقات بشكل آلي',
};

const requirements = [
  {
    id: 1,
    title: 'خبرة في React.js',
    description: 'معرفة متقدمة في React.js وإدارة الحالة',
    required: true,
    weight: 25,
    userLevel: 'expert',
  },
  {
    id: 2,
    title: 'خبرة في Node.js',
    description: 'خبرة في تطوير APIs وخدمات الويب',
    required: true,
    weight: 20,
    userLevel: 'advanced',
  },
  {
    id: 3,
    title: 'معرفة Machine Learning',
    description: 'فهم أساسي لخوارزميات التعلم الآلي',
    required: false,
    weight: 15,
    userLevel: 'intermediate',
  },
  {
    id: 4,
    title: 'خبرة في PostgreSQL',
    description: 'تصميم وإدارة قواعد البيانات',
    required: true,
    weight: 20,
    userLevel: 'advanced',
  },
  {
    id: 5,
    title: 'فهم التداول',
    description: 'معرفة بمبادئ الأسواق المالية',
    required: false,
    weight: 10,
    userLevel: 'beginner',
  },
];

const applicationTemplate = {
  introduction: '',
  technicalApproach: '',
  timeline: '',
  challenges: '',
  portfolio: '',
  pricing: '',
  availability: '',
  questions: '',
};

const portfolioItems = [
  {
    id: 1,
    title: 'منصة تداول ذكية',
    description: 'تطبيق ويب للتداول الآلي باستخدام الذكاء الاصطناعي',
    technologies: ['React', 'Node.js', 'Python', 'PostgreSQL'],
    url: 'https://demo1.com',
    github: 'https://github.com/user/project1',
    image: '/api/placeholder/400/240',
  },
  {
    id: 2,
    title: 'نظام إدارة المحتوى',
    description: 'CMS متقدم للمؤسسات الإعلامية',
    technologies: ['Vue.js', 'Laravel', 'MySQL'],
    url: 'https://demo2.com',
    github: 'https://github.com/user/project2',
    image: '/api/placeholder/400/240',
  },
];

const questions = [
  {
    id: 1,
    question: 'ما هي التحديات المتوقعة في هذا المشروع وكيف ستتعامل معها؟',
    required: true,
    answer: '',
  },
  {
    id: 2,
    question: 'كيف ستضمن جودة الكود والأمان في التطبيق؟',
    required: true,
    answer: '',
  },
  {
    id: 3,
    question: 'هل يمكنك العمل ضمن فريق متعدد التخصصات؟',
    required: false,
    answer: '',
  },
  {
    id: 4,
    question: 'ما هي أدوات التطوير والاختبار التي تفضل استخدامها؟',
    required: false,
    answer: '',
  },
];

// Supabase integration functions (to be implemented)
// const submitApplication = async (applicationData) => {
//   const { data, error } = await supabase
//     .from('bounty_applications')
//     .insert([applicationData]);
// };

// const uploadAttachment = async (file, applicationId) => {
//   const fileExt = file.name.split('.').pop();
//   const fileName = `${user.id}/applications/${applicationId}/${Date.now()}.${fileExt}`;
  
//   const { data, error } = await supabase.storage
//     .from('application-attachments')
//     .upload(fileName, file);
// };

// const saveDraft = async (draftData) => {
//   const { data, error } = await supabase
//     .from('application_drafts')
//     .upsert({
//       user_id: user.id,
//       bounty_id: bountyId,
//       draft_data: draftData,
//       updated_at: new Date().toISOString()
//     });
// };

const DeveloperJourneyStep3: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [applicationData, setApplicationData] = useState(applicationTemplate);
  const [selectedPortfolio, setSelectedPortfolio] = useState<number[]>([]);
  const [answers, setAnswers] = useState(questions);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const handleInputChange = (field, value) => {
    setApplicationData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => 
      prev.map(q => 
        q.id === questionId 
          ? { ...q, answer: value }
          : q
      )
    );
  };

  const handlePortfolioToggle = (itemId) => {
    setSelectedPortfolio(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const calculateRequirementScore = () => {
    let totalScore = 0;
    let maxScore = 0;
    
    requirements.forEach(req => {
      maxScore += req.weight;
      const userLevelScore = {
        beginner: 25,
        intermediate: 50,
        advanced: 75,
        expert: 100
      }[req.userLevel] || 0;
      
      totalScore += (userLevelScore * req.weight) / 100;
    });
    
    return Math.round((totalScore / maxScore) * 100);
  };

  const handleSaveDraft = async () => {
    setIsLoading(true);
    try {
      // Mock save process
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // TODO: Implement Supabase integration
      // await saveDraft({
      //   ...applicationData,
      //   selectedPortfolio,
      //   answers,
      //   attachments
      // });
      
      alert('تم حفظ المسودة بنجاح!');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('حدث خطأ أثناء حفظ المسودة');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitApplication = async () => {
    setIsLoading(true);
    try {
      // Mock submission
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // TODO: Implement Supabase integration
      // await submitApplication({
      //   bounty_id: bountyId,
      //   application_data: {
      //     ...applicationData,
      //     selectedPortfolio,
      //     answers,
      //     attachments
      //   },
      //   status: 'submitted',
      //   submitted_at: new Date().toISOString()
      // });
      
      alert('تم إرسال طلب التقديم بنجاح! ستتلقى رد خلال 24-48 ساعة.');
    } catch (error) {
      console.error('Error submitting application:', error);
      alert('حدث خطأ أثناء إرسال الطلب');
    } finally {
      setIsLoading(false);
    }
  };

  const isApplicationComplete = () => {
    const requiredFields = ['introduction', 'technicalApproach', 'timeline', 'challenges'];
    const hasRequiredAnswers = answers
      .filter(q => q.required)
      .every(q => q.answer.trim() !== '');
    
    return requiredFields.every(field => applicationData[field].trim() !== '') && hasRequiredAnswers;
  };

  const getRequirementStatus = (requirement) => {
    const userLevelScore = {
      beginner: 25,
      intermediate: 50,
      advanced: 75,
      expert: 100
    }[requirement.userLevel] || 0;
    
    const requiredScore = requirement.required ? 75 : 50;
    
    if (userLevelScore >= requiredScore) return 'excellent';
    if (userLevelScore >= 50) return 'good';
    return 'needs_improvement';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'needs_improvement': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'excellent': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'good': return <Star className="w-5 h-5 text-blue-600" />;
      case 'needs_improvement': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default: return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-teal-600 to-cyan-600 rounded-xl text-white">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">تقديم طلب المهمة</h1>
            <p className="text-gray-600">قدم طلبك للحصول على {bountyDetails.title}</p>
          </div>
        </div>
        
        {/* Application Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تقدم تقديم الطلب</h3>
            <Badge variant="outline" className="text-teal-600 border-teal-600">
              المرحلة {applicationStatus.step} من {applicationStatus.totalSteps} - {applicationStatus.applicationProgress}%
            </Badge>
          </div>
          <Progress value={applicationStatus.applicationProgress} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-teal-600">{applicationStatus.timeRemaining}</div>
              <div className="text-sm text-gray-600">الوقت المتبقي</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{bountyDetails.proposals}</div>
              <div className="text-sm text-gray-600">إجمالي المتقدمين</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{calculateRequirementScore()}%</div>
              <div className="text-sm text-gray-600">مطابقة المتطلبات</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{isApplicationComplete() ? '100' : '65'}%</div>
              <div className="text-sm text-gray-600">إكمال الطلب</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bounty Overview */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-teal-600" />
            تفاصيل المهمة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{bountyDetails.title}</h3>
              <p className="text-gray-600 mb-4">{bountyDetails.description}</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">الشركة:</span>
                  <span className="font-medium">{bountyDetails.company}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المكافأة:</span>
                  <span className="font-bold text-green-600">{bountyDetails.budget.toLocaleString()}$</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المدة:</span>
                  <span className="font-medium">{bountyDetails.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الموعد النهائي:</span>
                  <span className="font-medium text-orange-600">{applicationStatus.deadline}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">المهارات المطلوبة</h4>
              <div className="flex flex-wrap gap-2">
                {bountyDetails.skills.map((skill, index) => (
                  <Badge key={index} variant="outline">{skill}</Badge>
                ))}
              </div>
              <div className="mt-4">
                <h4 className="font-semibold text-gray-900 mb-2">مستوى الخبرة</h4>
                <Badge className="bg-red-100 text-red-800">{bountyDetails.experience}</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="proposal" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            اقتراح المشروع
          </TabsTrigger>
          <TabsTrigger value="portfolio" className="flex items-center gap-2">
            <Award className="w-4 h-4" />
            معرض الأعمال
          </TabsTrigger>
          <TabsTrigger value="questions" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            الإجابة على الأسئلة
          </TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            مراجعة وإرسال
          </TabsTrigger>
        </TabsList>

        {/* Requirements Analysis Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                تحليل المتطلبات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {requirements.map((req) => (
                  <div key={req.id} className={`p-4 border rounded-lg ${getStatusColor(getRequirementStatus(req))}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(getRequirementStatus(req))}
                        <div>
                          <h4 className="font-medium">{req.title}</h4>
                          <p className="text-sm text-gray-600">{req.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          مستوىك: <span className="capitalize">{req.userLevel}</span>
                        </div>
                        <div className="text-xs text-gray-500">الوزن: {req.weight}%</div>
                      </div>
                    </div>
                    {req.required && (
                      <Badge className="bg-red-100 text-red-800 text-xs">مطلوب</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Matching Score */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  {calculateRequirementScore()}%
                </div>
                <div className="text-lg text-gray-600 mb-4">مطابقة المتطلبات</div>
                <Progress value={calculateRequirementScore()} className="mb-4" />
                <p className="text-sm text-gray-600">
                  {calculateRequirementScore() >= 80 ? 'ممتاز! ملفك الشخصي مطابق تماماً للمتطلبات' :
                   calculateRequirementScore() >= 60 ? 'جيد! لديك معظم المهارات المطلوبة' :
                   'يحتاج تحسين! قد تحتاج لإبراز خبراتك بشكل أفضل'}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Proposal Tab */}
        <TabsContent value="proposal" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                اقتراح المشروع
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="introduction">مقدمة شخصية *</Label>
                <Textarea
                  id="introduction"
                  value={applicationData.introduction}
                  onChange={(e) => handleInputChange('introduction', e.target.value)}
                  placeholder="اكتب مقدمة قصيرة عن خبراتك ومهاراتك..."
                  rows={4}
                />
                <p className="text-sm text-gray-600 mt-1">
                  اختر 2-3 نقاط قوة رئيسية تميزك
                </p>
              </div>

              <div>
                <Label htmlFor="technicalApproach">النهج التقني *</Label>
                <Textarea
                  id="technicalApproach"
                  value={applicationData.technicalApproach}
                  onChange={(e) => handleInputChange('technicalApproach', e.target.value)}
                  placeholder="اشرح كيف ستتعامل مع المشروع تقنياً..."
                  rows={6}
                />
                <p className="text-sm text-gray-600 mt-1">
                  ادرس المتطلبات بعناية واشرح الحلول المقترحة
                </p>
              </div>

              <div>
                <Label htmlFor="timeline">الجدول الزمني *</Label>
                <Textarea
                  id="timeline"
                  value={applicationData.timeline}
                  onChange={(e) => handleInputChange('timeline', e.target.value)}
                  placeholder="حدد المراحل والجدول الزمني للمشروع..."
                  rows={4}
                />
                <p className="text-sm text-gray-600 mt-1">
                  قسم المشروع إلى مراحل مع تواريخ تقديرية
                </p>
              </div>

              <div>
                <Label htmlFor="challenges">التحديات والحلول *</Label>
                <Textarea
                  id="challenges"
                  value={applicationData.challenges}
                  onChange={(e) => handleInputChange('challenges', e.target.value)}
                  placeholder="حدد التحديات المحتملة وحلولك لها..."
                  rows={4}
                />
                <p className="text-sm text-gray-600 mt-1">
                  أظهر تفكيرك النقدي وقدرتك على حل المشاكل
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pricing">التسعير المقترح</Label>
                  <Input
                    id="pricing"
                    value={applicationData.pricing}
                    onChange={(e) => handleInputChange('pricing', e.target.value)}
                    placeholder="مثال: 12,000$ إجمالي"
                  />
                </div>
                <div>
                  <Label htmlFor="availability">التوفر</Label>
                  <Select onValueChange={(value) => handleInputChange('availability', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر توفرك" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_time">دوام كامل (40 ساعة/أسبوع)</SelectItem>
                      <SelectItem value="part_time">دوام جزئي (20 ساعة/أسبوع)</SelectItem>
                      <SelectItem value="flexible">مرن (حسب الحاجة)</SelectItem>
                      <SelectItem value="after_hours">خارج أوقات العمل</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Portfolio Tab */}
        <TabsContent value="portfolio" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                معرض الأعمال ذات الصلة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolioItems.map((item) => (
                  <div key={item.id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-video bg-gray-200 relative">
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2">
                        <input 
                          type="checkbox"
                          checked={selectedPortfolio.includes(item.id)}
                          onChange={() => handlePortfolioToggle(item.id)}
                          className="w-4 h-4 text-purple-600 rounded"
                        />
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <h3 className="font-semibold text-lg">{item.title}</h3>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {item.technologies.map((tech, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Eye className="w-4 h-4 ml-2" />
                          عرض
                        </Button>
                        <Button variant="outline" size="sm">
                          <Globe className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Code className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6">
                <Button variant="outline" className="w-full">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة مشروع من معرض الأعمال
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-green-600" />
                معلومات إضافية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="portfolio">ملاحظات حول معرض الأعمال</Label>
                <Textarea
                  id="portfolio"
                  value={applicationData.portfolio}
                  onChange={(e) => handleInputChange('portfolio', e.target.value)}
                  placeholder="اشرح كيف تتعلق أعمالك بالمشروع المطلوب..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Questions Tab */}
        <TabsContent value="questions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-orange-600" />
                إجابة الأسئلة
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {questions.map((question) => (
                <div key={question.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-base font-medium">
                      {question.question}
                    </Label>
                    {question.required && (
                      <Badge className="bg-red-100 text-red-800 text-xs">مطلوب</Badge>
                    )}
                  </div>
                  <Textarea
                    value={question.answer}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    placeholder="اكتب إجابتك هنا..."
                    rows={4}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Additional Questions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                أسئلة إضافية (اختيارية)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button variant="outline" className="w-full">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة سؤال
                </Button>
                <p className="text-sm text-gray-600 text-center">
                  هل لديك أسئلة إضافية عن المشروع؟ يمكن إضافتها هنا
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-purple-600" />
                مراجعة الطلب
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{calculateRequirementScore()}%</div>
                    <div className="text-sm text-gray-600">مطابقة المتطلبات</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{selectedPortfolio.length}</div>
                    <div className="text-sm text-gray-600">أعمال مختارة</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {answers.filter(q => q.answer.trim() !== '').length}/{answers.length}
                    </div>
                    <div className="text-sm text-gray-600">أسئلة مجاب عليها</div>
                  </div>
                </div>

                {/* File Attachments */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">الملفات المرفقة</h3>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">اسحب وأفلت الملفات هنا أو</p>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <Button variant="outline" onClick={() => document.getElementById('file-upload')?.click()}>
                      <Upload className="w-4 h-4 ml-2" />
                      اختيار ملفات
                    </Button>
                    <p className="text-xs text-gray-500 mt-2">
                      PDF, DOC, ZIP - الحد الأقصى 10MB لكل ملف
                    </p>
                    
                    {attachments.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {attachments.map((file, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                            <span className="text-sm">{file.name}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAttachment(index)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Application Preview */}
                <div className="border rounded-lg p-6 bg-gray-50">
                  <h3 className="font-semibold text-gray-900 mb-4">معاينة الطلب</h3>
                  <div className="space-y-4 text-sm">
                    <div>
                      <h4 className="font-medium">مقدمة شخصية:</h4>
                      <p className="text-gray-600">{applicationData.introduction || 'لم يتم الإدخال بعد'}</p>
                    </div>
                    <div>
                      <h4 className="font-medium">النهج التقني:</h4>
                      <p className="text-gray-600">{applicationData.technicalApproach || 'لم يتم الإدخال بعد'}</p>
                    </div>
                    <div>
                      <h4 className="font-medium">الجدول الزمني:</h4>
                      <p className="text-gray-600">{applicationData.timeline || 'لم يتم الإدخال بعد'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Final Actions */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <Button 
                  variant="outline" 
                  onClick={handleSaveDraft}
                  disabled={isLoading}
                  className="flex-1"
                >
                  {isLoading ? (
                    <RotateCcw className="w-4 h-4 ml-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 ml-2" />
                  )}
                  حفظ مسودة
                </Button>
                <Button 
                  onClick={handleSubmitApplication}
                  disabled={!isApplicationComplete() || isLoading}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600"
                >
                  {isLoading ? (
                    <>
                      <RotateCcw className="w-4 h-4 ml-2 animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 ml-2" />
                      إرسال الطلب
                    </>
                  )}
                </Button>
              </div>
              
              {!isApplicationComplete() && (
                <p className="text-center text-sm text-red-600 mt-4">
                  يرجى إكمال جميع الحقول المطلوبة قبل الإرسال
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeveloperJourneyStep3;