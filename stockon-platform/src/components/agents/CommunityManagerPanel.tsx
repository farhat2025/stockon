import React, { useState, useEffect } from 'react';
import { 
  Users, MessageSquare, Heart, Share2, TrendingUp, Calendar,
  Bell, Search, Filter, Plus, Edit, Eye, ThumbsUp, ThumbsDown,
  Star, Clock, AlertTriangle, CheckCircle, Send, Image, Link
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface CommunityMetric {
  label: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  target?: number;
}

interface Post {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  likes: number;
  dislikes: number;
  comments: number;
  shares: number;
  type: 'announcement' | 'discussion' | 'question' | 'showcase';
  pinned: boolean;
  featured: boolean;
  images?: string[];
  tags: string[];
}

interface Member {
  id: string;
  username: string;
  role: 'admin' | 'moderator' | 'member' | 'new';
  joinDate: string;
  lastActive: string;
  posts: number;
  reputation: number;
  badges: string[];
  status: 'active' | 'inactive' | 'banned';
}

interface Campaign {
  id: string;
  name: string;
  type: 'content' | 'engagement' | 'growth' | 'retention';
  status: 'planning' | 'active' | 'completed' | 'paused';
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  reach: number;
  engagement: number;
  conversionRate: number;
}

interface Event {
  id: string;
  title: string;
  type: 'AMA' | 'workshop' | 'webinar' | 'contest';
  date: string;
  attendees: number;
  maxAttendees?: number;
  status: 'upcoming' | 'live' | 'completed' | 'cancelled';
  description: string;
}

const CommunityManagerPanel: React.FC = () => {
  const [metrics, setMetrics] = useState<CommunityMetric[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const mockMetrics: CommunityMetric[] = [
      {
        label: 'Total Members',
        value: 12847,
        change: 12.5,
        changeType: 'increase',
        target: 15000
      },
      {
        label: 'Daily Active Users',
        value: 3456,
        change: 8.2,
        changeType: 'increase',
        target: 4000
      },
      {
        label: 'Engagement Rate',
        value: 15.8,
        change: -2.3,
        changeType: 'decrease',
        target: 20
      },
      {
        label: 'Response Time',
        value: 2.3,
        change: -15.7,
        changeType: 'decrease',
        target: 1
      }
    ];

    const mockPosts: Post[] = [
      {
        id: '1',
        author: 'Sarah Chen',
        content: 'Exciting news! We just launched our new governance features. You can now vote on protocol upgrades directly in the app! 🗳️',
        timestamp: '2025-11-03T10:30:00Z',
        likes: 234,
        dislikes: 5,
        comments: 67,
        shares: 45,
        type: 'announcement',
        pinned: true,
        featured: true,
        tags: ['governance', 'update', 'features']
      },
      {
        id: '2',
        author: 'Marcus Rodriguez',
        content: 'Can someone explain how the new staking mechanism works? I\'m confused about the rewards calculation...',
        timestamp: '2025-11-03T09:15:00Z',
        likes: 12,
        dislikes: 1,
        comments: 23,
        shares: 3,
        type: 'question',
        pinned: false,
        featured: false,
        tags: ['staking', 'help', 'rewards']
      },
      {
        id: '3',
        author: 'Emily Watson',
        content: 'Just completed our first hackathon project! Built a DeFi yield aggregator that automatically rebalances across multiple protocols. Check it out! 🚀',
        timestamp: '2025-11-03T08:45:00Z',
        likes: 189,
        dislikes: 3,
        comments: 41,
        shares: 28,
        type: 'showcase',
        pinned: false,
        featured: true,
        images: ['project-screenshot.jpg'],
        tags: ['hackathon', 'defi', 'yield']
      }
    ];

    const mockMembers: Member[] = [
      {
        id: '1',
        username: 'crypto_whale_2024',
        role: 'moderator',
        joinDate: '2025-01-15T00:00:00Z',
        lastActive: '2025-11-03T11:00:00Z',
        posts: 234,
        reputation: 875,
        badges: ['Early Adopter', 'Bug Hunter', 'Mentor'],
        status: 'active'
      },
      {
        id: '2',
        username: 'defi_builder',
        role: 'member',
        joinDate: '2025-03-22T00:00:00Z',
        lastActive: '2025-11-03T10:30:00Z',
        posts: 89,
        reputation: 456,
        badges: ['Contributer'],
        status: 'active'
      },
      {
        id: '3',
        username: 'new_user_123',
        role: 'new',
        joinDate: '2025-11-01T00:00:00Z',
        lastActive: '2025-11-02T15:20:00Z',
        posts: 2,
        reputation: 12,
        badges: ['New Member'],
        status: 'active'
      }
    ];

    const mockCampaigns: Campaign[] = [
      {
        id: '1',
        name: 'User Referral Program',
        type: 'growth',
        status: 'active',
        startDate: '2025-10-01T00:00:00Z',
        endDate: '2025-12-31T00:00:00Z',
        budget: 50000,
        spent: 32450,
        reach: 45670,
        engagement: 8.5,
        conversionRate: 3.2
      },
      {
        id: '2',
        name: 'Educational Content Series',
        type: 'engagement',
        status: 'active',
        startDate: '2025-09-15T00:00:00Z',
        endDate: '2025-11-15T00:00:00Z',
        budget: 25000,
        spent: 18750,
        reach: 32100,
        engagement: 12.8,
        conversionRate: 5.1
      }
    ];

    const mockEvents: Event[] = [
      {
        id: '1',
        title: 'Weekly Community AMA',
        type: 'AMA',
        date: '2025-11-07T18:00:00Z',
        attendees: 342,
        maxAttendees: 500,
        status: 'upcoming',
        description: 'Join us for our weekly Ask Me Anything session with the founding team.'
      },
      {
        id: '2',
        title: 'DeFi Workshop: Yield Farming 101',
        type: 'workshop',
        date: '2025-11-10T20:00:00Z',
        attendees: 0,
        maxAttendees: 100,
        status: 'upcoming',
        description: 'Learn the basics of yield farming and DeFi strategies.'
      }
    ];

    setMetrics(mockMetrics);
    setPosts(mockPosts);
    setMembers(mockMembers);
    setCampaigns(mockCampaigns);
    setEvents(mockEvents);
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
    return num.toString();
  };

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'announcement': return 'bg-blue-100 text-blue-800';
      case 'discussion': return 'bg-green-100 text-green-800';
      case 'question': return 'bg-yellow-100 text-yellow-800';
      case 'showcase': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'moderator': return 'bg-blue-100 text-blue-800';
      case 'member': return 'bg-green-100 text-green-800';
      case 'new': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'live': case 'upcoming': case 'completed': 
        return 'bg-green-100 text-green-800';
      case 'paused': case 'planning':
        return 'bg-yellow-100 text-yellow-800';
      case 'banned': case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || post.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Community Manager Panel</h1>
            <p className="text-gray-600 mt-2">Engage, moderate, and grow your community</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Campaign
            </Button>
            <Button variant="outline">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Event
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{metric.label}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {metric.label.includes('Rate') || metric.label.includes('Time') 
                      ? metric.value.toString() 
                      : formatNumber(metric.value)
                    }
                    {metric.label.includes('Rate') && '%'}
                    {metric.label.includes('Time') && ' hrs'}
                  </p>
                  <div className={`flex items-center mt-1 text-sm ${
                    metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <TrendingUp className={`w-4 h-4 mr-1 ${metric.changeType === 'decrease' ? 'rotate-180' : ''}`} />
                    <span>{Math.abs(metric.change)}%</span>
                  </div>
                </div>
                <div className="p-3 rounded-full bg-blue-100">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Recent Posts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {posts.slice(0, 3).map((post) => (
                    <div key={post.id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-semibold">{post.author}</span>
                        <Badge className={getPostTypeColor(post.type)} variant="secondary">
                          {post.type}
                        </Badge>
                        {post.pinned && (
                          <Badge variant="outline">📌 Pinned</Badge>
                        )}
                      </div>
                      <p className="text-gray-700 text-sm mb-2 line-clamp-2">{post.content}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <ThumbsUp className="w-3 h-3 mr-1" />
                          {post.likes}
                        </span>
                        <span className="flex items-center">
                          <MessageSquare className="w-3 h-3 mr-1" />
                          {post.comments}
                        </span>
                        <span className="flex items-center">
                          <Share2 className="w-3 h-3 mr-1" />
                          {post.shares}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Member Growth */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Member Growth
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-white">
                    <div className="text-3xl font-bold">{formatNumber(metrics[0].value)}</div>
                    <div className="text-sm opacity-90">Total Members</div>
                    <div className="text-sm opacity-90 mt-1">
                      +{metrics[0].change}% this month
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatNumber(metrics[1].value)}
                      </div>
                      <div className="text-sm text-gray-600">Daily Active</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {members.filter(m => m.role === 'new').length}
                      </div>
                      <div className="text-sm text-gray-600">New Members</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Engagement Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Heart className="w-5 h-5 mr-2" />
                Engagement Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {posts.reduce((sum, post) => sum + post.likes, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Total Likes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {posts.reduce((sum, post) => sum + post.comments, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Comments</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {posts.reduce((sum, post) => sum + post.shares, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Shares</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {metrics[2].value}%
                  </div>
                  <div className="text-sm text-gray-600">Engagement Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          {/* Search and Filter */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search posts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="all">All Types</option>
                  <option value="announcement">Announcements</option>
                  <option value="discussion">Discussions</option>
                  <option value="question">Questions</option>
                  <option value="showcase">Showcase</option>
                </select>
                <Button variant="outline" className="flex items-center">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Posts List */}
          <div className="space-y-6">
            {filteredPosts.map((post) => (
              <Card key={post.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-semibold">{post.author}</span>
                          <Badge className={getPostTypeColor(post.type)} variant="secondary">
                            {post.type}
                          </Badge>
                          {post.pinned && (
                            <Badge variant="outline">📌 Pinned</Badge>
                          )}
                          {post.featured && (
                            <Star className="w-4 h-4 text-yellow-500" />
                          )}
                        </div>
                        <p className="text-gray-700 mb-3">{post.content}</p>
                        {post.images && post.images.length > 0 && (
                          <div className="flex space-x-2 mb-3">
                            {post.images.map((image, index) => (
                              <div key={index} className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                                <Image className="w-6 h-6 text-gray-500" />
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {post.tags.map((tag, index) => (
                            <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <span className="flex items-center">
                            <ThumbsUp className="w-4 h-4 mr-1" />
                            {post.likes}
                          </span>
                          <span className="flex items-center">
                            <MessageSquare className="w-4 h-4 mr-1" />
                            {post.comments}
                          </span>
                          <span className="flex items-center">
                            <Share2 className="w-4 h-4 mr-1" />
                            {post.shares}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date(post.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Community Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {members.map((member) => (
                  <div key={member.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="font-semibold text-lg">@{member.username}</span>
                            <Badge className={getRoleColor(member.role)}>
                              {member.role.toUpperCase()}
                            </Badge>
                            <Badge className={getStatusColor(member.status)}>
                              {member.status.toUpperCase()}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Joined:</span>
                              <div>{new Date(member.joinDate).toLocaleDateString()}</div>
                            </div>
                            <div>
                              <span className="font-medium">Last Active:</span>
                              <div>{new Date(member.lastActive).toLocaleDateString()}</div>
                            </div>
                            <div>
                              <span className="font-medium">Posts:</span>
                              <div>{member.posts}</div>
                            </div>
                            <div>
                              <span className="font-medium">Reputation:</span>
                              <div className="font-semibold text-yellow-600">{member.reputation}</div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-3">
                            {member.badges.map((badge, index) => (
                              <span key={index} className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">
                                🏆 {badge}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {campaigns.map((campaign) => (
              <Card key={campaign.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{campaign.name}</CardTitle>
                    <Badge className={getStatusColor(campaign.status)}>
                      {campaign.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-gray-600">Type:</span>
                        <div className="font-medium capitalize">{campaign.type}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Budget Used:</span>
                        <div className="font-medium">
                          ${formatNumber(campaign.spent)} / ${formatNumber(campaign.budget)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Budget Progress</span>
                        <span>{((campaign.spent / campaign.budget) * 100).toFixed(0)}%</span>
                      </div>
                      <Progress value={(campaign.spent / campaign.budget) * 100} className="h-2" />
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-bold text-blue-600">{formatNumber(campaign.reach)}</div>
                        <div className="text-gray-600">Reach</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-green-600">{campaign.engagement}%</div>
                        <div className="text-gray-600">Engagement</div>
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-purple-600">{campaign.conversionRate}%</div>
                        <div className="text-gray-600">Conversion</div>
                      </div>
                    </div>

                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Started: {new Date(campaign.startDate).toLocaleDateString()}</span>
                      <span>Ends: {new Date(campaign.endDate).toLocaleDateString()}</span>
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" className="flex-1">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {events.map((event) => (
              <Card key={event.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{event.title}</CardTitle>
                    <Badge className={getStatusColor(event.status)}>
                      {event.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{event.type}</Badge>
                      <span className="text-sm text-gray-600">
                        {new Date(event.date).toLocaleDateString()} at{' '}
                        {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-gray-700">{event.description}</p>

                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        {event.attendees} registered
                        {event.maxAttendees && ` / ${event.maxAttendees} max`}
                      </div>
                      {event.maxAttendees && (
                        <div className="w-24">
                          <Progress value={(event.attendees / event.maxAttendees) * 100} className="h-2" />
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" className="flex-1">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit Event
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CommunityManagerPanel;