import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { 
  GitBranch, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  Users,
  MessageSquare,
  Code,
  Download,
  Upload,
  Eye,
  Settings,
  Play,
  Pause,
  RotateCcw,
  FileText,
  Activity,
  Target,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  ExternalLink,
  Share2,
  Bell,
  Zap,
  Shield,
  Award,
  Globe,
  Smartphone,
  Building,
  Plus,
  Minus
} from 'lucide-react';

// Mock development tracking data
const projectStatus = {
  overallProgress: 67,
  currentPhase: 'التطوير المتقدم',
  daysRemaining: 23,
  totalDays: 90,
  nextMilestone: 'تسليم النسخة التجريبية',
  nextMilestoneDate: '2024-12-15',
  teamSize: 3,
  activeSprints: 2,
  codeCommits: 247,
  issuesResolved: 89,
  qualityScore: 94,
};

const developmentPhases = [
  {
    id: 1,
    name: 'التخطيط والتصميم',
    status: 'completed',
    progress: 100,
    startDate: '2024-10-01',
    endDate: '2024-10-15',
    tasks: 15,
    completed: 15,
    issues: 2,
    duration: 14,
  },
  {
    id: 2,
    name: 'التصميم التفاعلي',
    status: 'completed',
    progress: 100,
    startDate: '2024-10-16',
    endDate: '2024-10-30',
    tasks: 12,
    completed: 12,
    issues: 1,
    duration: 14,
  },
  {
    id: 3,
    name: 'تطوير الواجهة الأمامية',
    status: 'in_progress',
    progress: 75,
    startDate: '2024-11-01',
    endDate: '2024-11-25',
    tasks: 20,
    completed: 15,
    issues: 3,
    duration: 24,
  },
  {
    id: 4,
    name: 'تطوير الواجهة الخلفية',
    status: 'in_progress',
    progress: 60,
    startDate: '2024-11-05',
    endDate: '2024-12-10',
    tasks: 18,
    completed: 11,
    issues: 2,
    duration: 35,
  },
  {
    id: 5,
    name: 'الاختبار والنشر',
    status: 'pending',
    progress: 0,
    startDate: '2024-12-11',
    endDate: '2024-12-30',
    tasks: 10,
    completed: 0,
    issues: 0,
    duration: 19,
  },
];

const teamMembers = [
  {
    id: 1,
    name: 'أحمد محمد',
    role: 'مطور رئيسي',
    avatar: '/api/placeholder/40/40',
    tasksCompleted: 23,
    tasksTotal: 28,
    efficiency: 92,
    lastActive: 'منذ 2 ساعة',
    status: 'online',
  },
  {
    id: 2,
    name: 'فاطمة أحمد',
    role: 'مصممة UX/UI',
    avatar: '/api/placeholder/40/40',
    tasksCompleted: 18,
    tasksTotal: 22,
    efficiency: 88,
    lastActive: 'منذ 5 ساعات',
    status: 'away',
  },
  {
    id: 3,
    name: 'محمد علي',
    role: 'مطور Backend',
    avatar: '/api/placeholder/40/40',
    tasksCompleted: 15,
    tasksTotal: 20,
    efficiency: 85,
    lastActive: 'منذ 1 يوم',
    status: 'offline',
  },
];

const activityFeed = [
  {
    id: 1,
    type: 'commit',
    user: 'أحمد محمد',
    action: 'قام بتحديث مكون التداول الذكي',
    timestamp: 'منذ 30 دقيقة',
    details: 'إضافة مؤشرات فنية جديدة وتحسين الأداء',
  },
  {
    id: 2,
    type: 'milestone',
    user: 'النظام',
    action: 'تم إنجاز مهمة "تصميم قاعدة البيانات"',
    timestamp: 'منذ 2 ساعة',
    details: 'تمت الموافقة من قبل المراجع',
  },
  {
    id: 3,
    type: 'issue',
    user: 'فاطمة أحمد',
    action: 'بلغت عن مشكلة في التصميم التفاعلي',
    timestamp: 'منذ 4 ساعات',
    details: 'مشكلة في الاستجابة على الهواتف المحمولة',
  },
  {
    id: 4,
    type: 'deployment',
    user: 'محمد علي',
    action: 'نشر تحديث بيئة الاختبار',
    timestamp: 'منذ 1 يوم',
    details: 'تحديث API endpoints وإصلاح الأخطاء',
  },
];

const performanceMetrics = [
  { week: 'الأسبوع 1', commits: 45, issues: 12, velocity: 85 },
  { week: 'الأسبوع 2', commits: 52, issues: 8, velocity: 92 },
  { week: 'الأسبوع 3', commits: 38, issues: 15, velocity: 78 },
  { week: 'الأسبوع 4', commits: 47, issues: 6, velocity: 88 },
  { week: 'الأسبوع 5', commits: 41, issues: 9, velocity: 82 },
  { week: 'الأسبوع 6', commits: 55, issues: 4, velocity: 95 },
];

const codeQuality = [
  { category: 'Code Coverage', score: 94, color: '#10b981' },
  { category: 'Performance', score: 88, color: '#3b82f6' },
  { category: 'Security', score: 96, color: '#8b5cf6' },
  { category: 'Maintainability', score: 91, color: '#f59e0b' },
];

const upcomingMilestones = [
  {
    id: 1,
    name: 'تسليم النسخة التجريبية',
    date: '2024-12-15',
    progress: 75,
    tasks: 25,
    completed: 19,
    status: 'on_track',
  },
  {
    id: 2,
    name: 'اختبار التكامل',
    date: '2024-12-20',
    progress: 30,
    tasks: 15,
    completed: 5,
    status: 'at_risk',
  },
  {
    id: 3,
    name: 'النشر التجريبي',
    date: '2024-12-28',
    progress: 0,
    tasks: 8,
    completed: 0,
    status: 'upcoming',
  },
];

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'];

// Supabase integration functions (to be implemented)
// const getProjectProgress = async (projectId) => {
//   const { data, error } = await supabase
//     .from('project_progress')
//     .select('*')
//     .eq('project_id', projectId);
// };

// const getTeamActivity = async (projectId) => {
//   const { data, error } = await supabase
//     .from('team_activities')
//     .select('*')
//     .eq('project_id', projectId)
//     .order('created_at', { ascending: false })
//     .limit(20);
// };

// const updateMilestone = async (milestoneId, status) => {
//   const { data, error } = await supabase
//     .from('milestones')
//     .update({ status, updated_at: new Date().toISOString() })
//     .eq('id', milestoneId);
// };

const FounderJourneyStep4: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('6w');

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      // Mock refresh
      await new Promise(resolve => setTimeout(resolve, 2000));
      // TODO: Implement real data refresh from Supabase
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPhaseStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'in_progress': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pending': return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'at_risk': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPhaseStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in_progress': return <Activity className="w-5 h-5 text-blue-600" />;
      case 'pending': return <Clock className="w-5 h-5 text-gray-600" />;
      case 'at_risk': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'commit': return <Code className="w-4 h-4 text-blue-600" />;
      case 'milestone': return <Target className="w-4 h-4 text-green-600" />;
      case 'issue': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'deployment': return <Upload className="w-4 h-4 text-purple-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online': return <Badge className="bg-green-100 text-green-800">متصل</Badge>;
      case 'away': return <Badge className="bg-yellow-100 text-yellow-800">بعيد</Badge>;
      case 'offline': return <Badge variant="outline">غير متصل</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-teal-600 to-cyan-600 rounded-xl text-white">
              <GitBranch className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">تتبع التطوير</h1>
              <p className="text-gray-600">مراقبة تقدم المشروع والفريق في الوقت الفعلي</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
              <RotateCcw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button variant="outline">
              <Share2 className="w-4 h-4 ml-2" />
              مشاركة التحديث
            </Button>
            <Button className="bg-gradient-to-r from-teal-600 to-cyan-600">
              <Plus className="w-4 h-4 ml-2" />
              إضافة مهمة
            </Button>
          </div>
        </div>
        
        {/* Project Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">التقدم الإجمالي</p>
                  <p className="text-2xl font-bold text-gray-900">{projectStatus.overallProgress}%</p>
                  <Progress value={projectStatus.overallProgress} className="mt-2" />
                </div>
                <div className="p-3 bg-teal-100 rounded-full">
                  <Target className="w-6 h-6 text-teal-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">الوقت المتبقي</p>
                  <p className="text-2xl font-bold text-orange-600">{projectStatus.daysRemaining}</p>
                  <p className="text-sm text-gray-600">يوم من أصل {projectStatus.totalDays}</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <Calendar className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">حجم الفريق</p>
                  <p className="text-2xl font-bold text-blue-600">{projectStatus.teamSize}</p>
                  <p className="text-sm text-gray-600">{projectStatus.activeSprints} sprint نشط</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">جودة الكود</p>
                  <p className="text-2xl font-bold text-green-600">{projectStatus.qualityScore}</p>
                  <p className="text-sm text-gray-600">{projectStatus.codeCommits} commit</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Current Phase Banner */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Activity className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{projectStatus.currentPhase}</h3>
                  <p className="text-gray-600">المعلم التالي: {projectStatus.nextMilestone} - {projectStatus.nextMilestoneDate}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-600">{projectStatus.overallProgress}%</div>
                <div className="text-sm text-gray-600">مكتمل</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="phases" className="flex items-center gap-2">
            <GitBranch className="w-4 h-4" />
            مراحل التطوير
          </TabsTrigger>
          <TabsTrigger value="team" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            الفريق
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            النشاط
          </TabsTrigger>
          <TabsTrigger value="quality" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            جودة الكود
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Progress Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-teal-600" />
                  خط زمني للتقدم
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={performanceMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}%`, 'معدل الإنجاز']} />
                    <Area 
                      type="monotone" 
                      dataKey="velocity" 
                      stroke="#14b8a6" 
                      fill="#14b8a6" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Team Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  أداء الفريق
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={performanceMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="commits" fill="#3b82f6" name="Commits" />
                    <Bar dataKey="issues" fill="#ef4444" name="Issues" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Milestones */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                المعالم القادمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingMilestones.map((milestone) => (
                  <div key={milestone.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${
                        milestone.status === 'on_track' ? 'bg-green-100' :
                        milestone.status === 'at_risk' ? 'bg-red-100' : 'bg-gray-100'
                      }`}>
                        <Target className={`w-5 h-5 ${
                          milestone.status === 'on_track' ? 'text-green-600' :
                          milestone.status === 'at_risk' ? 'text-red-600' : 'text-gray-600'
                        }`} />
                      </div>
                      <div>
                        <div className="font-medium">{milestone.name}</div>
                        <div className="text-sm text-gray-600">تاريخ الاستحقاق: {milestone.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">{milestone.progress}%</div>
                      <div className="text-sm text-gray-600">
                        {milestone.completed}/{milestone.tasks} مهمة
                      </div>
                      <Progress value={milestone.progress} className="mt-1 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Development Phases Tab */}
        <TabsContent value="phases" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-orange-600" />
                مراحل التطوير
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {developmentPhases.map((phase, index) => (
                  <div key={phase.id} className="relative">
                    {/* Timeline Line */}
                    {index < developmentPhases.length - 1 && (
                      <div className="absolute right-6 top-12 w-0.5 h-20 bg-gray-200"></div>
                    )}
                    
                    <div className={`flex items-start gap-4 p-6 border rounded-lg ${getPhaseStatusColor(phase.status)}`}>
                      <div className="p-3 bg-white rounded-full border">
                        {getPhaseStatusIcon(phase.status)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-lg font-semibold">{phase.name}</h3>
                          <Badge 
                            variant="outline"
                            className={
                              phase.status === 'completed' ? 'text-green-600 border-green-600' :
                              phase.status === 'in_progress' ? 'text-blue-600 border-blue-600' :
                              'text-gray-600 border-gray-600'
                            }
                          >
                            {phase.status === 'completed' ? 'مكتمل' :
                             phase.status === 'in_progress' ? 'قيد التنفيذ' : 'معلق'}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <div className="text-sm text-gray-600">التقدم</div>
                            <div className="text-lg font-bold">{phase.progress}%</div>
                            <Progress value={phase.progress} className="mt-1" />
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">المدة</div>
                            <div className="text-lg font-bold">{phase.duration} يوم</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">المهام</div>
                            <div className="text-lg font-bold">{phase.completed}/{phase.tasks}</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">المشاكل</div>
                            <div className="text-lg font-bold">{phase.issues}</div>
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-600">
                          {phase.startDate} - {phase.endDate}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teamMembers.map((member) => (
              <Card key={member.id} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{member.name}</CardTitle>
                      <p className="text-sm text-gray-600">{member.role}</p>
                    </div>
                    {getStatusBadge(member.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Task Progress */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>تقدم المهام</span>
                      <span>{member.tasksCompleted}/{member.tasksTotal}</span>
                    </div>
                    <Progress value={(member.tasksCompleted / member.tasksTotal) * 100} />
                  </div>
                  
                  {/* Efficiency */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>الكفاءة</span>
                      <span className="font-semibold">{member.efficiency}%</span>
                    </div>
                    <Progress value={member.efficiency} className={
                      member.efficiency >= 90 ? 'text-green-600' :
                      member.efficiency >= 80 ? 'text-blue-600' : 'text-yellow-600'
                    } />
                  </div>
                  
                  {/* Last Active */}
                  <div className="text-sm text-gray-600 text-center">
                    آخر نشاط: {member.lastActive}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <MessageSquare className="w-4 h-4 ml-2" />
                      مراسلة
                    </Button>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Team Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-600" />
                ملخص أداء الفريق
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {teamMembers.reduce((sum, member) => sum + member.tasksCompleted, 0)}
                  </div>
                  <div className="text-sm text-gray-600">مهام مكتملة</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {Math.round(teamMembers.reduce((sum, member) => sum + member.efficiency, 0) / teamMembers.length)}%
                  </div>
                  <div className="text-sm text-gray-600">متوسط الكفاءة</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 mb-1">{projectStatus.codeCommits}</div>
                  <div className="text-sm text-gray-600">Commits هذا الشهر</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600 mb-1">{projectStatus.issuesResolved}</div>
                  <div className="text-sm text-gray-600">مشاكل محلولة</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-green-600" />
                سجل النشاطات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activityFeed.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="p-2 bg-gray-100 rounded-full">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{activity.user}</span>
                        <span className="text-sm text-gray-500">{activity.timestamp}</span>
                      </div>
                      <p className="text-gray-900 mb-1">{activity.action}</p>
                      <p className="text-sm text-gray-600">{activity.details}</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Activity Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-gray-600" />
                تصفية النشاطات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">
                  <Code className="w-4 h-4 ml-2" />
                  Commits
                </Button>
                <Button variant="outline" size="sm">
                  <Target className="w-4 h-4 ml-2" />
                  المعالم
                </Button>
                <Button variant="outline" size="sm">
                  <AlertTriangle className="w-4 h-4 ml-2" />
                  المشاكل
                </Button>
                <Button variant="outline" size="sm">
                  <Upload className="w-4 h-4 ml-2" />
                  النشر
                </Button>
                <Button variant="outline" size="sm">
                  <Users className="w-4 h-4 ml-2" />
                  أعضاء الفريق
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Code Quality Tab */}
        <TabsContent value="quality" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quality Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  مقاييس الجودة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={codeQuality}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="score"
                      label={({ category, score }) => `${category}: ${score}%`}
                    >
                      {codeQuality.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Quality Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-600" />
                  تفاصيل الجودة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {codeQuality.map((metric, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: metric.color }}
                        />
                        <span className="font-medium">{metric.category}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold" style={{ color: metric.color }}>
                          {metric.score}%
                        </div>
                        <Progress value={metric.score} className="w-24 mt-1" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Code Quality Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-600" />
                رؤى جودة الكود
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg bg-green-50 border-green-200">
                  <div className="text-2xl font-bold text-green-600 mb-1">A+</div>
                  <div className="text-sm text-gray-600 mb-2">التصنيف العام</div>
                  <div className="text-xs text-green-600">ممتاز جداً</div>
                </div>
                <div className="text-center p-4 border rounded-lg bg-blue-50 border-blue-200">
                  <div className="text-2xl font-bold text-blue-600 mb-1">94%</div>
                  <div className="text-sm text-gray-600 mb-2">تغطية الاختبارات</div>
                  <div className="text-xs text-blue-600">فوق المعايير</div>
                </div>
                <div className="text-center p-4 border rounded-lg bg-purple-50 border-purple-200">
                  <div className="text-2xl font-bold text-purple-600 mb-1">0</div>
                  <div className="text-sm text-gray-600 mb-2">مشاكل أمنية</div>
                  <div className="text-xs text-purple-600">آمن 100%</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Navigation */}
      <div className="mt-8 flex justify-center gap-4">
        <Button variant="outline" size="lg">
          <ArrowRight className="w-4 h-4 ml-2" />
          العودة للعقد
        </Button>
        <Button size="lg" className="px-8 bg-gradient-to-r from-teal-600 to-cyan-600">
          <CheckCircle className="w-4 h-4 ml-2" />
          الانطلاق والازدهار
        </Button>
      </div>
    </div>
  );
};

export default FounderJourneyStep4;