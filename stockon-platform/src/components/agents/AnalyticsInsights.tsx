import React, { useState, useEffect } from 'react';
import { 
  BarChart3, TrendingUp, TrendingDown, Users, DollarSign, 
  Activity, Target, PieChart, LineChart, Calendar, 
  Download, Filter, RefreshCw, AlertCircle, Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface MetricData {
  label: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  target?: number;
  unit?: string;
}

interface ChartData {
  date: string;
  value: number;
  category?: string;
}

interface Insight {
  id: string;
  type: 'opportunity' | 'risk' | 'anomaly' | 'trend';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  timestamp: string;
  actionable: boolean;
}

interface Report {
  id: string;
  name: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  generatedAt: string;
  metrics: MetricData[];
  insights: Insight[];
}

const AnalyticsInsights: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [revenueChartData, setRevenueChartData] = useState<ChartData[]>([]);
  const [userGrowthData, setUserGrowthData] = useState<ChartData[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const mockMetrics: MetricData[] = [
      {
        label: 'Total Revenue',
        value: 2456789,
        change: 15.3,
        changeType: 'increase',
        target: 3000000,
        unit: 'USD'
      },
      {
        label: 'Active Users',
        value: 45782,
        change: 8.7,
        changeType: 'increase',
        target: 50000,
        unit: 'users'
      },
      {
        label: 'Conversion Rate',
        value: 3.42,
        change: -0.8,
        changeType: 'decrease',
        target: 4.5,
        unit: '%'
      },
      {
        label: 'Customer Acquisition Cost',
        value: 45.67,
        change: -12.3,
        changeType: 'decrease',
        target: 35,
        unit: 'USD'
      },
      {
        label: 'Lifetime Value',
        value: 892.45,
        change: 6.2,
        changeType: 'increase',
        target: 1000,
        unit: 'USD'
      },
      {
        label: 'Churn Rate',
        value: 2.1,
        change: -0.5,
        changeType: 'decrease',
        target: 1.5,
        unit: '%'
      }
    ];

    const mockRevenueData: ChartData[] = [
      { date: '2025-10-01', value: 125000 },
      { date: '2025-10-02', value: 132000 },
      { date: '2025-10-03', value: 128000 },
      { date: '2025-10-04', value: 145000 },
      { date: '2025-10-05', value: 156000 },
      { date: '2025-10-06', value: 149000 },
      { date: '2025-10-07', value: 167000 },
    ];

    const mockUserGrowthData: ChartData[] = [
      { date: '2025-10-01', value: 42000 },
      { date: '2025-10-02', value: 42100 },
      { date: '2025-10-03', value: 42350 },
      { date: '2025-10-04', value: 42800 },
      { date: '2025-10-05', value: 43200 },
      { date: '2025-10-06', value: 43900 },
      { date: '2025-10-07', value: 44750 },
    ];

    const mockInsights: Insight[] = [
      {
        id: '1',
        type: 'opportunity',
        title: 'Mobile Conversion Up 25%',
        description: 'Mobile app users are converting at 25% higher rate than web users. Consider increasing mobile marketing budget.',
        impact: 'high',
        confidence: 89,
        timestamp: '2025-11-03T10:30:00Z',
        actionable: true
      },
      {
        id: '2',
        type: 'risk',
        title: 'Increased Churn in Premium Tier',
        description: 'Premium tier churn increased by 15% this month. Investigate pricing and feature satisfaction.',
        impact: 'high',
        confidence: 94,
        timestamp: '2025-11-03T09:15:00Z',
        actionable: true
      },
      {
        id: '3',
        type: 'anomaly',
        title: 'Unusual Traffic Spike',
        description: 'Traffic from organic search increased by 340% in the last 48 hours. Verify data quality.',
        impact: 'medium',
        confidence: 67,
        timestamp: '2025-11-03T08:00:00Z',
        actionable: false
      },
      {
        id: '4',
        type: 'trend',
        title: 'Seasonal Pattern Detected',
        description: 'Q4 shows consistent 20% revenue increase. Prepare capacity and marketing for next year.',
        impact: 'medium',
        confidence: 92,
        timestamp: '2025-11-02T16:45:00Z',
        actionable: true
      }
    ];

    const mockReports: Report[] = [
      {
        id: '1',
        name: 'Monthly Performance Report',
        type: 'monthly',
        generatedAt: '2025-11-01T09:00:00Z',
        metrics: mockMetrics,
        insights: mockInsights
      },
      {
        id: '2',
        name: 'Weekly Growth Analysis',
        type: 'weekly',
        generatedAt: '2025-10-28T09:00:00Z',
        metrics: mockMetrics,
        insights: mockInsights.slice(0, 2)
      }
    ];

    setMetrics(mockMetrics);
    setRevenueChartData(mockRevenueData);
    setUserGrowthData(mockUserGrowthData);
    setInsights(mockInsights);
    setReports(mockReports);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: value >= 1000000 ? 'compact' : 'standard'
    }).format(value);
  };

  const formatNumber = (value: number, unit?: string) => {
    if (unit === 'USD') return formatCurrency(value);
    if (unit === '%') return `${value.toFixed(2)}%`;
    if (unit === 'users') return value.toLocaleString();
    return value.toFixed(2);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'risk': return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'anomaly': return <Activity className="w-5 h-5 text-yellow-600" />;
      case 'trend': return <LineChart className="w-5 h-5 text-blue-600" />;
      default: return <BarChart3 className="w-5 h-5 text-gray-600" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'opportunity': return 'border-green-200 bg-green-50';
      case 'risk': return 'border-red-200 bg-red-50';
      case 'anomaly': return 'border-yellow-200 bg-yellow-50';
      case 'trend': return 'border-blue-200 bg-blue-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const getImpactBadgeColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics & Insights</h1>
            <p className="text-gray-600 mt-2">Data-driven insights and performance analytics</p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing}
              variant="outline"
              className="flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button className="flex items-center">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {metrics.map((metric, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-gray-600">{metric.label}</h3>
                    {metric.target && (
                      <Badge variant="outline">
                        Target: {formatNumber(metric.target, metric.unit)}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatNumber(metric.value, metric.unit)}
                      </p>
                      <div className={`flex items-center mt-1 ${
                        metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {metric.changeType === 'increase' ? 
                          <TrendingUp className="w-4 h-4 mr-1" /> :
                          <TrendingDown className="w-4 h-4 mr-1" />
                        }
                        <span className="text-sm font-medium">
                          {Math.abs(metric.change)}%
                        </span>
                      </div>
                    </div>
                    {metric.target && (
                      <div className="text-right">
                        <div className="text-xs text-gray-500 mb-1">
                          Progress to target
                        </div>
                        <div className="w-16">
                          <Progress 
                            value={(metric.value / metric.target) * 100} 
                            className="h-2" 
                          />
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          {((metric.value / metric.target) * 100).toFixed(0)}%
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <LineChart className="w-5 h-5 mr-2" />
                  Revenue Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-end justify-center p-6">
                  <div className="text-white text-center">
                    <div className="text-3xl font-bold">
                      {formatCurrency(revenueChartData[revenueChartData.length - 1]?.value || 0)}
                    </div>
                    <div className="text-sm mt-2">Latest Daily Revenue</div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-7 gap-2">
                  {revenueChartData.map((data, index) => (
                    <div key={index} className="text-center">
                      <div 
                        className="bg-blue-500 rounded-t"
                        style={{ 
                          height: `${(data.value / Math.max(...revenueChartData.map(d => d.value))) * 40}px` 
                        }}
                      />
                      <div className="text-xs text-gray-600 mt-1">
                        {new Date(data.date).getDate()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  User Growth
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-end justify-center p-6">
                  <div className="text-white text-center">
                    <div className="text-3xl font-bold">
                      {userGrowthData[userGrowthData.length - 1]?.value.toLocaleString()}
                    </div>
                    <div className="text-sm mt-2">Active Users</div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {userGrowthData.slice(-3).map((data, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{new Date(data.date).toLocaleDateString()}</span>
                      <span className="font-medium">{data.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2" />
                AI-Powered Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {insights.map((insight) => (
                  <div key={insight.id} className={`p-6 rounded-lg border ${getInsightColor(insight.type)}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="p-2 bg-white rounded-full">
                          {getInsightIcon(insight.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-lg">{insight.title}</h3>
                            <Badge className={getImpactBadgeColor(insight.impact)}>
                              {insight.impact.toUpperCase()} IMPACT
                            </Badge>
                            {insight.actionable && (
                              <Badge variant="outline">Actionable</Badge>
                            )}
                          </div>
                          <p className="text-gray-700 mb-3">{insight.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>Confidence: {insight.confidence}%</span>
                            <span>•</span>
                            <span>{new Date(insight.timestamp).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {reports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{report.name}</span>
                    <Badge variant="outline">{report.type}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-sm text-gray-600">
                      Generated: {new Date(report.generatedAt).toLocaleString()}
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium">Key Metrics</h4>
                      {report.metrics.slice(0, 3).map((metric, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{metric.label}</span>
                          <span className="font-medium">
                            {formatNumber(metric.value, metric.unit)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Top Insights</h4>
                      {report.insights.slice(0, 2).map((insight, index) => (
                        <div key={index} className="flex items-start space-x-2 text-sm">
                          {getInsightIcon(insight.type)}
                          <span>{insight.title}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" className="flex-1">
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Forecast</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-8 bg-blue-50 rounded-lg">
                    <div className="text-3xl font-bold text-blue-600">$2.8M</div>
                    <div className="text-sm text-gray-600 mt-2">Projected next month</div>
                    <div className="text-sm text-green-600 mt-1">+14.2% growth</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Conservative estimate</span>
                      <span className="font-medium">$2.4M</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Most likely</span>
                      <span className="font-medium">$2.8M</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Optimistic estimate</span>
                      <span className="font-medium">$3.2M</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Growth Forecast</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-8 bg-green-50 rounded-lg">
                    <div className="text-3xl font-bold text-green-600">52.3K</div>
                    <div className="text-sm text-gray-600 mt-2">Projected next month</div>
                    <div className="text-sm text-green-600 mt-1">+14.5% growth</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Conservative estimate</span>
                      <span className="font-medium">48.5K</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Most likely</span>
                      <span className="font-medium">52.3K</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Optimistic estimate</span>
                      <span className="font-medium">56.8K</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Prediction Confidence</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">87%</div>
                  <div className="text-sm text-gray-600">Revenue Accuracy</div>
                  <Progress value={87} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">92%</div>
                  <div className="text-sm text-gray-600">User Growth Accuracy</div>
                  <Progress value={92} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">78%</div>
                  <div className="text-sm text-gray-600">Overall Confidence</div>
                  <Progress value={78} className="mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsInsights;