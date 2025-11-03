import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase,
  GraduationCap,
  Code,
  Globe,
  Award,
  Star,
  Upload,
  Eye,
  CheckCircle,
  AlertCircle,
  Settings,
  Shield,
  Camera,
  Github,
  Linkedin,
  Twitter,
  Plus,
  Minus,
  X,
  Save,
  FileText,
  Users,
  Calendar,
  Clock,
  ExternalLink
} from 'lucide-react';

// Mock developer profile data
const profileCompleteness = {
  personal: 100,
  professional: 85,
  skills: 90,
  portfolio: 75,
  verification: 60,
  overall: 82,
};

const skills = [
  { name: 'React.js', level: 95, category: 'Frontend' },
  { name: 'TypeScript', level: 90, category: 'Language' },
  { name: 'Node.js', level: 88, category: 'Backend' },
  { name: 'Python', level: 85, category: 'Language' },
  { name: 'PostgreSQL', level: 82, category: 'Database' },
  { name: 'AWS', level: 78, category: 'Cloud' },
  { name: 'Docker', level: 75, category: 'DevOps' },
  { name: 'Machine Learning', level: 70, category: 'AI/ML' },
];

const portfolioProjects = [
  {
    id: 1,
    title: 'منصة تداول ذكية',
    description: 'تطبيق ويب للتداول الآلي باستخدام الذكاء الاصطناعي',
    technologies: ['React', 'Node.js', 'Python', 'PostgreSQL'],
    status: 'completed',
    demo: 'https://demo1.com',
    github: 'https://github.com/user/project1',
    image: '/api/placeholder/400/240',
  },
  {
    id: 2,
    title: 'نظام إدارة المحتوى',
    description: 'CMS متقدم للمؤسسات الإعلامية',
    technologies: ['Vue.js', 'Laravel', 'MySQL'],
    status: 'in_progress',
    demo: 'https://demo2.com',
    github: 'https://github.com/user/project2',
    image: '/api/placeholder/400/240',
  },
  {
    id: 3,
    title: 'تطبيق التجارة الإلكترونية',
    description: 'منصة تجارة إلكترونية متكاملة مع AI recommendations',
    technologies: ['React Native', 'Express.js', 'MongoDB'],
    status: 'completed',
    demo: 'https://demo3.com',
    github: 'https://github.com/user/project3',
    image: '/api/placeholder/400/240',
  },
];

const verificationStatus = {
  email: { status: 'verified', date: '2024-11-01' },
  phone: { status: 'verified', date: '2024-11-02' },
  identity: { status: 'pending', date: null },
  github: { status: 'verified', date: '2024-11-01' },
  linkedin: { status: 'verified', date: '2024-11-02' },
};

const developerTypes = [
  { value: 'frontend', label: 'مطور واجهة أمامية', description: 'React, Vue.js, Angular' },
  { value: 'backend', label: 'مطور واجهة خلفية', description: 'Node.js, Python, Java' },
  { value: 'fullstack', label: 'مطور شامل', description: 'Frontend + Backend' },
  { value: 'mobile', label: 'مطور تطبيقات', description: 'React Native, Flutter, iOS' },
  { value: 'devops', label: 'مطور DevOps', description: 'Docker, Kubernetes, AWS' },
  { value: 'ai_ml', label: 'مطور ذكاء اصطناعي', description: 'Python, TensorFlow, PyTorch' },
  { value: 'blockchain', label: 'مطور بلوك تشين', description: 'Solidity, Web3, Ethereum' },
];

const experienceLevels = [
  { value: 'junior', label: 'مبتدئ', description: 'أقل من 2 سنة' },
  { value: 'mid', label: 'متوسط', description: '2-5 سنوات' },
  { value: 'senior', label: 'خبير', description: '5-10 سنوات' },
  { value: 'expert', label: 'خبير متقدم', description: 'أكثر من 10 سنوات' },
];

const availabilityOptions = [
  { value: 'full_time', label: 'دوام كامل', hourlyRate: '50-100$' },
  { value: 'part_time', label: 'دوام جزئي', hourlyRate: '40-80$' },
  { value: 'freelance', label: 'عمل حر', hourlyRate: '30-70$' },
  { value: 'contract', label: 'عقد محدد', hourlyRate: '60-120$' },
];

// Supabase integration functions (to be implemented)
// const updateDeveloperProfile = async (profileData) => {
//   const { data, error } = await supabase
//     .from('developer_profiles')
//     .update(profileData)
//     .eq('user_id', user.id);
// };

// const uploadPortfolioImage = async (file, projectId) => {
//   const fileExt = file.name.split('.').pop();
//   const fileName = `${user.id}/portfolio/${projectId}/${Date.now()}.${fileExt}`;
  
//   const { data, error } = await supabase.storage
//     .from('portfolio-images')
//     .upload(fileName, file);
// };

// const verifyIdentity = async (verificationData) => {
//   const { data, error } = await supabase
//     .from('developer_verifications')
//     .insert([verificationData]);
// };

const DeveloperJourneyStep1: React.FC = () => {
  const [activeTab, setActiveTab] = useState('personal');
  const [isLoading, setIsLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    // Personal Information
    firstName: 'أحمد',
    lastName: 'محمد',
    email: 'ahmed.mohamed@example.com',
    phone: '+966501234567',
    location: 'الرياض، السعودية',
    timezone: 'Asia/Riyadh',
    bio: 'مطور برمجيات شغوف بالتكنولوجيا والابتكار، أتمتع بخبرة 5+ سنوات في تطوير تطبيقات الويب والموبايل.',
    
    // Professional Information
    developerType: 'fullstack',
    experienceLevel: 'mid',
    availability: 'freelance',
    hourlyRate: '50',
    yearsExperience: 5,
    company: '',
    jobTitle: 'مطور برمجيات أول',
    
    // Preferences
    preferredProjectTypes: ['web_app', 'mobile_app', 'ai_project'],
    remoteWork: true,
    travelWilling: false,
    languages: ['العربية', 'الإنجليزية'],
    
    // Social Links
    github: 'https://github.com/ahmed-dev',
    linkedin: 'https://linkedin.com/in/ahmed-mohamed',
    twitter: 'https://twitter.com/ahmed_dev',
    website: 'https://ahmed-dev.com',
  });

  const [skillsData, setSkillsData] = useState(skills);
  const [portfolioData, setPortfolioData] = useState(portfolioProjects);

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSkillUpdate = (skillName, newLevel) => {
    setSkillsData(prev => 
      prev.map(skill => 
        skill.name === skillName 
          ? { ...skill, level: newLevel }
          : skill
      )
    );
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      // Mock save process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // TODO: Implement Supabase integration
      // await updateDeveloperProfile({
      //   ...profileData,
      //   skills: skillsData,
      //   portfolio: portfolioData,
      //   updated_at: new Date().toISOString()
      // });
      
      alert('تم حفظ الملف الشخصي بنجاح!');
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('حدث خطأ أثناء حفظ الملف الشخصي');
    } finally {
      setIsLoading(false);
    }
  };

  const getVerificationIcon = (status) => {
    switch (status) {
      case 'verified': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'pending': return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'failed': return <AlertCircle className="w-5 h-5 text-red-600" />;
      default: return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getVerificationBadge = (status) => {
    switch (status) {
      case 'verified': return <Badge className="bg-green-100 text-green-800">موثق</Badge>;
      case 'pending': return <Badge className="bg-yellow-100 text-yellow-800">معلق</Badge>;
      case 'failed': return <Badge className="bg-red-100 text-red-800">فشل</Badge>;
      default: return <Badge variant="outline">غير موثق</Badge>;
    }
  };

  const getSkillCategoryColor = (category) => {
    switch (category) {
      case 'Frontend': return 'bg-blue-100 text-blue-800';
      case 'Backend': return 'bg-green-100 text-green-800';
      case 'Database': return 'bg-purple-100 text-purple-800';
      case 'Language': return 'bg-orange-100 text-orange-800';
      case 'Cloud': return 'bg-cyan-100 text-cyan-800';
      case 'DevOps': return 'bg-gray-100 text-gray-800';
      case 'AI/ML': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl text-white">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إعداد الملف الشخصي</h1>
            <p className="text-gray-600">أنشئ ملفك الشخصي المهني لجذب أفضل الفرص</p>
          </div>
        </div>
        
        {/* Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تقدم إعداد الملف الشخصي</h3>
            <Badge variant="outline" className="text-indigo-600 border-indigo-600">
              {profileCompleteness.overall}% مكتمل
            </Badge>
          </div>
          <Progress value={profileCompleteness.overall} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-indigo-600">{profileCompleteness.personal}%</div>
              <div className="text-sm text-gray-600">معلومات شخصية</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{profileCompleteness.professional}%</div>
              <div className="text-sm text-gray-600">معلومات مهنية</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{profileCompleteness.skills}%</div>
              <div className="text-sm text-gray-600">المهارات</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{profileCompleteness.portfolio}%</div>
              <div className="text-sm text-gray-600">الأعمال</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{profileCompleteness.verification}%</div>
              <div className="text-sm text-gray-600">التحقق</div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Completion Tips */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">نصائح لإكمال الملف الشخصي</h3>
              <p className="text-sm text-blue-700">
                ملف شخصي مكتمل بنسبة 100% يحصل على 5 أضعاف المزيد من الفرص ويرتفع في نتائج البحث
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">{profileCompleteness.overall}%</div>
              <div className="text-sm text-blue-600">مكتمل</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="personal" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            معلومات شخصية
          </TabsTrigger>
          <TabsTrigger value="professional" className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            معلومات مهنية
          </TabsTrigger>
          <TabsTrigger value="skills" className="flex items-center gap-2">
            <Code className="w-4 h-4" />
            المهارات
          </TabsTrigger>
          <TabsTrigger value="portfolio" className="flex items-center gap-2">
            <Award className="w-4 h-4" />
            الأعمال
          </TabsTrigger>
          <TabsTrigger value="verification" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            التحقق
          </TabsTrigger>
        </TabsList>

        {/* Personal Information Tab */}
        <TabsContent value="personal" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" />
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
                  <Label htmlFor="location">الموقع *</Label>
                  <Input
                    id="location"
                    value={profileData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="المدينة، البلد"
                  />
                </div>
                <div>
                  <Label htmlFor="timezone">المنطقة الزمنية</Label>
                  <Select onValueChange={(value) => handleInputChange('timezone', value)} defaultValue={profileData.timezone}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المنطقة الزمنية" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Riyadh">آسيا/الرياض (UTC+3)</SelectItem>
                      <SelectItem value="Asia/Dubai">آسيا/دبي (UTC+4)</SelectItem>
                      <SelectItem value="Europe/London">أوروبا/لندن (UTC+0)</SelectItem>
                      <SelectItem value="America/New_York">أمريكا/نيويورك (UTC-5)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="bio">نبذة شخصية</Label>
                <Textarea
                  id="bio"
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="اكتب نبذة قصيرة عنك وخبراتك..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-600" />
                روابط التواصل الاجتماعي
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="github">GitHub</Label>
                  <Input
                    id="github"
                    value={profileData.github}
                    onChange={(e) => handleInputChange('github', e.target.value)}
                    placeholder="https://github.com/username"
                  />
                </div>
                <div>
                  <Label htmlFor="linkedin">LinkedIn</Label>
                  <Input
                    id="linkedin"
                    value={profileData.linkedin}
                    onChange={(e) => handleInputChange('linkedin', e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="twitter">Twitter</Label>
                  <Input
                    id="twitter"
                    value={profileData.twitter}
                    onChange={(e) => handleInputChange('twitter', e.target.value)}
                    placeholder="https://twitter.com/username"
                  />
                </div>
                <div>
                  <Label htmlFor="website">الموقع الشخصي</Label>
                  <Input
                    id="website"
                    value={profileData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Professional Information Tab */}
        <TabsContent value="professional" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-purple-600" />
                المعلومات المهنية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="developerType">نوع المطور *</Label>
                  <Select onValueChange={(value) => handleInputChange('developerType', value)} defaultValue={profileData.developerType}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر نوع المطور" />
                    </SelectTrigger>
                    <SelectContent>
                      {developerTypes.map(type => (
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
                  <Label htmlFor="experienceLevel">مستوى الخبرة *</Label>
                  <Select onValueChange={(value) => handleInputChange('experienceLevel', value)} defaultValue={profileData.experienceLevel}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر مستوى الخبرة" />
                    </SelectTrigger>
                    <SelectContent>
                      {experienceLevels.map(level => (
                        <SelectItem key={level.value} value={level.value}>
                          <div className="flex flex-col">
                            <span className="font-medium">{level.label}</span>
                            <span className="text-sm text-gray-500">{level.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="yearsExperience">سنوات الخبرة *</Label>
                  <Input
                    id="yearsExperience"
                    type="number"
                    value={profileData.yearsExperience}
                    onChange={(e) => handleInputChange('yearsExperience', parseInt(e.target.value))}
                    placeholder="5"
                  />
                </div>
                <div>
                  <Label htmlFor="availability">نوع التوظيف</Label>
                  <Select onValueChange={(value) => handleInputChange('availability', value)} defaultValue={profileData.availability}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر نوع التوظيف" />
                    </SelectTrigger>
                    <SelectContent>
                      {availabilityOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex flex-col">
                            <span className="font-medium">{option.label}</span>
                            <span className="text-sm text-gray-500">{option.hourlyRate}/ساعة</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="hourlyRate">السعر بالساعة (USD)</Label>
                  <Input
                    id="hourlyRate"
                    type="number"
                    value={profileData.hourlyRate}
                    onChange={(e) => handleInputChange('hourlyRate', e.target.value)}
                    placeholder="50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="company">الشركة الحالية (اختياري)</Label>
                  <Input
                    id="company"
                    value={profileData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    placeholder="اسم الشركة"
                  />
                </div>
                <div>
                  <Label htmlFor="jobTitle">المسمى الوظيفي (اختياري)</Label>
                  <Input
                    id="jobTitle"
                    value={profileData.jobTitle}
                    onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                    placeholder="مطور برمجيات أول"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Work Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-green-600" />
                تفضيلات العمل
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">العمل عن بُعد</div>
                    <div className="text-sm text-gray-600">أفضل أن أعمل من المنزل</div>
                  </div>
                  <input 
                    type="checkbox"
                    checked={profileData.remoteWork}
                    onChange={(e) => handleInputChange('remoteWork', e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">السفر للعمل</div>
                    <div className="text-sm text-gray-600">مستعد للسفر لمقابلة العملاء</div>
                  </div>
                  <input 
                    type="checkbox"
                    checked={profileData.travelWilling}
                    onChange={(e) => handleInputChange('travelWilling', e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                </div>
              </div>

              <div>
                <Label>أنواع المشاريع المفضلة</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded" />
                    <span>تطبيقات الويب</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded" />
                    <span>تطبيقات الموبايل</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded" />
                    <span>مشاريع الذكاء الاصطناعي</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="w-4 h-4 text-indigo-600 rounded" />
                    <span>مشاريع البلوك تشين</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5 text-green-600" />
                المهارات التقنية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {['Frontend', 'Backend', 'Database', 'Language', 'Cloud', 'DevOps', 'AI/ML'].map(category => (
                  <div key={category}>
                    <h3 className="font-semibold text-gray-900 mb-3">{category}</h3>
                    <div className="space-y-3">
                      {skillsData.filter(skill => skill.category === category).map((skill, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{skill.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-600">{skill.level}%</span>
                              <Badge className={getSkillCategoryColor(skill.category)}>
                                {skill.category}
                              </Badge>
                            </div>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={skill.level}
                            onChange={(e) => handleSkillUpdate(skill.name, parseInt(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Add New Skill */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                إضافة مهارة جديدة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input placeholder="اسم المهارة" />
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الفئة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="frontend">Frontend</SelectItem>
                    <SelectItem value="backend">Backend</SelectItem>
                    <SelectItem value="database">Database</SelectItem>
                    <SelectItem value="language">Language</SelectItem>
                    <SelectItem value="cloud">Cloud</SelectItem>
                    <SelectItem value="devops">DevOps</SelectItem>
                    <SelectItem value="ai_ml">AI/ML</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  إضافة
                </Button>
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
                مشاريعي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {portfolioData.map((project) => (
                  <div key={project.id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-video bg-gray-200 relative">
                      <img 
                        src={project.image} 
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2">
                        <Badge 
                          className={
                            project.status === 'completed' ? 'bg-green-100 text-green-800' :
                            project.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }
                        >
                          {project.status === 'completed' ? 'مكتمل' :
                           project.status === 'in_progress' ? 'قيد التطوير' : 'مخطط'}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <h3 className="font-semibold text-lg">{project.title}</h3>
                      <p className="text-sm text-gray-600">{project.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {project.technologies.map((tech, index) => (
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
                          <Github className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Add New Project */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                إضافة مشروع جديد
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input placeholder="اسم المشروع" />
                <Input placeholder="رابط العرض التوضيحي" />
              </div>
              <Textarea placeholder="وصف المشروع" rows={3} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input placeholder="رابط GitHub" />
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="حالة المشروع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="completed">مكتمل</SelectItem>
                    <SelectItem value="in_progress">قيد التطوير</SelectItem>
                    <SelectItem value="planning">مخطط</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                رفع صور المشروع
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Verification Tab */}
        <TabsContent value="verification" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-600" />
                التحقق من الهوية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(verificationStatus).map(([key, status]) => (
                <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getVerificationIcon(status.status)}
                    <div>
                      <div className="font-medium">
                        {key === 'email' ? 'البريد الإلكتروني' :
                         key === 'phone' ? 'رقم الهاتف' :
                         key === 'identity' ? 'وثيقة الهوية' :
                         key === 'github' ? 'GitHub' :
                         key === 'linkedin' ? 'LinkedIn' : key}
                      </div>
                      {status.date && (
                        <div className="text-sm text-gray-600">تاريخ التحقق: {status.date}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getVerificationBadge(status.status)}
                    {status.status !== 'verified' && (
                      <Button variant="outline" size="sm">
                        تحقق
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Verification Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-600" />
                فوائد التحقق
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold">للحصول على موثوقية عالية:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• زيادة الثقة من العملاء بأكثر من 70%</li>
                    <li>• ظهور أول في نتائج البحث</li>
                    <li>• الوصول لمشاريع عالية القيمة</li>
                    <li>• شارات الموثوقية في الملف الشخصي</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold">المتطلبات:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• تفعيل البريد الإلكتروني والهاتف</li>
                    <li>• رفع وثيقة هوية صالحة</li>
                    <li>• ربط حسابات التواصل الاجتماعي</li>
                    <li>• إكمال الملف الشخصي 100%</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="mt-8 flex justify-center">
        <Button 
          onClick={handleSaveProfile}
          disabled={isLoading}
          size="lg"
          className="px-8"
        >
          {isLoading ? (
            <>
              <Clock className="w-5 h-5 ml-2 animate-spin" />
              جاري الحفظ...
            </>
          ) : (
            <>
              <Save className="w-5 h-5 ml-2" />
              حفظ الملف الشخصي
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default DeveloperJourneyStep1;