import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  Shield, 
  FileText, 
  Camera, 
  Upload, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  TrendingUp,
  Users,
  Globe,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  GraduationCap,
  Banknote,
  Award,
  Clock,
  Eye,
  EyeOff,
  UserCheck
} from 'lucide-react';

// Mock data for KYC verification status
const kycRequirements = [
  { id: 1, requirement: 'وثيقة الهوية', status: 'pending', icon: Shield },
  { id: 2, requirement: 'إثبات العنوان', status: 'verified', icon: MapPin },
  { id: 3, requirement: 'كشف حساب بنكي', status: 'verified', icon: Banknote },
  { id: 4, requirement: 'شهادة الدخل', status: 'pending', icon: FileText },
  { id: 5, requirement: 'مراجعة المخاطر', status: 'in_review', icon: Eye },
];

// Investor types and risk profiles
const investorTypes = [
  { value: 'individual', label: 'مستثمر فردي', description: 'فرد يستثمر بأمواله الشخصية' },
  { value: 'institutional', label: 'مستثمر مؤسسي', description: 'مؤسسة أو صندوق استثماري' },
  { value: 'family_office', label: 'مكتب عائلي', description: 'إدارة ثروات عائلية' },
  { value: 'hedge_fund', label: 'صندوق تحوط', description: 'صندوق استثماري متقدم' },
];

const riskProfiles = [
  { value: 'conservative', label: 'محافظ', description: 'استثمار آمن بعوائد مستقرة' },
  { value: 'moderate', label: 'متوسط', description: 'توازن بين المخاطر والعوائد' },
  { value: 'aggressive', label: 'مغامر', description: 'استثمار عالي المخاطر بعوائد عالية' },
];

const investmentRanges = [
  { value: '10k-50k', label: '10,000$ - 50,000$', range: '10k-50k' },
  { value: '50k-100k', label: '50,000$ - 100,000$', range: '50k-100k' },
  { value: '100k-500k', label: '100,000$ - 500,000$', range: '100k-500k' },
  { value: '500k-1m', label: '500,000$ - 1,000,000$', range: '500k-1m' },
  { value: '1m+', label: '1,000,000$+', range: '1m+' },
];

// Supabase integration functions (to be implemented)
// const createInvestorProfile = async (profileData) => {
//   const { data, error } = await supabase
//     .from('investor_profiles')
//     .insert([profileData]);
// };

// const uploadDocument = async (file, documentType) => {
//   const fileExt = file.name.split('.').pop();
//   const fileName = `${user.id}/${documentType}/${Date.now()}.${fileExt}`;
  
//   const { data, error } = await supabase.storage
//     .from('kyc-documents')
//     .upload(fileName, file);
    
//   if (!error) {
//     await supabase
//       .from('kyc_documents')
//       .insert({
//         investor_id: user.id,
//         document_type: documentType,
//         file_path: fileName,
//         status: 'pending_review'
//       });
//   }
// };

const InvestorJourneyStep1: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [profileData, setProfileData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    nationality: '',
    country: '',
    city: '',
    address: '',
    postalCode: '',
    
    // Professional Information
    investorType: '',
    riskProfile: '',
    investmentExperience: '',
    investmentRange: '',
    primaryIndustry: '',
    companyName: '',
    jobTitle: '',
    
    // Financial Information
    netWorth: '',
    annualIncome: '',
    liquidAssets: '',
    investmentObjectives: '',
    
    // Preferences
    preferredSectors: [],
    preferredRegions: [],
    communicationPreferences: {
      email: true,
      sms: false,
      push: true
    },
    
    // Agreements
    termsAccepted: false,
    privacyAccepted: false,
    newsletterSubscribed: false,
  });

  const [kycData, setKycData] = useState({
    documents: {
      idDocument: null,
      addressProof: null,
      bankStatement: null,
      incomeProof: null,
    },
    verificationStatus: 'incomplete',
    verificationLevel: 'basic',
  });

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedInputChange = (parent, field, value) => {
    setProfileData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleDocumentUpload = (documentType, file) => {
    setKycData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [documentType]: file
      }
    }));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // TODO: Implement Supabase integration
      // const { data: profile, error: profileError } = await supabase
      //   .from('investor_profiles')
      //   .insert([profileData]);
      
      alert('تم إنشاء ملفك الشخصي بنجاح! يرجى انتظار مراجعة الوثائق.');
    } catch (error) {
      console.error('Error creating profile:', error);
      alert('حدث خطأ أثناء إنشاء الملف الشخصي');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateProgress = () => {
    const requiredFields = [
      'firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'nationality',
      'investorType', 'riskProfile', 'investmentExperience', 'netWorth', 'annualIncome'
    ];
    const completedFields = requiredFields.filter(field => profileData[field]).length;
    return Math.round((completedFields / requiredFields.length) * 100);
  };

  const calculateKycProgress = () => {
    const requiredDocs = ['idDocument', 'addressProof', 'bankStatement', 'incomeProof'];
    const completedDocs = requiredDocs.filter(doc => kycData.documents[doc]).length;
    return Math.round((completedDocs / requiredDocs.length) * 100);
  };

  const isFormValid = () => {
    const required = [
      profileData.firstName, profileData.lastName, profileData.email,
      profileData.investorType, profileData.riskProfile
    ];
    return required.every(field => field && field.trim() !== '');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white">
            <UserCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إنشاء ملف المستثمر</h1>
            <p className="text-gray-600">قم بإكمال ملفك الشخصي وخضوع فحص الهوية</p>
          </div>
        </div>
        
        {/* Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تقدم رحلة المستثمر</h3>
            <Badge variant="outline" className="text-blue-600 border-blue-600">
              المرحلة 1 من 6 - {calculateProgress()}%
            </Badge>
          </div>
          <Progress value={calculateProgress()} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{calculateProgress()}%</div>
              <div className="text-sm text-gray-600">الملف الشخصي</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-indigo-600">{calculateKycProgress()}%</div>
              <div className="text-sm text-gray-600">فحص الهوية</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">5/5</div>
              <div className="text-sm text-gray-600">الوثائق المطلوبة</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">24-48</div>
              <div className="text-sm text-gray-600">ساعة للمراجعة</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                الملف الشخصي
              </TabsTrigger>
              <TabsTrigger value="financial" className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                المعلومات المالية
              </TabsTrigger>
              <TabsTrigger value="kyc" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                فحص الهوية
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-600" />
                    المعلومات الشخصية
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">الاسم الأول *</Label>
                      <Input
                        id="firstName"
                        value={profileData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        placeholder="أدخل اسمك الأول"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">اسم العائلة *</Label>
                      <Input
                        id="lastName"
                        value={profileData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        placeholder="أدخل اسم العائلة"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">البريد الإلكتروني *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="example@email.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">رقم الهاتف *</Label>
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="+966501234567"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="dateOfBirth">تاريخ الميلاد *</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="nationality">الجنسية *</Label>
                      <Select onValueChange={(value) => handleInputChange('nationality', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الجنسية" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sa">السعودية</SelectItem>
                          <SelectItem value="ae">الإمارات</SelectItem>
                          <SelectItem value="kw">الكويت</SelectItem>
                          <SelectItem value="qa">قطر</SelectItem>
                          <SelectItem value="bh">البحرين</SelectItem>
                          <SelectItem value="om">عمان</SelectItem>
                          <SelectItem value="other">أخرى</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address">العنوان الكامل</Label>
                    <Textarea
                      id="address"
                      value={profileData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="أدخل عنوانك الكامل"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Professional Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-indigo-600" />
                    المعلومات المهنية
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="investorType">نوع المستثمر *</Label>
                    <Select onValueChange={(value) => handleInputChange('investorType', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نوع المستثمر" />
                      </SelectTrigger>
                      <SelectContent>
                        {investorTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex flex-col">
                              <span className="font-medium">{type.label}</span>
                              <span className="text-sm text-gray-500">{type.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="companyName">اسم الشركة/المؤسسة</Label>
                    <Input
                      id="companyName"
                      value={profileData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      placeholder="أدخل اسم شركتك"
                    />
                  </div>

                  <div>
                    <Label htmlFor="jobTitle">المسمى الوظيفي</Label>
                    <Input
                      id="jobTitle"
                      value={profileData.jobTitle}
                      onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                      placeholder="مثال: مدير الاستثمار، رائد أعمال"
                    />
                  </div>

                  <div>
                    <Label htmlFor="investmentExperience">سنوات الخبرة في الاستثمار</Label>
                    <Select onValueChange={(value) => handleInputChange('investmentExperience', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر سنوات الخبرة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-1">أقل من سنة</SelectItem>
                        <SelectItem value="1-3">1-3 سنوات</SelectItem>
                        <SelectItem value="3-5">3-5 سنوات</SelectItem>
                        <SelectItem value="5-10">5-10 سنوات</SelectItem>
                        <SelectItem value="10+">أكثر من 10 سنوات</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Financial Tab */}
            <TabsContent value="financial" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    الوضع المالي
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="netWorth">صافي الثروة (دولار أمريكي)</Label>
                    <Select onValueChange={(value) => handleInputChange('netWorth', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نطاق صافي الثروة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="100k-500k">100,000$ - 500,000$</SelectItem>
                        <SelectItem value="500k-1m">500,000$ - 1,000,000$</SelectItem>
                        <SelectItem value="1m-5m">1,000,000$ - 5,000,000$</SelectItem>
                        <SelectItem value="5m-10m">5,000,000$ - 10,000,000$</SelectItem>
                        <SelectItem value="10m+">أكثر من 10,000,000$</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="annualIncome">الدخل السنوي (دولار أمريكي)</Label>
                    <Select onValueChange={(value) => handleInputChange('annualIncome', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نطاق الدخل السنوي" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="50k-100k">50,000$ - 100,000$</SelectItem>
                        <SelectItem value="100k-250k">100,000$ - 250,000$</SelectItem>
                        <SelectItem value="250k-500k">250,000$ - 500,000$</SelectItem>
                        <SelectItem value="500k+">أكثر من 500,000$</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="liquidAssets">الأصول السائلة المتاحة</Label>
                    <Select onValueChange={(value) => handleInputChange('liquidAssets', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نطاق الأصول السائلة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10k-50k">10,000$ - 50,000$</SelectItem>
                        <SelectItem value="50k-100k">50,000$ - 100,000$</SelectItem>
                        <SelectItem value="100k-500k">100,000$ - 500,000$</SelectItem>
                        <SelectItem value="500k+">أكثر من 500,000$</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="investmentRange">نطاق الاستثمار المخطط</Label>
                    <Select onValueChange={(value) => handleInputChange('investmentRange', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نطاق الاستثمار" />
                      </SelectTrigger>
                      <SelectContent>
                        {investmentRanges.map(range => (
                          <SelectItem key={range.value} value={range.range}>
                            {range.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="riskProfile">ملف المخاطر *</Label>
                    <Select onValueChange={(value) => handleInputChange('riskProfile', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر ملف المخاطر" />
                      </SelectTrigger>
                      <SelectContent>
                        {riskProfiles.map(profile => (
                          <SelectItem key={profile.value} value={profile.value}>
                            <div className="flex flex-col">
                              <span className="font-medium">{profile.label}</span>
                              <span className="text-sm text-gray-500">{profile.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Investment Objectives */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                    أهداف الاستثمار
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="investmentObjectives">أهدافك الاستثمارية</Label>
                    <Textarea
                      id="investmentObjectives"
                      value={profileData.investmentObjectives}
                      onChange={(e) => handleInputChange('investmentObjectives', e.target.value)}
                      placeholder="اشرح أهدافك الاستثمارية وتوقعاتك"
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* KYC Tab */}
            <TabsContent value="kyc" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-600" />
                    فحص الهوية والامتثال
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="text-6xl mb-4">🔒</div>
                      <h3 className="text-xl font-semibold mb-2">حماية بياناتك أولويتنا</h3>
                      <p className="text-gray-600">
                        نستخدم أحدث تقنيات التشفير لحماية معلوماتك الشخصية والمالية
                      </p>
                    </div>

                    {/* Document Upload Requirements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {kycRequirements.map((req) => (
                        <div key={req.id} className="border rounded-lg p-4">
                          <div className="flex items-center gap-3 mb-3">
                            <req.icon className="w-6 h-6 text-blue-600" />
                            <div>
                              <h4 className="font-semibold">{req.requirement}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge 
                                  variant={
                                    req.status === 'verified' ? 'default' :
                                    req.status === 'in_review' ? 'secondary' :
                                    'outline'
                                  }
                                  className={
                                    req.status === 'verified' ? 'bg-green-600' :
                                    req.status === 'in_review' ? 'bg-yellow-600' :
                                    ''
                                  }
                                >
                                  {req.status === 'verified' ? 'مكتمل' :
                                   req.status === 'in_review' ? 'قيد المراجعة' :
                                   'معلق'}
                                </Badge>
                                {req.status === 'pending' && (
                                  <Button size="sm" variant="outline">
                                    <Upload className="w-4 h-4 ml-2" />
                                    رفع
                                  </Button>
                                )}
                                {req.status === 'verified' && (
                                  <CheckCircle className="w-5 h-5 text-green-600" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Upload Instructions */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-blue-900 mb-2">تعليمات رفع الوثائق</h4>
                      <ul className="text-sm text-blue-800 space-y-1">
                        <li>• تأكد من وضوح جميع النصوص في الوثائق</li>
                        <li>• الصيغ المقبولة: PDF, JPG, PNG</li>
                        <li>• الحد الأقصى لحجم الملف: 10MB</li>
                        <li>• يجب أن تكون الوثائق سارية المفعول</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Agreements */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gray-600" />
                    الموافقات والشروط
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="terms"
                        checked={profileData.termsAccepted}
                        onCheckedChange={(checked) => handleInputChange('termsAccepted', checked)}
                      />
                      <Label htmlFor="terms" className="text-sm">
                        أوافق على <a href="#" className="text-blue-600 hover:underline">الشروط والأحكام</a> 
                        و<a href="#" className="text-blue-600 hover:underline">سياسة الخصوصية</a>
                      </Label>
                    </div>
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="privacy"
                        checked={profileData.privacyAccepted}
                        onCheckedChange={(checked) => handleInputChange('privacyAccepted', checked)}
                      />
                      <Label htmlFor="privacy" className="text-sm">
                        أوافق على معالجة بياناتي الشخصية وفقاً لسياسة الخصوصية
                      </Label>
                    </div>
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="newsletter"
                        checked={profileData.newsletterSubscribed}
                        onCheckedChange={(checked) => handleInputChange('newsletterSubscribed', checked)}
                      />
                      <Label htmlFor="newsletter" className="text-sm">
                        أريد تلقي النشرة الإخبارية والتحديثات
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Submit Button */}
          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid() || isLoading}
              size="lg"
              className="px-8"
            >
              {isLoading ? (
                <>
                  <Clock className="w-5 h-5 ml-2 animate-spin" />
                  جاري المعالجة...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 ml-2" />
                  إرسال لل مراجعة
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">حالة التحقق</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>الملف الشخصي</span>
                  <span>{calculateProgress()}%</span>
                </div>
                <Progress value={calculateProgress()} />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>فحص الهوية</span>
                  <span>{calculateKycProgress()}%</span>
                </div>
                <Progress value={calculateKycProgress()} />
              </div>
              
              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">الخطوات التالية</h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    مراجعة الوثائق (24-48 ساعة)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                    تفعيل الحساب
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                    بدء الاستثمار
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Help Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">تحتاج مساعدة؟</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Phone className="w-4 h-4 ml-2" />
                اتصال مباشر
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Mail className="w-4 h-4 ml-2" />
                إرسال رسالة
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <FileText className="w-4 h-4 ml-2" />
                الأسئلة الشائعة
              </Button>
            </CardContent>
          </Card>

          {/* Security Badge */}
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardContent className="pt-6">
              <div className="text-center">
                <Shield className="w-12 h-12 text-green-600 mx-auto mb-3" />
                <h4 className="font-semibold text-green-900 mb-2">حماية متقدمة</h4>
                <p className="text-sm text-green-700">
                  بياناتك محمية بتشفير من الدرجة المصرفية
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InvestorJourneyStep1;