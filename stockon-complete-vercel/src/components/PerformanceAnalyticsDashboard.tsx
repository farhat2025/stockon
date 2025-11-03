// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Cell
} from 'recharts';

interface PerformanceMetrics {
  agent_id: string;
  total_revenue: number;
  monthly_revenue: number;
  revenue_growth_rate: number;
  accuracy_score: number;
  user_satisfaction: number;
  uptime_percentage: number;
  total_users: number;
  active_users: number;
  overall_rank?: number;
  revenue_rank?: number;
  accuracy_rank?: number;
  satisfaction_rank?: number;
  growth_rank?: number;
}

interface LeaderboardEntry {
  rank: number;
  agent_id: string;
  agent_name: string;
  niche: string;
  score: number;
  previous_rank?: number;
  rank_change: number;
  badges: string[];
  achievements: string[];
  metrics: any;
}

interface PerformanceTrend {
  snapshot_date: string;
  revenue: number;
  accuracy: number;
  satisfaction: number;
  active_users: number;
}

const COLORS = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#8b5cf6',
  indigo: '#6366f1'
};

const PerformanceAnalyticsDashboard: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('overall');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [performanceReport, setPerformanceReport] = useState<any>(null);
  const [trends, setTrends] = useState<PerformanceTrend[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'leaderboard' | 'compare' | 'trends'>('dashboard');

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/performance-analytics`;

  useEffect(() => {
    loadAgents();
    loadLeaderboard();
  }, []);

  useEffect(() => {
    if (selectedAgent) {
      loadPerformanceReport();
      loadTrends();
    }
  }, [selectedAgent]);

  useEffect(() => {
    loadLeaderboard();
  }, [selectedCategory]);

  const loadAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('portfolio_agents')
        .select('*')
        .eq('status', 'active')
        .order('name');

      if (error) throw error;
      setAgents(data || []);
      if (data && data.length > 0 && !selectedAgent) {
        setSelectedAgent(data[0].id);
      }
    } catch (error) {
      console.error('Error loading agents:', error);
    }
  };

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${FUNCTION_URL}?action=get_leaderboard&category=${selectedCategory}&limit=50`
      );
      const result = await response.json();
      
      if (result.success) {
        setLeaderboard(result.leaderboard || []);
      }
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPerformanceReport = async () => {
    if (!selectedAgent) return;
    
    setLoading(true);
    try {
      const response = await fetch(
        `${FUNCTION_URL}?action=get_performance_report&agent_id=${selectedAgent}`
      );
      const result = await response.json();
      
      if (result.success) {
        setPerformanceReport(result.report);
      }
    } catch (error) {
      console.error('Error loading performance report:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTrends = async () => {
    if (!selectedAgent) return;
    
    try {
      const response = await fetch(
        `${FUNCTION_URL}?action=get_trends&agent_id=${selectedAgent}&days=30`
      );
      const result = await response.json();
      
      if (result.success) {
        setTrends(result.trends || []);
      }
    } catch (error) {
      console.error('Error loading trends:', error);
    }
  };

  const updateMetrics = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${FUNCTION_URL}?action=update_all_metrics`, {
        method: 'POST'
      });
      const result = await response.json();
      
      if (result.success) {
        alert('Metrics updated successfully!');
        await loadLeaderboard();
        if (selectedAgent) {
          await loadPerformanceReport();
        }
      }
    } catch (error) {
      console.error('Error updating metrics:', error);
      alert('Failed to update metrics');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    if (!performanceReport) return;
    
    const reportData = {
      agent_id: selectedAgent,
      agent_name: agents.find(a => a.id === selectedAgent)?.name,
      generated_at: new Date().toISOString(),
      metrics: performanceReport.current_metrics,
      rankings: performanceReport.rankings,
      comparison: performanceReport.comparison,
      insights: performanceReport.insights,
      trends: trends
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-report-${selectedAgent}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getRankColor = (rank?: number) => {
    if (!rank) return 'text-gray-500';
    if (rank === 1) return 'text-yellow-500';
    if (rank <= 3) return 'text-blue-500';
    if (rank <= 10) return 'text-green-500';
    return 'text-gray-500';
  };

  const getRankChangeIcon = (change: number) => {
    if (change > 0) return <span className="text-green-500">↑ {change}</span>;
    if (change < 0) return <span className="text-red-500">↓ {Math.abs(change)}</span>;
    return <span className="text-gray-400">−</span>;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Agent Selector */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Performance Dashboard</h3>
          <div className="flex items-center gap-4">
            <select
              value={selectedAgent || ''}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              {agents.map(agent => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
            <button
              onClick={updateMetrics}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Updating...' : 'Update Metrics'}
            </button>
            <button
              onClick={exportReport}
              disabled={!performanceReport}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
            >
              Export Report
            </button>
          </div>
        </div>
      </div>

      {performanceReport && (
        <>
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Overall Rank"
              value={`#${performanceReport.rankings.overall || 'N/A'}`}
              icon="🏆"
              color="text-yellow-600"
            />
            <MetricCard
              title="Total Revenue"
              value={formatCurrency(performanceReport.current_metrics.total_revenue)}
              subtitle={`Rank: #${performanceReport.rankings.revenue}`}
              icon="💰"
              color="text-green-600"
            />
            <MetricCard
              title="Accuracy Score"
              value={formatPercentage(performanceReport.current_metrics.accuracy_score)}
              subtitle={`Rank: #${performanceReport.rankings.accuracy}`}
              icon="🎯"
              color="text-blue-600"
            />
            <MetricCard
              title="User Satisfaction"
              value={formatPercentage(performanceReport.current_metrics.user_satisfaction)}
              subtitle={`Rank: #${performanceReport.rankings.satisfaction}`}
              icon="⭐"
              color="text-purple-600"
            />
          </div>

          {/* Badges & Achievements */}
          {(performanceReport.badges.length > 0 || performanceReport.achievements.length > 0) && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Badges & Achievements</h3>
              <div className="space-y-4">
                {performanceReport.badges.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Badges</h4>
                    <div className="flex flex-wrap gap-2">
                      {performanceReport.badges.map((badge: string, index: number) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 rounded-full text-sm font-medium"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {performanceReport.achievements.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Achievements</h4>
                    <div className="flex flex-wrap gap-2">
                      {performanceReport.achievements.map((achievement: string, index: number) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 rounded-full text-sm"
                        >
                          {achievement}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Performance Comparison */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Performance vs Industry Benchmark</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ComparisonCard
                title="Revenue"
                value={formatCurrency(performanceReport.comparison.revenue.value)}
                benchmark={formatCurrency(performanceReport.comparison.revenue.benchmark)}
                difference={performanceReport.comparison.revenue.percentage}
                status={performanceReport.comparison.revenue.status}
              />
              <ComparisonCard
                title="Accuracy"
                value={formatPercentage(performanceReport.comparison.accuracy.value)}
                benchmark={formatPercentage(performanceReport.comparison.accuracy.benchmark)}
                difference={performanceReport.comparison.accuracy.percentage}
                status={performanceReport.comparison.accuracy.status}
              />
              <ComparisonCard
                title="Satisfaction"
                value={formatPercentage(performanceReport.comparison.satisfaction.value)}
                benchmark={formatPercentage(performanceReport.comparison.satisfaction.benchmark)}
                difference={performanceReport.comparison.satisfaction.percentage}
                status={performanceReport.comparison.satisfaction.status}
              />
              <ComparisonCard
                title="Growth Rate"
                value={formatPercentage(performanceReport.comparison.growth.value)}
                benchmark={formatPercentage(performanceReport.comparison.growth.benchmark)}
                difference={performanceReport.comparison.growth.percentage}
                status={performanceReport.comparison.growth.status}
              />
            </div>
          </div>

          {/* Insights */}
          {performanceReport.insights && performanceReport.insights.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">📊 Performance Insights</h3>
              <ul className="space-y-2">
                {performanceReport.insights.map((insight: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span className="text-gray-700">{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Performance Radar Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Multi-Dimensional Performance</h3>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={[
                {
                  metric: 'Revenue',
                  value: Math.min(100, (performanceReport.current_metrics.total_revenue / 100000) * 100),
                  benchmark: Math.min(100, (performanceReport.benchmarks.avg_revenue / 100000) * 100)
                },
                {
                  metric: 'Accuracy',
                  value: performanceReport.current_metrics.accuracy_score,
                  benchmark: performanceReport.benchmarks.avg_accuracy || 85
                },
                {
                  metric: 'Satisfaction',
                  value: performanceReport.current_metrics.user_satisfaction,
                  benchmark: performanceReport.benchmarks.avg_satisfaction || 80
                },
                {
                  metric: 'Uptime',
                  value: performanceReport.current_metrics.uptime_percentage,
                  benchmark: 95
                },
                {
                  metric: 'Growth',
                  value: Math.min(100, performanceReport.current_metrics.revenue_growth_rate),
                  benchmark: performanceReport.benchmarks.avg_growth_rate || 15
                }
              ]}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar name="Your Performance" dataKey="value" stroke={COLORS.primary} fill={COLORS.primary} fillOpacity={0.6} />
                <Radar name="Industry Average" dataKey="benchmark" stroke={COLORS.warning} fill={COLORS.warning} fillOpacity={0.3} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );

  const renderLeaderboard = () => (
    <div className="space-y-6">
      {/* Category Selector */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">🏆 Leaderboard</h3>
          <div className="flex gap-2">
            {['overall', 'revenue', 'accuracy', 'satisfaction', 'growth'].map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rank
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Agent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Change
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Accuracy
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Satisfaction
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Badges
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                    Loading leaderboard...
                  </td>
                </tr>
              ) : leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                    No leaderboard data available
                  </td>
                </tr>
              ) : (
                leaderboard.map((entry) => (
                  <tr
                    key={entry.agent_id}
                    className={`hover:bg-gray-50 ${entry.rank <= 3 ? 'bg-yellow-50' : ''}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-2xl font-bold ${getRankColor(entry.rank)}`}>
                        #{entry.rank}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{entry.agent_name}</div>
                        <div className="text-sm text-gray-500">{entry.niche}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-gray-900">
                        {entry.score.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRankChangeIcon(entry.rank_change)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(entry.metrics.revenue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPercentage(entry.metrics.accuracy)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPercentage(entry.metrics.satisfaction)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {entry.badges.slice(0, 2).map((badge, idx) => (
                          <span key={idx} className="text-xs" title={badge}>
                            {badge.split(' ')[0]}
                          </span>
                        ))}
                        {entry.badges.length > 2 && (
                          <span className="text-xs text-gray-500">+{entry.badges.length - 2}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderTrends = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">📈 Performance Trends (Last 30 Days)</h3>
        
        {trends.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No trend data available
          </div>
        ) : (
          <>
            {/* Revenue Trend */}
            <div className="mb-8">
              <h4 className="text-md font-medium mb-4">Revenue Trend</h4>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="snapshot_date" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Area type="monotone" dataKey="revenue" stroke={COLORS.success} fill={COLORS.success} fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Multi-Metric Trend */}
            <div className="mb-8">
              <h4 className="text-md font-medium mb-4">Performance Metrics</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="snapshot_date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="accuracy" stroke={COLORS.primary} name="Accuracy %" />
                  <Line type="monotone" dataKey="satisfaction" stroke={COLORS.purple} name="Satisfaction %" />
                  <Line type="monotone" dataKey="uptime" stroke={COLORS.success} name="Uptime %" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* User Growth */}
            <div>
              <h4 className="text-md font-medium mb-4">User Growth</h4>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="snapshot_date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="active_users" fill={COLORS.indigo} name="Active Users" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const renderCompare = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">🔍 Compare Agents</h3>
      <div className="text-center py-12 text-gray-500">
        <p>Multi-agent comparison coming soon!</p>
        <p className="text-sm mt-2">Select multiple agents to compare their performance side-by-side</p>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          📊 Performance Analytics & Leaderboard
        </h1>
        <p className="text-gray-600">
          Track agent performance across multiple metrics and compete on the leaderboard
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
            { id: 'trends', label: 'Trends', icon: '📈' },
            { id: 'compare', label: 'Compare', icon: '🔍' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'leaderboard' && renderLeaderboard()}
      {activeTab === 'trends' && renderTrends()}
      {activeTab === 'compare' && renderCompare()}
    </div>
  );
};

// Helper Components

const MetricCard: React.FC<{
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  color: string;
}> = ({ title, value, subtitle, icon, color }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between mb-2">
      <span className="text-2xl">{icon}</span>
      <h3 className="text-sm font-medium text-gray-600">{title}</h3>
    </div>
    <div className={`text-3xl font-bold ${color} mb-1`}>{value}</div>
    {subtitle && <div className="text-sm text-gray-500">{subtitle}</div>}
  </div>
);

const ComparisonCard: React.FC<{
  title: string;
  value: string;
  benchmark: string;
  difference: number;
  status: string;
}> = ({ title, value, benchmark, difference, status }) => {
  const getStatusColor = () => {
    if (status === 'above') return 'text-green-600';
    if (status === 'below') return 'text-red-600';
    return 'text-gray-600';
  };

  const getStatusIcon = () => {
    if (status === 'above') return '📈';
    if (status === 'below') return '📉';
    return '➡️';
  };

  return (
    <div className="border rounded-lg p-4">
      <h4 className="text-sm font-medium text-gray-600 mb-2">{title}</h4>
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          <div className="text-xs text-gray-500">vs {benchmark} avg</div>
        </div>
        <div className={`text-right ${getStatusColor()}`}>
          <div className="text-2xl">{getStatusIcon()}</div>
          <div className="text-sm font-medium">
            {difference > 0 ? '+' : ''}{difference.toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalyticsDashboard;
