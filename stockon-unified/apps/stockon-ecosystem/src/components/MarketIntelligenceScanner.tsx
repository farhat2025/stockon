// ============================================
// IMPROVEMENT #17: PREDICTIVE MARKET INTELLIGENCE SCANNER
// Component: MarketIntelligenceScanner.tsx
// ============================================
// AI-powered market trend analysis and opportunity prediction dashboard
// Created: 2025-10-30

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Target, AlertTriangle, Activity, 
  BarChart3, Zap, Clock, DollarSign, Users, 
  Bell, RefreshCw, Download, Eye, ChevronRight,
  Search, Filter, Award, Shield, Sparkles
} from 'lucide-react';

const SUPABASE_URL = 'https://uarsjurrcchaxxrvqgcm.supabase.co';
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/market-intelligence`;

interface MarketTrend {
  id: string;
  trend_name: string;
  category: string;
  description: string;
  trend_strength: number;
  growth_rate: number;
  market_size_estimate: number;
  time_horizon: 'short' | 'medium' | 'long';
  status: 'emerging' | 'active' | 'declining' | 'archived';
  confidence_score: number;
  keywords: string[];
  last_updated: string;
}

interface Opportunity {
  id: string;
  opportunity_name: string;
  description: string;
  category: string;
  target_market: string;
  estimated_demand: number;
  competition_level: 'low' | 'medium' | 'high';
  revenue_potential: number;
  confidence_score: number;
  timing_score: number;
  risk_factors: string[];
  success_factors: string[];
  recommended_features: string[];
  market_entry_strategy: string;
  status: string;
}

interface Competitor {
  id: string;
  competitor_name: string;
  category: string;
  product_description: string;
  pricing_model: string;
  market_share: number;
  strengths: string[];
  weaknesses: string[];
  sentiment_score: number;
  threat_level: 'low' | 'medium' | 'high' | 'critical';
  opportunity_gaps: string[];
}

interface IntelligenceReport {
  id: string;
  report_type: string;
  title: string;
  summary: string;
  key_insights: string[];
  recommendations: string[];
  confidence_level: 'low' | 'medium' | 'high';
  action_items: any[];
  report_data: any;
  generated_at: string;
}

const MarketIntelligenceScanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'opportunities' | 'competitive' | 'reports'>('dashboard');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  
  const [trends, setTrends] = useState<MarketTrend[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [reports, setReports] = useState<IntelligenceReport[]>([]);
  
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  // Load dashboard data
  const loadDashboard = async () => {
    setLoading(true);
    try {
      const response = await fetch(FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_dashboard' })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setTrends(result.data.trends || []);
        setOpportunities(result.data.opportunities || []);
        setCompetitors(result.data.competitors || []);
        setReports(result.data.reports || []);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  // Trigger market scan
  const scanMarket = async () => {
    setScanning(true);
    try {
      const response = await fetch(FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'scan_market' })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Reload dashboard after scan
        await loadDashboard();
      }
    } catch (error) {
      console.error('Error scanning market:', error);
    } finally {
      setScanning(false);
    }
  };

  // Generate new report
  const generateReport = async () => {
    setLoading(true);
    try {
      const response = await fetch(FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_report' })
      });
      
      const result = await response.json();
      
      if (result.success) {
        await loadDashboard();
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Helper functions
  const getStrengthColor = (strength: number) => {
    if (strength >= 0.8) return 'text-green-600 bg-green-100';
    if (strength >= 0.6) return 'text-blue-600 bg-blue-100';
    if (strength >= 0.4) return 'text-yellow-600 bg-yellow-100';
    return 'text-gray-600 bg-gray-100';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.75) return 'text-green-600 bg-green-50 border-green-200';
    if (confidence >= 0.5) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getThreatColor = (threat: string) => {
    if (threat === 'critical') return 'text-red-700 bg-red-100 border-red-300';
    if (threat === 'high') return 'text-orange-700 bg-orange-100 border-orange-300';
    if (threat === 'medium') return 'text-yellow-700 bg-yellow-100 border-yellow-300';
    return 'text-green-700 bg-green-100 border-green-300';
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000000) return `$${(value / 1000000000).toFixed(1)}B`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value}`;
  };

  const categories = ['all', ...Array.from(new Set(trends.map(t => t.category)))];

  const filteredTrends = trends.filter(t => 
    (selectedCategory === 'all' || t.category === selectedCategory) &&
    (searchTerm === '' || t.trend_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
     t.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredOpportunities = opportunities.filter(o =>
    (selectedCategory === 'all' || o.category === selectedCategory) &&
    (searchTerm === '' || o.opportunity_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // High-confidence alerts
  const highConfidenceOpportunities = opportunities.filter(o => 
    o.confidence_score >= 0.75 && o.timing_score >= 0.8
  ).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
                <Sparkles className="w-10 h-10 text-indigo-600" />
                Market Intelligence Scanner
              </h1>
              <p className="text-gray-600 mt-2">
                AI-powered market trend analysis and opportunity prediction
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setAlertsEnabled(!alertsEnabled)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  alertsEnabled 
                    ? 'bg-green-100 border-green-300 text-green-700' 
                    : 'bg-gray-100 border-gray-300 text-gray-500'
                }`}
              >
                <Bell className={`w-5 h-5 ${alertsEnabled ? 'animate-pulse' : ''}`} />
              </button>
              <button
                onClick={scanMarket}
                disabled={scanning}
                className="px-5 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-5 h-5 ${scanning ? 'animate-spin' : ''}`} />
                {scanning ? 'Scanning...' : 'Scan Market'}
              </button>
              <button
                onClick={generateReport}
                className="px-5 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                Generate Report
              </button>
            </div>
          </div>

          {/* Alerts Banner */}
          {alertsEnabled && highConfidenceOpportunities > 0 && (
            <div className="bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-300 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-6 h-6 text-green-700 animate-pulse" />
                <div>
                  <p className="text-green-900 font-semibold">
                    {highConfidenceOpportunities} High-Confidence Opportunities Detected!
                  </p>
                  <p className="text-green-700 text-sm">
                    Market conditions are optimal. Review opportunities tab for details.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('opportunities')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
              >
                View Now
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Active Trends</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{trends.length}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-blue-500 opacity-80" />
            </div>
            <p className="text-sm text-gray-500 mt-3">
              {trends.filter(t => t.status === 'emerging').length} emerging
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Opportunities</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{opportunities.length}</p>
              </div>
              <Target className="w-12 h-12 text-green-500 opacity-80" />
            </div>
            <p className="text-sm text-gray-500 mt-3">
              {highConfidenceOpportunities} high-confidence
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Competitors</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{competitors.length}</p>
              </div>
              <Shield className="w-12 h-12 text-orange-500 opacity-80" />
            </div>
            <p className="text-sm text-gray-500 mt-3">
              {competitors.filter(c => c.threat_level === 'high' || c.threat_level === 'critical').length} high threat
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Reports</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{reports.length}</p>
              </div>
              <BarChart3 className="w-12 h-12 text-purple-500 opacity-80" />
            </div>
            <p className="text-sm text-gray-500 mt-3">
              {reports.filter(r => r.confidence_level === 'high').length} high confidence
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search trends, opportunities, competitors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-600" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg p-2 mb-8">
          <div className="flex gap-2">
            {[
              { key: 'dashboard', label: 'Dashboard', icon: Activity },
              { key: 'opportunities', label: 'Opportunities', icon: Target },
              { key: 'competitive', label: 'Competitive', icon: Shield },
              { key: 'reports', label: 'Reports', icon: BarChart3 }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                  activeTab === tab.key
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-20">
            <RefreshCw className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 text-lg">Loading market intelligence...</p>
          </div>
        ) : (
          <>
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-7 h-7 text-indigo-600" />
                  Market Trends
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredTrends.slice(0, 6).map(trend => (
                    <div key={trend.id} className="bg-white rounded-xl shadow-lg p-6 border-2 border-gray-100 hover:border-indigo-300 transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900">{trend.trend_name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{trend.description}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStrengthColor(trend.trend_strength)}`}>
                          {(trend.trend_strength * 100).toFixed(0)}%
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500">Growth Rate</p>
                          <p className="text-lg font-bold text-green-600">+{trend.growth_rate.toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Market Size</p>
                          <p className="text-lg font-bold text-blue-600">{formatCurrency(trend.market_size_estimate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Horizon</p>
                          <p className="text-lg font-bold text-purple-600 capitalize">{trend.time_horizon}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-2">
                          {trend.keywords.slice(0, 3).map((keyword, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                              {keyword}
                            </span>
                          ))}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          trend.status === 'active' ? 'bg-green-100 text-green-700' :
                          trend.status === 'emerging' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {trend.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Opportunities Tab */}
            {activeTab === 'opportunities' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Target className="w-7 h-7 text-green-600" />
                  Predicted Opportunities
                </h2>
                <div className="space-y-6">
                  {filteredOpportunities.map(opp => (
                    <div key={opp.id} className={`bg-white rounded-xl shadow-lg p-6 border-2 ${getConfidenceColor(opp.confidence_score)}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{opp.opportunity_name}</h3>
                            {opp.confidence_score >= 0.75 && opp.timing_score >= 0.8 && (
                              <Award className="w-6 h-6 text-yellow-500 animate-bounce" />
                            )}
                          </div>
                          <p className="text-gray-700">{opp.description}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-blue-50 rounded-lg p-3">
                          <p className="text-xs text-blue-600 font-medium mb-1">Confidence</p>
                          <p className="text-2xl font-bold text-blue-700">{(opp.confidence_score * 100).toFixed(0)}%</p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-3">
                          <p className="text-xs text-green-600 font-medium mb-1">Timing</p>
                          <p className="text-2xl font-bold text-green-700">{(opp.timing_score * 100).toFixed(0)}%</p>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-3">
                          <p className="text-xs text-purple-600 font-medium mb-1">Revenue</p>
                          <p className="text-2xl font-bold text-purple-700">{formatCurrency(opp.revenue_potential)}</p>
                        </div>
                        <div className="bg-orange-50 rounded-lg p-3">
                          <p className="text-xs text-orange-600 font-medium mb-1">Competition</p>
                          <p className="text-2xl font-bold text-orange-700 capitalize">{opp.competition_level}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900 mb-2">✅ Success Factors</p>
                          <ul className="space-y-1">
                            {opp.success_factors.slice(0, 3).map((factor, idx) => (
                              <li key={idx} className="text-sm text-green-700 flex items-start gap-2">
                                <span className="text-green-600">•</span>
                                {factor}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 mb-2">⚠️ Risk Factors</p>
                          <ul className="space-y-1">
                            {opp.risk_factors.slice(0, 3).map((risk, idx) => (
                              <li key={idx} className="text-sm text-red-700 flex items-start gap-2">
                                <span className="text-red-600">•</span>
                                {risk}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="bg-indigo-50 rounded-lg p-4">
                        <p className="text-sm font-semibold text-indigo-900 mb-2">🎯 Market Entry Strategy</p>
                        <p className="text-sm text-indigo-800">{opp.market_entry_strategy}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Competitive Tab */}
            {activeTab === 'competitive' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Shield className="w-7 h-7 text-orange-600" />
                  Competitive Landscape
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {competitors.map(comp => (
                    <div key={comp.id} className={`bg-white rounded-xl shadow-lg p-6 border-2 ${getThreatColor(comp.threat_level)}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{comp.competitor_name}</h3>
                          <p className="text-sm text-gray-600">{comp.product_description}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getThreatColor(comp.threat_level)}`}>
                          {comp.threat_level}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500">Pricing</p>
                          <p className="text-sm font-semibold text-gray-900">{comp.pricing_model}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Market Share</p>
                          <p className="text-sm font-semibold text-gray-900">{comp.market_share?.toFixed(1)}%</p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm font-semibold text-gray-900 mb-2">💪 Strengths</p>
                        <div className="flex flex-wrap gap-2">
                          {comp.strengths?.slice(0, 3).map((strength, idx) => (
                            <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                              {strength}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-900 mb-2">🎯 Opportunity Gaps</p>
                        <div className="flex flex-wrap gap-2">
                          {comp.opportunity_gaps?.slice(0, 3).map((gap, idx) => (
                            <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                              {gap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-7 h-7 text-purple-600" />
                  Intelligence Reports
                </h2>
                <div className="space-y-6">
                  {reports.map(report => (
                    <div key={report.id} className="bg-white rounded-xl shadow-lg p-6 border-2 border-gray-100">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900">{report.title}</h3>
                          <p className="text-gray-600 mt-2">{report.summary}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          report.confidence_level === 'high' ? 'bg-green-100 text-green-700' :
                          report.confidence_level === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {report.confidence_level} confidence
                        </span>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm font-semibold text-gray-900 mb-3">💡 Key Insights</p>
                        <div className="space-y-2">
                          {report.key_insights.map((insight, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                              <span className="text-indigo-600 font-bold">•</span>
                              <span>{insight}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm font-semibold text-gray-900 mb-3">📋 Recommendations</p>
                        <div className="space-y-2">
                          {report.recommendations.map((rec, idx) => (
                            <div key={idx} className="bg-blue-50 rounded-lg p-3 text-sm text-blue-900">
                              {rec}
                            </div>
                          ))}
                        </div>
                      </div>

                      {report.action_items && report.action_items.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-gray-900 mb-3">✓ Action Items</p>
                          <div className="space-y-2">
                            {report.action_items.map((item: any, idx: number) => (
                              <div key={idx} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">{item.action}</p>
                                  {item.estimated_effort && (
                                    <p className="text-xs text-gray-600 mt-1">Effort: {item.estimated_effort}</p>
                                  )}
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                    item.priority === 'high' ? 'bg-red-100 text-red-700' :
                                    item.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-green-100 text-green-700'
                                  }`}>
                                    {item.priority}
                                  </span>
                                  {item.deadline && (
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {new Date(item.deadline).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MarketIntelligenceScanner;
