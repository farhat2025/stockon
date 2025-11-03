import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Target, Users, DollarSign, MousePointer, Eye,
  Calendar, Mail, Share2, Search, Filter, Plus, BarChart3,
  PieChart, Activity, Zap, Globe, Smartphone, Monitor,
  ThumbsUp, MessageSquare, ExternalLink, Play, Pause
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface MetricCard {
  label: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  target?: number;
  unit?: string;
}

interface Campaign {
  id: string;
  name: string;
  type: 'awareness' | 'conversion' | 'retention' | 'acquisition';
  status: 'active' | 'paused' | 'completed' | 'draft';
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
}

interface Channel {
  name: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  roi: number;
  status: 'active' | 'paused' | 'inactive';
}

interface LeadSource {
  source: string;
  leads: number;
  quality: number; // 1-100 score
  cost: number;
  conversionRate: number;
  trend: 'up' | 'down' | 'stable';
}

interface ContentPiece {
  id: string;
  title: string;
  type: 'blog' | 'video' | 'social' | 'email' | 'infographic';
  status: 'draft' | 'scheduled' | 'published' | 'archived';
  publishedDate?: string;
  views: number;
  engagement: number;
  shares: number;
  reach: number;
  performance: 'excellent' | 'good' | 'average' | 'poor';
}

const MarketingGrowthCenter: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricCard[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [leadSources, setLeadSources] = useState<LeadSource[]>([]);
  const [contentPieces, setContentPieces] = useState<ContentPiece[]>([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    const mockMetrics: MetricCard[] = [
      {
        label: 'Total Revenue',
        value: 156789,
        change: 23.5,
        changeType: 'increase',
        target: 200000,
        unit: 'USD'
      },
      {
        label: 'New Customers',
        value: 1247,
        change: 18.2,
        changeType: 'increase',
        target: 1500,
        unit: 'customers'
      },
      {
        label: 'Conversion Rate',
        value: 3.45,
        change: -0.8,
        changeType: 'decrease',
        target: 4.0,
        unit: '%'
      },
      {
        label: 'Customer Acquisition Cost',
        value: 42.50,
        change: -12.3,
        changeType: 'decrease',
        target: 35,
        unit: 'USD'
      }
    ];

    const mockCampaigns: Campaign[] = [
      {
        id: '1',
        name: 'Holiday Promotion 2025',
        type: 'conversion',
        status: 'active',
        startDate: '2025-10-01T00:00:00Z',
        endDate: '2025-12-31T00:00:00Z',
        budget: 50000,
        spent: 32450,
        impressions: 2456789,
        clicks: 45678,
        conversions: 1234,
        ctr: 1.86,
        cpc: 0.71,
        roas: 4.2
      },
      {
        id: '2',
        name: 'Product Launch Awareness',
        type: 'awareness',
        status: 'active',
        startDate: '2025-11-01T00:00:00Z',
        endDate: '2025-11-30T00:00:00Z',
        budget: 25000,
        spent: 18750,
        impressions: 1567890,
        clicks: 23456,
        conversions: 567,
        ctr: 1.5,
        cpc: 0.80,
        roas: 2.8
      }
    ];

    const mockChannels: Channel[] = [
      {
        name: 'Google Ads',
        spend: 15420,
        impressions: 890456,
        clicks: 12456,
        conversions: 345,
        roi: 3.2,
        status: 'active'
      },
      {
        name: 'Facebook Ads',
        spend: 12300,
        impressions: 678901,
        clicks: 9876,
        conversions: 234,
        roi: 2.8,
        status: 'active'
      },
      {
        name: 'Email Marketing',
        spend: 2500,
        impressions: 0,
        clicks: 4567,
        conversions: 189,
        roi: 12.4,
        status: 'active'
      },
      {
        name: 'Content Marketing',
        spend: 8000,
        impressions: 234567,
        clicks: 3456,
        conversions: 89,
        roi: 4.1,
        status: 'active'
      },
      {
        name: 'Affiliate Program',
        spend: 5600,
        impressions: 123456,
        clicks: 2345,
        conversions: 156,
        roi: 6.7,
        status: 'active'
      }
    ];

    const mockLeadSources: LeadSource[] = [
      {
        source: 'Organic Search',
        leads: 567,
        quality: 85,
        cost: 15.50,
        conversionRate: 4.2,
        trend: 'up'
      },
      {
        source: 'Paid Search',
        leads: 345,
        quality: 78,
        cost: 45.60,
        conversionRate: 3.8,
        trend: 'stable'
      },
      {
        source: 'Social Media',
        leads: 289,
        quality: 72,
        cost: 32.40,
        conversionRate: 2.9,
        trend: 'up'
      },
      {
        source: 'Email Campaigns',
        leads: 234,
        quality: 91,
        cost: 8.90,
        conversionRate: 6.1,
        trend: 'up'
      },
      {
        source: 'Referral',
        leads: 156,
        quality: 88,
        cost: 12.30,
        conversionRate: 5.4,
        trend: 'stable'
      }
    ];

    const mockContentPieces: ContentPiece[] = [
      {
        id: '1',
        title: '10 DeFi Trends Shaping 2026',
        type: 'blog',
        status: 'published',
        publishedDate: '2025-11-01T00:00:00Z',
        views: 12456,
        engagement: 8.7,
        shares: 234,
        reach: 45670,
        performance: 'excellent'
      },
      {
        id: '2',
        title: 'How to Stake Your Tokens Safely',
        type: 'video',
        status: 'published',
        publishedDate: '2025-10-28T00:00:00Z',
        views: 8765,
        engagement: 12.3,
        shares: 189,
        reach: 23456,
        performance: 'good'
      },
      {
        id: '3',
        title: 'Weekly Community Update #45',
        type: 'social',
        status: 'scheduled',
        publishedDate: '2025-11-05T00:00:00Z',
        views: 0,
        engagement: 0,
        shares: 0,
        reach: 0,
        performance: 'average'
      }
    ];

    setMetrics(mockMetrics);
    setCampaigns(mockCampaigns);
    setChannels(mockChannels);
    setLeadSources(mockLeadSources);
    setContentPieces(mockContentPieces);
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
    return num.toString();
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: num >= 1000 ? 'compact' : 'standard'
    }).format(num);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'published': case 'completed':
        return 'bg-green-100 text-green-800';
      case 'paused': case 'scheduled':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft': case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'average': return 'text-yellow-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel.toLowerCase()) {
      case 'google ads': return <Search className="w-5 h-5 text-blue-600" />;
      case 'facebook ads': return <Share2 className="w-5 h-5 text-blue-500" />;
      case 'email marketing': return <Mail className="w-5 h-5 text-green-600" />;
      case 'content marketing': return <BarChart3 className="w-5 h-5 text-purple-600" />;
      case 'affiliate program': return <Users className="w-5 h-5 text-orange-600" />;
      default: return <Target className="w-5 h-5 text-gray-600" />;
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'blog': return <FileText className="w-5 h-5 text-blue-600" />;
      case 'video': return <Play className="w-5 h-5 text-red-600" />;
      case 'social': return <Share2 className="w-5 h-5 text-purple-600" />;
      case 'email': return <Mail className="w-5 h-5 text-green-600" />;
      case 'infographic': return <PieChart className="w-5 h-5 text-orange-600" />;
      default: return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Marketing & Growth Center</h1>
            <p className="text-gray-600 mt-2">Campaign management and growth analytics</p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Campaign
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
                    {metric.unit === 'USD' ? formatCurrency(metric.value) : 
                     metric.unit === '%' ? `${metric.value}%` :
                     formatNumber(metric.value)}
                  </p>
                  <div className={`flex items-center mt-1 text-sm ${
                    metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <TrendingUp className={`w-4 h-4 mr-1 ${metric.changeType === 'decrease' ? 'rotate-180' : ''}`} />
                    <span>{Math.abs(metric.change)}%</span>
                  </div>
                </div>
                <div className="p-3 rounded-full bg-blue-100">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              {metric.target && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Progress to target</span>
                    <span>{((metric.value / metric.target) * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={(metric.value / metric.target) * 100} className="h-2" />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="channels">Channels</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="leads">Lead Generation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performing Channels */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Top Performing Channels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {channels.slice(0, 5).map((channel, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getChannelIcon(channel.name)}
                        <div>
                          <h3 className="font-semibold">{channel.name}</h3>
                          <p className="text-sm text-gray-600">
                            {formatNumber(channel.clicks)} clicks • {channel.conversions} conversions
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{channel.roi}x ROAS</div>
                        <div className="text-sm text-gray-600">{formatCurrency(channel.spend)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="w-5 h-5 mr-2" />
                  Active Campaigns
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campaigns.filter(c => c.status === 'active').map((campaign) => (
                    <div key={campaign.id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{campaign.name}</h3>
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Budget:</span>
                          <div className="font-medium">{formatCurrency(campaign.budget)}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Spent:</span>
                          <div className="font-medium">{formatCurrency(campaign.spent)}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Conversions:</span>
                          <div className="font-medium">{campaign.conversions}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">ROAS:</span>
                          <div className="font-bold text-green-600">{campaign.roas}x</div>
                        </div>
                      </div>
                      <div className="mt-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Budget Used</span>
                          <span>{((campaign.spent / campaign.budget) * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={(campaign.spent / campaign.budget) * 100} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {formatNumber(channels.reduce((sum, ch) => sum + ch.impressions, 0))}
                  </div>
                  <div className="text-sm text-gray-600">Total Impressions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {formatNumber(channels.reduce((sum, ch) => sum + ch.clicks, 0))}
                  </div>
                  <div className="text-sm text-gray-600">Total Clicks</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {channels.reduce((sum, ch) => sum + ch.conversions, 0)}
                  </div>
                  <div className="text-sm text-gray-600">Conversions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {(channels.reduce((sum, ch) => sum + ch.roi, 0) / channels.length).toFixed(1)}x
                  </div>
                  <div className="text-sm text-gray-600">Average ROAS</div>
                </div>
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
                    <CardTitle className="flex items-center">
                      <Target className="w-5 h-5 mr-2" />
                      {campaign.name}
                    </CardTitle>
                    <Badge className={getStatusColor(campaign.status)}>
                      {campaign.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Type:</span>
                        <div className="font-medium capitalize">{campaign.type}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Duration:</span>
                        <div className="font-medium">
                          {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Impressions:</span>
                        <div className="font-medium">{formatNumber(campaign.impressions)}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Clicks:</span>
                        <div className="font-medium">{formatNumber(campaign.clicks)}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">CTR:</span>
                        <div className="font-medium">{campaign.ctr}%</div>
                      </div>
                      <div>
                        <span className="text-gray-600">CPC:</span>
                        <div className="font-medium">{formatCurrency(campaign.cpc)}</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Budget Progress</span>
                        <span>{((campaign.spent / campaign.budget) * 100).toFixed(0)}%</span>
                      </div>
                      <Progress value={(campaign.spent / campaign.budget) * 100} className="h-2" />
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-blue-600">{campaign.conversions}</div>
                        <div className="text-xs text-gray-600">Conversions</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-green-600">{campaign.roas}x</div>
                        <div className="text-xs text-gray-600">ROAS</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-purple-600">{campaign.ctr}%</div>
                        <div className="text-xs text-gray-600">CTR</div>
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Settings className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="channels" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="w-5 h-5 mr-2" />
                Marketing Channels Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {channels.map((channel, index) => (
                  <div key={index} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        {getChannelIcon(channel.name)}
                        <div>
                          <h3 className="font-semibold text-lg">{channel.name}</h3>
                          <Badge className={getStatusColor(channel.status)}>
                            {channel.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">{channel.roi}x</div>
                        <div className="text-sm text-gray-600">ROAS</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                      <div>
                        <span className="text-sm text-gray-600">Spend</span>
                        <div className="font-semibold">{formatCurrency(channel.spend)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Impressions</span>
                        <div className="font-semibold">{formatNumber(channel.impressions)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Clicks</span>
                        <div className="font-semibold">{formatNumber(channel.clicks)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Conversions</span>
                        <div className="font-semibold">{channel.conversions}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Cost/Conv</span>
                        <div className="font-semibold">
                          {formatCurrency(channel.spend / channel.conversions)}
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <BarChart3 className="w-4 h-4 mr-1" />
                        Analytics
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4 mr-1" />
                        Settings
                      </Button>
                      <Button size="sm" variant={channel.status === 'active' ? 'destructive' : 'default'}>
                        {channel.status === 'active' ? (
                          <>
                            <Pause className="w-4 h-4 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 mr-1" />
                            Activate
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {contentPieces.map((content) => (
              <Card key={content.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      {getContentIcon(content.type)}
                      <span className="ml-2 text-base">{content.title}</span>
                    </CardTitle>
                    <Badge className={getStatusColor(content.status)}>
                      {content.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span>Type:</span>
                      <Badge variant="outline" className="capitalize">{content.type}</Badge>
                    </div>
                    
                    {content.publishedDate && (
                      <div className="flex items-center justify-between text-sm">
                        <span>Published:</span>
                        <span>{new Date(content.publishedDate).toLocaleDateString()}</span>
                      </div>
                    )}

                    {content.status === 'published' && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Views:</span>
                          <span className="font-medium">{formatNumber(content.views)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Engagement:</span>
                          <span className="font-medium">{content.engagement}%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Shares:</span>
                          <span className="font-medium">{content.shares}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Reach:</span>
                          <span className="font-medium">{formatNumber(content.reach)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Performance:</span>
                          <span className={`font-medium ${getPerformanceColor(content.performance)}`}>
                            {content.performance.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-2 pt-4">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Share
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Lead Generation Sources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {leadSources.map((source, index) => (
                  <div key={index} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Target className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{source.source}</h3>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">Quality Score:</span>
                            <div className="flex items-center space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <div
                                  key={i}
                                  className={`w-2 h-2 rounded-full ${
                                    i < Math.floor(source.quality / 20) ? 'bg-yellow-400' : 'bg-gray-300'
                                  }`}
                                />
                              ))}
                              <span className="text-sm font-medium">{source.quality}/100</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getTrendIcon(source.trend)}
                        <Badge variant="outline">{source.trend.toUpperCase()}</Badge>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <span className="text-sm text-gray-600">Leads</span>
                        <div className="text-xl font-bold">{source.leads}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Cost per Lead</span>
                        <div className="text-xl font-bold">{formatCurrency(source.cost)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Conversion Rate</span>
                        <div className="text-xl font-bold">{source.conversionRate}%</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">ROI</span>
                        <div className="text-xl font-bold text-green-600">
                          {((source.conversionRate * source.quality / 100) * 10).toFixed(1)}x
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <BarChart3 className="w-4 h-4 mr-1" />
                        Analytics
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4 mr-1" />
                        Optimize
                      </Button>
                    </div>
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

export default MarketingGrowthCenter;