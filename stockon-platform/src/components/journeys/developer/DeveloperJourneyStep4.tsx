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
  Code, 
  Play,
  Pause,
  RotateCcw,
  Save,
  Upload,
  Download,
  Eye,
  Settings,
  GitBranch,
  CheckCircle,
  AlertTriangle,
  Clock,
  Calendar,
  Target,
  Users,
  MessageSquare,
  FileText,
  Database,
  Zap,
  Shield,
  Monitor,
  Smartphone,
  Globe,
  Server,
  Cloud,
  Activity,
  TrendingUp,
  DollarSign,
  Award,
  BookOpen,
  Share2,
  ExternalLink,
  Plus,
  Minus,
  X,
  ArrowRight,
  Send,
  Bell,
  Star
} from 'lucide-react';

// Mock development data
const projectStatus = {
  step: 4,
  totalSteps: 6,
  developmentProgress: 67,
  currentPhase: 'تطوير الواجهة الخلفية',
  daysRemaining: 23,
  totalDays: 60,
  nextMilestone: 'تسليم النسخة التجريبية',
  nextMilestoneDate: '2024-12-15',
  tasksCompleted: 34,
  tasksTotal: 51,
  hoursLogged: 156,
  hoursEstimated: 240,
  codeCommits: 89,
  bugsReported: 7,
  qualityScore: 94,
};

const developmentPhases = [
  {
    id: 1,
    name: 'التخطيط والتصميم',
    status: 'completed',
    progress: 100,
    startDate: '2024-11-01',
    endDate: '2024-11-10',
    tasks: 8,
    completed: 8,
    hours: 24,
    description: 'تحليل المتطلبات وتصميم النظام',
  },
  {
    id: 2,
    name: 'إعداد بيئة التطوير',
    status: 'completed',
    progress: 100,
    startDate: '2024-11-11',
    endDate: '2024-11-15',
    tasks: 6,
    completed: 6,
    hours: 18,
    description: 'إعداد Git, CI/CD, والبيئات',
  },
  {
    id: 3,
    name: 'تطوير الواجهة الأمامية',
    status: 'in_progress',
    progress: 75,
    startDate: '2024-11-16',
    endDate: '2024-12-05',
    tasks: 15,
    completed: 11,
    hours: 45,
    description: 'تطوير واجهة المستخدم باستخدام React',
  },
  {
    id: 4,
    name: 'تطوير الواجهة الخلفية',
    status: 'in_progress',
    progress: 60,
    startDate: '2024-11-20',
    endDate: '2024-12-10',
    tasks: 12,
    completed: 7,
    hours: 35,
    description: 'تطوير APIs وقاعدة البيانات',
  },
  {
    id: 5,
    name: 'الاختبار والتكامل',
    status: 'pending',
    progress: 0,
    startDate: '2024-12-11',
    endDate: '2024-12-20',
    tasks: 8,
    completed: 0,
    hours: 32,
    description: 'اختبار شامل وتكامل النظام',
  },
  {
    id: 6,
    name: 'النشر والتوثيق',
    status: 'pending',
    progress: 0,
    startDate: '2024-12-21',
    endDate: '2024-12-30',
    tasks: 2,
    completed: 0,
    hours: 16,
    description: 'نشر المشروع وتوثيقه',
  },
];

const recentCommits = [
  {
    id: 1,
    message: 'إضافة نظام المصادقة والتخويل',
    author: 'أحمد محمد',
    timestamp: 'منذ ساعتين',
    branch: 'feature/auth-system',
    filesChanged: 8,
    additions: 145,
    deletions: 23,
    status: 'merged',
  },
  {
    id: 2,
    message: 'تحسين أداء واجهة التداول',
    author: 'أحمد محمد',
    timestamp: 'منذ 4 ساعات',
    branch: 'feature/trading-ui',
    filesChanged: 5,
    additions: 89,
    deletions: 12,
    status: 'open',
  },
  {
    id: 3,
    message: 'إضافة اختبارات الوحدة للAPI',
    author: 'أحمد محمد',
    timestamp: 'منذ 6 ساعات',
    branch: 'feature/api-tests',
    filesChanged: 3,
    additions: 67,
    deletions: 5,
    status: 'merged',
  },
];

const milestones = [
  {
    id: 1,
    name: 'النسخة التجريبية الأولية',
    date: '2024-12-05',
    progress: 80,
    status: 'on_track',
    deliverables: ['واجهة المستخدم الأساسية', 'API أساسي', 'قاعدة البيانات'],
  },
  {
    id: 2,
    name: 'نسخة Beta كاملة',
    date: '2024-12-15',
    progress: 45,
    status: 'on_track',
    deliverables: ['جميع الميزات', 'اختبارات شاملة', 'توثيق'],
  },
  {
    id: 3,
    name: 'النشر النهائي',
    date: '2024-12-30',
    progress: 10,
    status: 'upcoming',
    deliverables: ['Production deployment', 'User training', 'Final documentation'],
  },
];

const tasks = [
  {
    id: 1,
    title: 'تطوير مكون التداول',
    description: 'إنشاء واجهة تداول تفاعلية مع الرسوم البيانية',
    status: 'in_progress',
    priority: 'high',
    assignee: 'أحمد محمد',
    estimatedHours: 8,
    loggedHours: 5,
    dueDate: '2024-12-10',
    tags: ['Frontend', 'React', 'Trading'],
  },
  {
    id: 2,
    title: 'إعداد قاعدة البيانات',
    description: 'تصميم وتنفيذ مخطط قاعدة البيانات للتداول',
    status: 'completed',
    priority: 'high',
    assignee: 'أحمد محمد',
    estimatedHours: 6,
    loggedHours: 6,
    dueDate: '2024-12-08',
    tags: ['Backend', 'Database', 'PostgreSQL'],
  },
  {
    id: 3,
    title: 'تطوير نظام المصادقة',
    description: 'تنفيذ JWT tokens ونظام الصلاحيات',
    status: 'in_progress',
    priority: 'medium',
    assignee: 'أحمد محمد',
    estimatedHours: 4,
    loggedHours: 2,
    dueDate: '2024-12-12',
    tags: ['Backend', 'Security', 'Auth'],
  },
  {
    id: 4,
    title: 'اختبار التكامل',
    description: 'كتابة اختبارات للتكامل بين المكونات',
    status: 'pending',
    priority: 'medium',
    assignee: 'أحمد محمد',
    estimatedHours: 5,
    loggedHours: 0,
    dueDate: '2024-12-18',
    tags: ['Testing', 'Integration'],
  },
];

const codeQuality = {
  coverage: 94,
  complexity: 'Low',
  maintainability: 91,
  technicalDebt: 8,
  duplication: 3,
  issues: 2,
};

const performanceMetrics = [
  { metric: 'API Response Time', value: '120ms', target: '<200ms', status: 'good' },
  { metric: 'Page Load Time', value: '1.2s', target: '<2s', status: 'excellent' },
  { metric: 'Database Queries', value: '45ms', target: '<100ms', status: 'good' },
  { metric: 'Memory Usage', value: '256MB', target: '<512MB', status: 'excellent' },
];

// Supabase integration functions (to be implemented)
// const logWorkingHours = async (taskId, hours, description) => {
//   const { data, error } = await supabase
//     .from('task_logs')
//     .insert([
//       {
//         task_id: taskId,
//         developer_id: user.id,
//         hours_logged: hours,
//         description: description,
//         logged_at: new Date().toISOString()
//       }
//     ]);
// };

// const updateTaskStatus = async (taskId, status) => {
//   const { data, error } = await supabase
//     .from('development_tasks')
//     .update({ 
//       status: status,
//       updated_at: new Date().toISOString()
//     })
//     .eq('id', taskId);
// };

// const createCommit = async (commitData) => {
//   const { data, error } = await supabase
//     .from('code_commits')
//     .insert([commitData]);
// };

const DeveloperJourneyStep4: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState<number | null>(null);
  const [hoursToLog, setHoursToLog] = useState('');
  const [logDescription, setLogDescription] = useState('');

  const handleTaskAction = (taskId: number, action: 'start' | 'pause' | 'complete') => {
    console.log(`Task ${taskId} action: ${action}`);
    // TODO: Implement task status updates
  };

  const handleLogHours = async () => {
    if (!selectedTask || !hoursToLog) return;
    
    setIsLoading(true);
    try {
      // Mock logging hours
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // TODO: Implement Supabase integration
      // await logWorkingHours(selectedTask, parseFloat(hoursToLog), logDescription);
      
      alert(`تم تسجيل ${hoursToLog} ساعة بنجاح!`);
      setHoursToLog('');
      setLogDescription('');
      setSelectedTask(null);
    } catch (error) {
      console.error('Error logging hours:', error);
      alert('حدث خطأ أثناء تسجيل الساعات');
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

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'in_progress': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pending': return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'blocked': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusMetricColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'warning': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 p-6" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl text-white">
            <Code className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">مرحلة التطوير والبناء</h1>
            <p className="text-gray-600">تتبع تقدم المشروع وإدارة المهام اليومية</p>
          </div>
        </div>
        
        {/* Project Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">التقدم الإجمالي</p>
                  <p className="text-2xl font-bold text-violet-600">{projectStatus.developmentProgress}%</p>
                  <Progress value={projectStatus.developmentProgress} className="mt-2" />
                </div>
                <div className="p-3 bg-violet-100 rounded-full">
                  <Target className="w-6 h-6 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">المهام المكتملة</p>
                  <p className="text-2xl font-bold text-green-600">{projectStatus.tasksCompleted}/{projectStatus.tasksTotal}</p>
                  <p className="text-sm text-gray-600">مهمة</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">الساعات المسجلة</p>
                  <p className="text-2xl font-bold text-blue-600">{projectStatus.hoursLogged}h</p>
                  <p className="text-sm text-gray-600">من أصل {projectStatus.hoursEstimated}h</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">جودة الكود</p>
                  <p className="text-2xl font-bold text-purple-600">{projectStatus.qualityScore}</p>
                  <p className="text-sm text-gray-600">نقاط الجودة</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Award className="w-6 h-6 text-purple-600" />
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
                <div className="text-3xl font-bold text-blue-600">{projectStatus.daysRemaining}</div>
                <div className="text-sm text-gray-600">يوم متبقي</div>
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
          <TabsTrigger value="tasks" className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            المهام
          </TabsTrigger>
          <TabsTrigger value="code" className="flex items-center gap-2">
            <Code className="w-4 h-4" />
            الكود
          </TabsTrigger>
          <TabsTrigger value="quality" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            الجودة
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">{projectStatus.codeCommits}</div>
                  <div className="text-sm text-gray-600">Commits هذا الشهر</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600 mb-2">{projectStatus.bugsReported}</div>
                  <div className="text-sm text-gray-600">أخطاء مُبلغ عنها</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {Math.round((projectStatus.hoursLogged / projectStatus.hoursEstimated) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">استخدام الوقت</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {Math.round((projectStatus.tasksCompleted / projectStatus.tasksTotal) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">تقدم المهام</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Milestones */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-600" />
                المعالم القادمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {milestones.map((milestone) => (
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
                      <div className="text-sm text-gray-600">{milestone.deliverables.length} مخرجات</div>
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
                <GitBranch className="w-5 h-5 text-violet-600" />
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
                            <div className="text-sm text-gray-600">المهام</div>
                            <div className="text-lg font-bold">{phase.completed}/{phase.tasks}</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">الساعات</div>
                            <div className="text-lg font-bold">{phase.hours}h</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">المدة</div>
                            <div className="text-lg font-bold">{phase.startDate} - {phase.endDate}</div>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600">{phase.description}</p>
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

        {/* Tasks Tab */}
        <TabsContent value="tasks" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">مهام المشروع</h3>
            <Button className="bg-gradient-to-r from-violet-600 to-purple-600">
              <Plus className="w-4 h-4 ml-2" />
              إضافة مهمة
            </Button>
          </div>

          <div className="space-y-4">
            {tasks.map((task) => (
              <Card key={task.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-lg">{task.title}</h4>
                        <Badge className={getPriorityBadgeColor(task.priority)}>
                          {task.priority === 'high' ? 'عالية' :
                           task.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                        </Badge>
                        <Badge variant="outline" className={getTaskStatusColor(task.status)}>
                          {task.status === 'completed' ? 'مكتمل' :
                           task.status === 'in_progress' ? 'قيد التنفيذ' :
                           task.status === 'pending' ? 'معلق' : 'محظور'}
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-3">{task.description}</p>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {task.assignee}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {task.loggedHours}h/{task.estimatedHours}h
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {task.dueDate}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {task.tags.map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 ml-4">
                      {task.status === 'pending' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleTaskAction(task.id, 'start')}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Play className="w-4 h-4" />
                        </Button>
                      )}
                      {task.status === 'in_progress' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleTaskAction(task.id, 'pause')}
                          >
                            <Pause className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => handleTaskAction(task.id, 'complete')}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      <Button size="sm" variant="outline">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <Progress 
                    value={(task.loggedHours / task.estimatedHours) * 100} 
                    className="mb-4"
                  />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Log Hours Modal */}
          {selectedTask && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  تسجيل ساعات العمل
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="hours">عدد الساعات</Label>
                    <Input
                      id="hours"
                      type="number"
                      step="0.5"
                      value={hoursToLog}
                      onChange={(e) => setHoursToLog(e.target.value)}
                      placeholder="4.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="date">التاريخ</Label>
                    <Input
                      id="date"
                      type="date"
                      defaultValue={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">وصف العمل المنجز</Label>
                  <Textarea
                    id="description"
                    value={logDescription}
                    onChange={(e) => setLogDescription(e.target.value)}
                    placeholder="اشرح ما تم إنجازه في هذه الساعات..."
                    rows={3}
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={handleLogHours}
                    disabled={isLoading || !hoursToLog}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isLoading ? (
                      <RotateCcw className="w-4 h-4 ml-2 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 ml-2" />
                    )}
                    تسجيل الساعات
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedTask(null)}
                  >
                    إلغاء
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Code Tab */}
        <TabsContent value="code" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-green-600" />
                سجل Commits الأخيرة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentCommits.map((commit) => (
                  <div key={commit.id} className="flex items-start gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="p-2 bg-green-100 rounded-full">
                      <GitBranch className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{commit.message}</span>
                        <Badge 
                          variant="outline" 
                          className={commit.status === 'merged' ? 'text-green-600 border-green-600' : 'text-blue-600 border-blue-600'}
                        >
                          {commit.status === 'merged' ? 'مدمج' : 'مفتوح'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{commit.author}</span>
                        <span>{commit.timestamp}</span>
                        <span>{commit.branch}</span>
                        <span>{commit.filesChanged} ملف</span>
                        <span>+{commit.additions} -{commit.deletions}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Code Repository */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="w-5 h-5 text-blue-600" />
                مستودع الكود
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <Globe className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">المستودع المباشر</h4>
                  <p className="text-sm text-gray-600 mb-3">رابط المشروع المباشر</p>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4 ml-2" />
                    عرض المشروع
                  </Button>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <GitBranch className="w-8 h-8 text-green-600 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">GitHub</h4>
                  <p className="text-sm text-gray-600 mb-3">مستودع الكود المصدري</p>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4 ml-2" />
                    عرض الكود
                  </Button>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Cloud className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                  <h4 className="font-semibold mb-2">النشر المباشر</h4>
                  <p className="text-sm text-gray-600 mb-3">نسخة الإنتاج المتاحة</p>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4 ml-2" />
                    زيارة الموقع
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quality Tab */}
        <TabsContent value="quality" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Code Quality Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  مقاييس جودة الكود
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>تغطية الاختبارات</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-green-600">{codeQuality.coverage}%</span>
                      <Progress value={codeQuality.coverage} className="w-20" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>سهولة الصيانة</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-blue-600">{codeQuality.maintainability}/100</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>الديون التقنية</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-orange-600">{codeQuality.technicalDebt}h</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>تكرار الكود</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-purple-600">{codeQuality.duplication}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>المشاكل المفتوحة</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-red-600">{codeQuality.issues}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-600" />
                  مقاييس الأداء
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceMetrics.map((metric, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{metric.metric}</div>
                        <div className="text-sm text-gray-600">الهدف: {metric.target}</div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold ${getStatusMetricColor(metric.status)}`}>
                          {metric.value}
                        </div>
                        <Badge 
                          variant="outline" 
                          className={
                            metric.status === 'excellent' ? 'text-green-600 border-green-600' :
                            metric.status === 'good' ? 'text-blue-600 border-blue-600' :
                            'text-red-600 border-red-600'
                          }
                        >
                          {metric.status === 'excellent' ? 'ممتاز' :
                           metric.status === 'good' ? 'جيد' : 'يحتاج تحسين'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quality Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                رؤى الجودة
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
          العودة للتقديم
        </Button>
        <Button size="lg" className="px-8 bg-gradient-to-r from-violet-600 to-purple-600">
          <CheckCircle className="w-4 h-4 ml-2" />
          الانتقال للمراجعة
        </Button>
      </div>
    </div>
  );
};

export default DeveloperJourneyStep4;