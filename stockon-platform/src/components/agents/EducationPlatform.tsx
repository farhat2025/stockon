import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  BookOpen,
  Video,
  FileText,
  Users,
  Trophy,
  Clock,
  Star,
  Search,
  Play,
  Download,
  Share2,
  Bookmark,
  Calendar,
  BarChart3,
  CheckCircle2,
  Circle,
  GraduationCap,
  Award,
  Target,
  Brain,
  Lightbulb,
  TrendingUp,
  User,
  MessageSquare,
  HelpCircle,
  ArrowRight,
  ChevronRight,
  BookmarkCheck,
  Filter,
  Grid3X3,
  List,
  MoreVertical
} from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorAvatar: string;
  duration: string;
  lessons: number;
  progress: number;
  rating: number;
  students: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  thumbnail: string;
  isEnrolled: boolean;
  isCompleted: boolean;
  tags: string[];
  lastUpdated: string;
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  courses: Course[];
  totalDuration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  completionRate: number;
  certificate: boolean;
  estimatedTime: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
}

interface UserProgress {
  coursesEnrolled: number;
  coursesCompleted: number;
  totalLessons: number;
  completedLessons: number;
  currentStreak: number;
  totalTimeSpent: string;
  level: number;
  xp: number;
  nextLevelXp: number;
}

const EducationPlatform: React.FC = () => {
  const [activeTab, setActiveTab] = useState('courses');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    'All',
    'DeFi Basics',
    'Smart Contracts',
    'Tokenomics',
    'Trading Strategies',
    'Risk Management',
    'Blockchain Security',
    'Investment Analysis',
    'Web3 Development'
  ];

  const courses: Course[] = [
    {
      id: '1',
      title: 'DeFi Fundamentals: Decentralized Finance Made Simple',
      description: 'Learn the core concepts of decentralized finance, including liquidity pools, yield farming, and automated market makers.',
      instructor: 'Sarah Chen',
      instructorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face',
      duration: '4.5 hours',
      lessons: 24,
      progress: 75,
      rating: 4.8,
      students: 2847,
      level: 'Beginner',
      category: 'DeFi Basics',
      thumbnail: 'https://images.unsplash.com/photo-1640340434855-6084b1f4901c?w=300&h=200&fit=crop',
      isEnrolled: true,
      isCompleted: false,
      tags: ['DeFi', 'Liquidity', 'Yield Farming'],
      lastUpdated: '2025-01-15'
    },
    {
      id: '2',
      title: 'Smart Contract Development with Solidity',
      description: 'Master Solidity programming language and build your first smart contracts on Ethereum.',
      instructor: 'Alex Rodriguez',
      instructorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face',
      duration: '8.2 hours',
      lessons: 42,
      progress: 30,
      rating: 4.9,
      students: 1923,
      level: 'Intermediate',
      category: 'Smart Contracts',
      thumbnail: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=300&h=200&fit=crop',
      isEnrolled: true,
      isCompleted: false,
      tags: ['Solidity', 'Ethereum', 'Development'],
      lastUpdated: '2025-01-20'
    },
    {
      id: '3',
      title: 'Advanced Trading Strategies in Crypto Markets',
      description: 'Learn professional trading techniques including technical analysis, risk management, and algorithmic trading.',
      instructor: 'Michael Zhang',
      instructorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
      duration: '12.3 hours',
      lessons: 67,
      progress: 100,
      rating: 4.7,
      students: 1542,
      level: 'Advanced',
      category: 'Trading Strategies',
      thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=300&h=200&fit=crop',
      isEnrolled: true,
      isCompleted: true,
      tags: ['Trading', 'Technical Analysis', 'Risk Management'],
      lastUpdated: '2025-01-10'
    },
    {
      id: '4',
      title: 'Tokenomics Design: Creating Sustainable Economics',
      description: 'Design token economics that drive adoption and maintain long-term value for your project.',
      instructor: 'Emma Wilson',
      instructorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face',
      duration: '6.1 hours',
      lessons: 35,
      progress: 0,
      rating: 4.6,
      students: 987,
      level: 'Intermediate',
      category: 'Tokenomics',
      thumbnail: 'https://images.unsplash.com/photo-1635322961117-38299a63146b?w=300&h=200&fit=crop',
      isEnrolled: false,
      isCompleted: false,
      tags: ['Tokenomics', 'Economics', 'Design'],
      lastUpdated: '2025-01-25'
    },
    {
      id: '5',
      title: 'Blockchain Security and Best Practices',
      description: 'Understand common vulnerabilities and security patterns in blockchain applications.',
      instructor: 'David Park',
      instructorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face',
      duration: '9.7 hours',
      lessons: 51,
      progress: 45,
      rating: 4.8,
      students: 1356,
      level: 'Advanced',
      category: 'Blockchain Security',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&h=200&fit=crop',
      isEnrolled: true,
      isCompleted: false,
      tags: ['Security', 'Auditing', 'Best Practices'],
      lastUpdated: '2025-01-18'
    },
    {
      id: '6',
      title: 'Introduction to Web3 Development',
      description: 'Get started with Web3 development including wallet integration and dApp building.',
      instructor: 'Lisa Johnson',
      instructorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=40&h=40&fit=crop&crop=face',
      duration: '7.2 hours',
      lessons: 38,
      progress: 10,
      rating: 4.5,
      students: 2145,
      level: 'Beginner',
      category: 'Web3 Development',
      thumbnail: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=300&h=200&fit=crop',
      isEnrolled: false,
      isCompleted: false,
      tags: ['Web3', 'Development', 'dApps'],
      lastUpdated: '2025-01-22'
    }
  ];

  const learningPaths: LearningPath[] = [
    {
      id: '1',
      title: 'Complete DeFi Developer Track',
      description: 'Master DeFi development from basics to advanced concepts',
      courses: courses.filter(c => c.category === 'DeFi Basics' || c.category === 'Smart Contracts'),
      totalDuration: '25+ hours',
      difficulty: 'Intermediate',
      completionRate: 68,
      certificate: true,
      estimatedTime: '3-4 months'
    },
    {
      id: '2',
      title: 'Crypto Trading Mastery',
      description: 'From beginner to professional trader',
      courses: courses.filter(c => c.category === 'Trading Strategies' || c.category === 'Risk Management'),
      totalDuration: '20+ hours',
      difficulty: 'Advanced',
      completionRate: 42,
      certificate: true,
      estimatedTime: '2-3 months'
    },
    {
      id: '3',
      title: 'Tokenomics Specialist',
      description: 'Learn to design sustainable token economies',
      courses: courses.filter(c => c.category === 'Tokenomics'),
      totalDuration: '15+ hours',
      difficulty: 'Intermediate',
      completionRate: 89,
      certificate: true,
      estimatedTime: '1-2 months'
    }
  ];

  const achievements: Achievement[] = [
    {
      id: '1',
      title: 'First Steps',
      description: 'Completed your first lesson',
      icon: 'Trophy',
      earnedAt: '2025-01-15',
      rarity: 'Common'
    },
    {
      id: '2',
      title: 'Dedicated Learner',
      description: 'Maintained a 7-day learning streak',
      icon: 'Award',
      earnedAt: '2025-01-20',
      rarity: 'Rare'
    },
    {
      id: '3',
      title: 'Course Completer',
      description: 'Finished your first full course',
      icon: 'GraduationCap',
      earnedAt: '2025-01-25',
      rarity: 'Epic'
    },
    {
      id: '4',
      title: 'DeFi Expert',
      description: 'Completed all DeFi-related courses',
      icon: 'Star',
      earnedAt: '2025-02-01',
      rarity: 'Legendary'
    }
  ];

  const userProgress: UserProgress = {
    coursesEnrolled: 4,
    coursesCompleted: 1,
    totalLessons: 133,
    completedLessons: 67,
    currentStreak: 12,
    totalTimeSpent: '23.4 hours',
    level: 7,
    xp: 2847,
    nextLevelXp: 3000
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const enrolledCourses = courses.filter(course => course.isEnrolled);
  const completedCourses = courses.filter(course => course.isCompleted);
  const recommendedCourses = courses.filter(course => !course.isEnrolled && course.rating >= 4.7);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Education Platform</h1>
          <p className="text-gray-600 mt-1">Expand your knowledge in DeFi, blockchain, and cryptocurrency</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg border">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">{userProgress.level}</span>
            </div>
            <div className="text-sm">
              <div className="font-semibold">Level {userProgress.level}</div>
              <div className="text-xs text-gray-500">{userProgress.xp} / {userProgress.nextLevelXp} XP</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Courses Enrolled</p>
                <p className="text-3xl font-bold text-gray-900">{userProgress.coursesEnrolled}</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-gray-900">{userProgress.coursesCompleted}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Learning Streak</p>
                <p className="text-3xl font-bold text-gray-900">{userProgress.currentStreak} days</p>
              </div>
              <Target className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Time Spent</p>
                <p className="text-3xl font-bold text-gray-900">{userProgress.totalTimeSpent}</p>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="courses">My Courses</TabsTrigger>
          <TabsTrigger value="catalog">Course Catalog</TabsTrigger>
          <TabsTrigger value="paths">Learning Paths</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Continue Learning</h2>
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map((course) => (
                <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-4 right-4">
                      <Badge variant={course.level === 'Beginner' ? 'default' : course.level === 'Intermediate' ? 'secondary' : 'destructive'}>
                        {course.level}
                      </Badge>
                    </div>
                    {course.isCompleted && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <div className="text-center text-white">
                          <CheckCircle2 className="h-12 w-12 mx-auto mb-2" />
                          <p className="font-semibold">Completed</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
                    <CardDescription className="flex items-center space-x-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={course.instructorAvatar} />
                        <AvatarFallback>{course.instructor.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span>{course.instructor}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{course.progress}%</span>
                      </div>
                      <Progress value={course.progress} className="h-2" />
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <Play className="h-4 w-4 mr-1" />
                          {course.lessons} lessons
                        </span>
                        <span className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {course.duration}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{course.rating}</span>
                        <span className="text-sm text-gray-500">({course.students})</span>
                      </div>
                      <Button size="sm" className="ml-auto">
                        {course.progress > 0 ? 'Continue' : 'Start Course'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {enrolledCourses.map((course) => (
                <Card key={course.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">{course.title}</h3>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={course.instructorAvatar} />
                                <AvatarFallback>{course.instructor.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span>{course.instructor}</span>
                              <Badge variant={course.level === 'Beginner' ? 'default' : course.level === 'Intermediate' ? 'secondary' : 'destructive'}>
                                {course.level}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {course.isCompleted && (
                              <Badge variant="default" className="bg-green-600">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Completed
                              </Badge>
                            )}
                            <Button size="sm">
                              {course.progress > 0 ? 'Continue' : 'Start Course'}
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <Progress value={course.progress} className="h-2" />
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <Play className="h-4 w-4 mr-1" />
                            {course.lessons} lessons
                          </span>
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {course.duration}
                          </span>
                          <span className="flex items-center">
                            <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                            {course.rating} ({course.students})
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="catalog" className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex space-x-2">
              {categories.slice(0, 5).map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category.toLowerCase().replace(' ', '') ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category.toLowerCase().replace(' ', ''))}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge variant={course.level === 'Beginner' ? 'default' : course.level === 'Intermediate' ? 'secondary' : 'destructive'}>
                      {course.level}
                    </Badge>
                  </div>
                  {course.isCompleted && (
                    <div className="absolute top-4 left-4">
                      <Badge variant="default" className="bg-green-600">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
                  <CardDescription className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={course.instructorAvatar} />
                      <AvatarFallback>{course.instructor.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>{course.instructor}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600 line-clamp-2">{course.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {course.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <Play className="h-4 w-4 mr-1" />
                        {course.lessons} lessons
                      </span>
                      <span className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {course.duration}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{course.rating}</span>
                      <span className="text-sm text-gray-500">({course.students})</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Bookmark className="h-4 w-4" />
                      </Button>
                      <Button size="sm">
                        {course.isEnrolled ? 'Continue' : 'Enroll Now'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="paths" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Learning Paths</h2>
            <p className="text-gray-600">Structured curricula to master specific topics</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {learningPaths.map((path) => (
              <Card key={path.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant={path.difficulty === 'Beginner' ? 'default' : path.difficulty === 'Intermediate' ? 'secondary' : 'destructive'}>
                      {path.difficulty}
                    </Badge>
                    {path.certificate && (
                      <Badge variant="outline">
                        <Award className="h-3 w-3 mr-1" />
                        Certificate
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-xl">{path.title}</CardTitle>
                  <CardDescription>{path.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Completion Rate</span>
                      <span>{path.completionRate}%</span>
                    </div>
                    <Progress value={path.completionRate} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <BookOpen className="h-4 w-4 text-gray-600" />
                      <span>{path.courses.length} courses</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-600" />
                      <span>{path.totalDuration}</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Estimated time: {path.estimatedTime}
                    </span>
                  </div>
                  <Button className="w-full" size="sm">
                    Start Learning Path
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Learning Progress</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Overall Progress</span>
                    <span className="text-sm font-medium">
                      {Math.round((userProgress.completedLessons / userProgress.totalLessons) * 100)}%
                    </span>
                  </div>
                  <Progress value={(userProgress.completedLessons / userProgress.totalLessons) * 100} className="h-3" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{userProgress.completedLessons}</div>
                    <div className="text-sm text-gray-600">Lessons Completed</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{userProgress.totalLessons - userProgress.completedLessons}</div>
                    <div className="text-sm text-gray-600">Remaining Lessons</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-5 w-5" />
                  <span>Skill Assessment</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {['DeFi Basics', 'Smart Contracts', 'Trading', 'Security'].map((skill) => (
                    <div key={skill} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{skill}</span>
                        <span>{Math.floor(Math.random() * 40) + 60}%</span>
                      </div>
                      <Progress value={Math.floor(Math.random() * 40) + 60} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: 'Completed lesson', course: 'Smart Contract Development', time: '2 hours ago' },
                  { action: 'Started course', course: 'Blockchain Security', time: '1 day ago' },
                  { action: 'Earned badge', course: 'DeFi Fundamentals', time: '3 days ago' },
                  { action: 'Joined learning path', course: 'Complete DeFi Developer Track', time: '1 week ago' }
                ].map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{activity.action}</span>
                        <span className="text-sm text-gray-500">{activity.time}</span>
                      </div>
                      <div className="text-sm text-gray-600">{activity.course}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Achievements</h2>
            <p className="text-gray-600">Badges and milestones you've earned</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {achievements.map((achievement) => (
              <Card key={achievement.id} className="text-center overflow-hidden">
                <CardContent className="p-6 space-y-4">
                  <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center ${
                    achievement.rarity === 'Common' ? 'bg-gray-100' :
                    achievement.rarity === 'Rare' ? 'bg-blue-100' :
                    achievement.rarity === 'Epic' ? 'bg-purple-100' :
                    'bg-yellow-100'
                  }`}>
                    {achievement.icon === 'Trophy' && <Trophy className="h-8 w-8 text-yellow-600" />}
                    {achievement.icon === 'Award' && <Award className="h-8 w-8 text-blue-600" />}
                    {achievement.icon === 'GraduationCap' && <GraduationCap className="h-8 w-8 text-purple-600" />}
                    {achievement.icon === 'Star' && <Star className="h-8 w-8 text-yellow-600" />}
                  </div>
                  <div>
                    <h3 className="font-semibold">{achievement.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant={
                      achievement.rarity === 'Common' ? 'outline' :
                      achievement.rarity === 'Rare' ? 'secondary' :
                      achievement.rarity === 'Epic' ? 'default' :
                      'destructive'
                    }>
                      {achievement.rarity}
                    </Badge>
                    <div className="text-xs text-gray-500">{achievement.earnedAt}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { title: 'Speed Learner', description: 'Complete 3 lessons in one day', progress: 1, target: 3 },
                  { title: 'Path Master', description: 'Complete any learning path', progress: 0, target: 1 },
                  { title: 'Knowledge Seeker', description: 'Enroll in 10 courses', progress: 4, target: 10 },
                  { title: 'Streak Champion', description: 'Maintain 30-day learning streak', progress: 12, target: 30 }
                ].map((milestone, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{milestone.title}</div>
                      <div className="text-sm text-gray-600">{milestone.description}</div>
                      <div className="mt-2">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Progress</span>
                          <span>{milestone.progress} / {milestone.target}</span>
                        </div>
                        <Progress value={(milestone.progress / milestone.target) * 100} className="h-2" />
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="community" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Learning Community</h2>
            <Button>
              <MessageSquare className="h-4 w-4 mr-2" />
              Join Discussion
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Recent Discussions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      title: 'Best practices for liquidity pool management',
                      author: 'CryptoLearner123',
                      replies: 23,
                      time: '2 hours ago',
                      tags: ['DeFi', 'Liquidity']
                    },
                    {
                      title: 'Help: Solidity contract optimization tips',
                      author: 'DevNewbie',
                      replies: 15,
                      time: '4 hours ago',
                      tags: ['Smart Contracts', 'Development']
                    },
                    {
                      title: 'Token economics: Sustainable yield farming models',
                      author: 'TokenomicsPro',
                      replies: 31,
                      time: '1 day ago',
                      tags: ['Tokenomics', 'Yield Farming']
                    }
                  ].map((discussion, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{discussion.author.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between">
                          <h4 className="font-medium text-sm">{discussion.title}</h4>
                          <span className="text-xs text-gray-500">{discussion.time}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs text-gray-600">
                          <span>by {discussion.author}</span>
                          <span>•</span>
                          <span>{discussion.replies} replies</span>
                        </div>
                        <div className="flex space-x-1">
                          {discussion.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Leaderboard</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: 'DeFiMaster', points: 8540, level: 12 },
                    { name: 'CryptoGuru', points: 7230, level: 11 },
                    { name: 'BlockchainPro', points: 6890, level: 10 },
                    { name: 'You', points: 2847, level: 7, isCurrentUser: true },
                    { name: 'TokenExpert', points: 2156, level: 6 }
                  ].map((user, index) => (
                    <div key={index} className={`flex items-center justify-between p-2 rounded ${
                      user.isCurrentUser ? 'bg-blue-50 border border-blue-200' : ''
                    }`}>
                      <div className="flex items-center space-x-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-yellow-100 text-yellow-800' :
                          index === 1 ? 'bg-gray-100 text-gray-800' :
                          index === 2 ? 'bg-orange-100 text-orange-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{user.name}</div>
                          <div className="text-xs text-gray-500">Level {user.level}</div>
                        </div>
                      </div>
                      <div className="text-sm font-semibold">{user.points}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <HelpCircle className="h-5 w-5" />
                <span>Study Groups</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { name: 'DeFi Beginners', members: 234, activity: 'Active 2h ago' },
                  { name: 'Solidity Developers', members: 156, activity: 'Active 5m ago' },
                  { name: 'Trading Strategies', members: 189, activity: 'Active 1h ago' }
                ].map((group, index) => (
                  <div key={index} className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{group.name}</h4>
                      <Users className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="text-sm text-gray-600">
                      <div>{group.members} members</div>
                      <div className="text-xs">{group.activity}</div>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      Join Group
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EducationPlatform;