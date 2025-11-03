// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

// =====================================================
// TypeScript Interfaces
// =====================================================

interface APIEndpoint {
  id: string;
  agent_id: string;
  owner_id: string;
  endpoint_slug: string;
  api_name: string;
  description: string;
  category: string;
  documentation: string;
  sample_code_curl: string;
  sample_code_javascript: string;
  sample_code_python: string;
  pricing_model: string;
  price_per_call: number;
  free_tier_limit: number;
  rate_limit_per_minute: number;
  rate_limit_per_hour: number;
  total_calls: number;
  total_revenue: number;
  avg_response_time_ms: number;
  success_rate: number;
  active_subscribers: number;
  status: string;
  is_featured: boolean;
  avg_rating?: string;
  review_count?: number;
}

interface APIKey {
  id: string;
  key_prefix: string;
  key_name: string;
  monthly_quota: number;
  current_month_usage: number;
  is_active: boolean;
  last_used_at: string;
  created_at: string;
}

interface UsageStats {
  total_calls: number;
  total_cost: number;
  daily_stats: {
    [date: string]: {
      calls: number;
      cost: number;
      errors: number;
    };
  };
}

interface RevenueShare {
  id: string;
  period_start: string;
  period_end: string;
  total_calls: number;
  gross_revenue: number;
  platform_fee_amount: number;
  owner_share_amount: number;
  payout_status: string;
  api_endpoints: {
    api_name: string;
    endpoint_slug: string;
  };
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const CATEGORIES = ['Analytics', 'Automation', 'Research', 'Content', 'AI/ML', 'Data Processing'];

// =====================================================
// Main Component
// =====================================================

const AgentMarketplace: React.FC = () => {
  const [activeView, setActiveView] = useState<'browse' | 'developer' | 'owner'>('browse');
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            🚀 Agent-as-a-Service Marketplace
          </h1>
          <p className="text-slate-300">
            Monetize your AI agents or integrate powerful APIs into your applications
          </p>
        </div>

        {/* Navigation */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveView('browse')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeView === 'browse'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🔍 Browse APIs
          </button>
          <button
            onClick={() => setActiveView('developer')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeView === 'developer'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            👨‍💻 Developer Dashboard
          </button>
          <button
            onClick={() => setActiveView('owner')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeView === 'owner'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            💰 Revenue Dashboard
          </button>
        </div>

        {/* Content Views */}
        {activeView === 'browse' && <BrowseAPIsView />}
        {activeView === 'developer' && <DeveloperDashboardView />}
        {activeView === 'owner' && <RevenueDashboardView />}
      </div>
    </div>
  );
};

// =====================================================
// Browse APIs View
// =====================================================

const BrowseAPIsView: React.FC = () => {
  const [apis, setApis] = useState<APIEndpoint[]>([]);
  const [selectedAPI, setSelectedAPI] = useState<APIEndpoint | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState('popularity');

  useEffect(() => {
    loadAPIs();
  }, [selectedCategory, sortBy]);

  const loadAPIs = async () => {
    setLoading(true);
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (sortBy) params.append('sort', sortBy);

      const response = await fetch(
        `${supabaseUrl}/functions/v1/agent-marketplace/browse?${params.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
          }
        }
      );

      const result = await response.json();
      setApis(result.data || []);
    } catch (error) {
      console.error('Error loading APIs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAPIs = apis.filter(api =>
    api.api_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    api.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium mb-2">🔍 Search APIs</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or description..."
              className="w-full px-4 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">📂 Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium mb-2">🔄 Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
            >
              <option value="popularity">Most Popular</option>
              <option value="newest">Newest</option>
              <option value="price_low">Price: Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* API Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-slate-400">Loading APIs...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAPIs.map(api => (
            <APICard key={api.id} api={api} onClick={() => setSelectedAPI(api)} />
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && filteredAPIs.length === 0 && (
        <div className="text-center py-12 bg-slate-800 rounded-xl">
          <p className="text-slate-400 text-lg">No APIs found matching your criteria</p>
        </div>
      )}

      {/* API Details Modal */}
      {selectedAPI && (
        <APIDetailsModal api={selectedAPI} onClose={() => setSelectedAPI(null)} />
      )}
    </div>
  );
};

// =====================================================
// API Card Component
// =====================================================

const APICard: React.FC<{ api: APIEndpoint; onClick: () => void }> = ({ api, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-slate-800 rounded-xl p-6 shadow-xl hover:shadow-2xl transition-all cursor-pointer hover:scale-105 border border-slate-700 hover:border-blue-500"
    >
      {/* Featured Badge */}
      {api.is_featured && (
        <div className="inline-block bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-3">
          ⭐ FEATURED
        </div>
      )}

      {/* API Name */}
      <h3 className="text-xl font-bold mb-2">{api.api_name}</h3>
      
      {/* Category */}
      <div className="inline-block bg-blue-900 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full mb-3">
        {api.category}
      </div>

      {/* Description */}
      <p className="text-slate-300 text-sm mb-4 line-clamp-3">{api.description}</p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-700 rounded-lg p-3">
          <div className="text-xs text-slate-400">Calls</div>
          <div className="text-lg font-bold">{api.total_calls.toLocaleString()}</div>
        </div>
        <div className="bg-slate-700 rounded-lg p-3">
          <div className="text-xs text-slate-400">Success Rate</div>
          <div className="text-lg font-bold text-green-400">{api.success_rate}%</div>
        </div>
      </div>

      {/* Rating */}
      {api.avg_rating && (
        <div className="flex items-center gap-2 mb-3">
          <div className="text-yellow-400 font-bold">⭐ {api.avg_rating}</div>
          <div className="text-slate-400 text-sm">({api.review_count} reviews)</div>
        </div>
      )}

      {/* Pricing */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-700">
        <div>
          <div className="text-xs text-slate-400">Starting at</div>
          <div className="text-lg font-bold text-green-400">
            ${api.price_per_call.toFixed(4)}/call
          </div>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition-all">
          View Details →
        </button>
      </div>
    </div>
  );
};

// =====================================================
// API Details Modal
// =====================================================

const APIDetailsModal: React.FC<{ api: APIEndpoint; onClose: () => void }> = ({ api, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'docs' | 'playground'>('overview');
  const [testInput, setTestInput] = useState('{\n  "example": "data"\n}');
  const [testOutput, setTestOutput] = useState('');

  const runTest = () => {
    setTestOutput('{\n  "status": "success",\n  "data": {\n    "result": "Test response"\n  }\n}');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-slate-800 rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-bold mb-2">{api.api_name}</h2>
            <p className="text-slate-300">{api.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-6 pt-4 border-b border-slate-700">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 font-semibold transition-all ${
              activeTab === 'overview'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={`px-4 py-2 font-semibold transition-all ${
              activeTab === 'docs'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            📚 Documentation
          </button>
          <button
            onClick={() => setActiveTab('playground')}
            className={`px-4 py-2 font-semibold transition-all ${
              activeTab === 'playground'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🎮 Playground
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Key Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="text-sm text-slate-400 mb-1">Total Calls</div>
                  <div className="text-2xl font-bold">{api.total_calls.toLocaleString()}</div>
                </div>
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="text-sm text-slate-400 mb-1">Success Rate</div>
                  <div className="text-2xl font-bold text-green-400">{api.success_rate}%</div>
                </div>
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="text-sm text-slate-400 mb-1">Avg Response</div>
                  <div className="text-2xl font-bold">{api.avg_response_time_ms}ms</div>
                </div>
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="text-sm text-slate-400 mb-1">Subscribers</div>
                  <div className="text-2xl font-bold text-blue-400">{api.active_subscribers}</div>
                </div>
              </div>

              {/* Pricing */}
              <div className="bg-slate-700 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">💵 Pricing</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-800 rounded-lg p-4 border border-slate-600">
                    <div className="text-lg font-bold mb-2">Free Tier</div>
                    <div className="text-3xl font-bold text-green-400 mb-2">$0</div>
                    <div className="text-sm text-slate-400">{api.free_tier_limit} calls/month</div>
                  </div>
                  <div className="bg-slate-800 rounded-lg p-4 border-2 border-blue-500">
                    <div className="text-lg font-bold mb-2">Pay Per Call</div>
                    <div className="text-3xl font-bold text-blue-400 mb-2">
                      ${api.price_per_call.toFixed(4)}
                    </div>
                    <div className="text-sm text-slate-400">per API call</div>
                  </div>
                  <div className="bg-slate-800 rounded-lg p-4 border border-slate-600">
                    <div className="text-lg font-bold mb-2">Enterprise</div>
                    <div className="text-3xl font-bold text-purple-400 mb-2">Custom</div>
                    <div className="text-sm text-slate-400">Contact for pricing</div>
                  </div>
                </div>
              </div>

              {/* Rate Limits */}
              <div className="bg-slate-700 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">⚡ Rate Limits</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-slate-400">Per Minute</div>
                    <div className="text-2xl font-bold">{api.rate_limit_per_minute}</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Per Hour</div>
                    <div className="text-2xl font-bold">{api.rate_limit_per_hour}</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400">Per Day</div>
                    <div className="text-2xl font-bold">{api.rate_limit_per_day}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="space-y-6">
              {/* Documentation */}
              <div className="prose prose-invert max-w-none">
                <div className="bg-slate-700 rounded-lg p-6">
                  <h3 className="text-xl font-bold mb-4">📚 API Documentation</h3>
                  <div className="whitespace-pre-wrap text-slate-300">
                    {api.documentation || 'Documentation coming soon...'}
                  </div>
                </div>
              </div>

              {/* Code Examples */}
              <div className="space-y-4">
                <h3 className="text-xl font-bold">💻 Code Examples</h3>
                
                {/* cURL */}
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <div className="font-semibold">cURL</div>
                    <button className="text-sm text-blue-400 hover:text-blue-300">Copy</button>
                  </div>
                  <pre className="text-sm text-green-400 overflow-x-auto">
                    {api.sample_code_curl || `curl -X POST https://api.example.com/v1/${api.endpoint_slug} \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"data": "example"}'`}
                  </pre>
                </div>

                {/* JavaScript */}
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <div className="font-semibold">JavaScript</div>
                    <button className="text-sm text-blue-400 hover:text-blue-300">Copy</button>
                  </div>
                  <pre className="text-sm text-green-400 overflow-x-auto">
                    {api.sample_code_javascript || `const response = await fetch('https://api.example.com/v1/${api.endpoint_slug}', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ data: 'example' })
});
const result = await response.json();`}
                  </pre>
                </div>

                {/* Python */}
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <div className="font-semibold">Python</div>
                    <button className="text-sm text-blue-400 hover:text-blue-300">Copy</button>
                  </div>
                  <pre className="text-sm text-green-400 overflow-x-auto">
                    {api.sample_code_python || `import requests

response = requests.post(
    'https://api.example.com/v1/${api.endpoint_slug}',
    headers={'Authorization': 'Bearer YOUR_API_KEY'},
    json={'data': 'example'}
)
result = response.json()`}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'playground' && (
            <div className="space-y-6">
              <div className="bg-yellow-900 border border-yellow-600 rounded-lg p-4">
                <p className="text-yellow-200">
                  ⚠️ Note: This is a testing playground. Generate an API key from the Developer Dashboard to make real requests.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Input */}
                <div>
                  <label className="block text-sm font-medium mb-2">📝 Request Body</label>
                  <textarea
                    value={testInput}
                    onChange={(e) => setTestInput(e.target.value)}
                    className="w-full h-64 px-4 py-3 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none font-mono text-sm"
                  />
                </div>

                {/* Output */}
                <div>
                  <label className="block text-sm font-medium mb-2">📤 Response</label>
                  <div className="w-full h-64 px-4 py-3 bg-slate-900 rounded-lg border border-slate-600 font-mono text-sm overflow-auto">
                    {testOutput ? (
                      <pre className="text-green-400">{testOutput}</pre>
                    ) : (
                      <div className="text-slate-500">Response will appear here...</div>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={runTest}
                className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition-all"
              >
                🚀 Run Test Request
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-slate-800 border-t border-slate-700 p-6 flex gap-4">
          <button className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition-all">
            🔑 Get API Key
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// =====================================================
// Developer Dashboard View
// =====================================================

const DeveloperDashboardView: React.FC = () => {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKeyData, setNewKeyData] = useState({ name: '', quota: 10000 });
  const [generatedKey, setGeneratedKey] = useState<string>('');

  // Mock developer ID (in real app, get from auth)
  const developerId = 'dev-123';

  useEffect(() => {
    loadDeveloperData();
  }, []);

  const loadDeveloperData = async () => {
    setLoading(true);
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

      // Load API keys
      const keysResponse = await fetch(
        `${supabaseUrl}/functions/v1/agent-marketplace/keys?developer_id=${developerId}`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
          }
        }
      );
      const keysResult = await keysResponse.json();
      setApiKeys(keysResult.data || []);

      // Load usage stats
      const statsResponse = await fetch(
        `${supabaseUrl}/functions/v1/agent-marketplace/analytics/usage?developer_id=${developerId}&days=30`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
          }
        }
      );
      const statsResult = await statsResponse.json();
      setUsageStats(statsResult.data);
    } catch (error) {
      console.error('Error loading developer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateNewKey = async () => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(
        `${supabaseUrl}/functions/v1/agent-marketplace/keys/generate`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            developer_id: developerId,
            key_name: newKeyData.name,
            monthly_quota: newKeyData.quota
          })
        }
      );

      const result = await response.json();
      setGeneratedKey(result.data.api_key);
      loadDeveloperData();
    } catch (error) {
      console.error('Error generating API key:', error);
    }
  };

  const revokeKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      return;
    }

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      await fetch(
        `${supabaseUrl}/functions/v1/agent-marketplace/keys/${keyId}/revoke`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
          }
        }
      );
      loadDeveloperData();
    } catch (error) {
      console.error('Error revoking key:', error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-slate-400">Loading dashboard...</p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = usageStats?.daily_stats ? Object.entries(usageStats.daily_stats).map(([date, stats]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    calls: stats.calls,
    cost: stats.cost,
    errors: stats.errors
  })) : [];

  return (
    <div className="space-y-6">
      {/* Usage Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 shadow-xl">
          <div className="text-sm text-blue-200 mb-1">Total API Calls</div>
          <div className="text-4xl font-bold">{usageStats?.total_calls.toLocaleString() || 0}</div>
          <div className="text-sm text-blue-200 mt-2">Last 30 days</div>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-xl p-6 shadow-xl">
          <div className="text-sm text-green-200 mb-1">Total Spent</div>
          <div className="text-4xl font-bold">${usageStats?.total_cost.toFixed(2) || '0.00'}</div>
          <div className="text-sm text-green-200 mt-2">Last 30 days</div>
        </div>

        <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl p-6 shadow-xl">
          <div className="text-sm text-purple-200 mb-1">Active API Keys</div>
          <div className="text-4xl font-bold">{apiKeys.filter(k => k.is_active).length}</div>
          <div className="text-sm text-purple-200 mt-2">Total: {apiKeys.length}</div>
        </div>
      </div>

      {/* Usage Chart */}
      {chartData.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4">📈 Usage Analytics</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="calls"
                stackId="1"
                stroke="#3b82f6"
                fill="#3b82f6"
                name="API Calls"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* API Keys Section */}
      <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">🔑 API Keys</h3>
          <button
            onClick={() => setShowNewKeyModal(true)}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition-all"
          >
            + Generate New Key
          </button>
        </div>

        {/* Keys List */}
        <div className="space-y-4">
          {apiKeys.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              No API keys yet. Generate your first key to get started!
            </div>
          ) : (
            apiKeys.map(key => (
              <div key={key.id} className="bg-slate-700 rounded-lg p-4 flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="font-semibold">{key.key_name}</div>
                    <div className={`px-2 py-1 rounded text-xs ${
                      key.is_active ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
                    }`}>
                      {key.is_active ? 'Active' : 'Revoked'}
                    </div>
                  </div>
                  <div className="text-sm text-slate-400 font-mono">{key.key_prefix}...</div>
                  <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Usage: </span>
                      <span className="font-semibold">
                        {key.current_month_usage.toLocaleString()} / {key.monthly_quota.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Last used: </span>
                      <span>{key.last_used_at ? new Date(key.last_used_at).toLocaleDateString() : 'Never'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Created: </span>
                      <span>{new Date(key.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  {/* Usage Bar */}
                  <div className="mt-3">
                    <div className="w-full bg-slate-600 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          (key.current_month_usage / key.monthly_quota) > 0.9
                            ? 'bg-red-500'
                            : (key.current_month_usage / key.monthly_quota) > 0.7
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min((key.current_month_usage / key.monthly_quota) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {key.is_active && (
                  <button
                    onClick={() => revokeKey(key.id)}
                    className="ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-semibold transition-all"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Key Modal */}
      {showNewKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-2xl font-bold mb-4">Generate New API Key</h3>

            {generatedKey ? (
              <div className="space-y-4">
                <div className="bg-yellow-900 border border-yellow-600 rounded-lg p-4">
                  <p className="text-yellow-200 text-sm">
                    ⚠️ Save this key securely! It will only be shown once.
                  </p>
                </div>

                <div className="bg-slate-700 rounded-lg p-4">
                  <label className="block text-sm text-slate-400 mb-2">Your API Key</label>
                  <div className="bg-slate-900 rounded p-3 font-mono text-sm break-all text-green-400">
                    {generatedKey}
                  </div>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedKey);
                    alert('API key copied to clipboard!');
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-semibold transition-all"
                >
                  📋 Copy to Clipboard
                </button>

                <button
                  onClick={() => {
                    setShowNewKeyModal(false);
                    setGeneratedKey('');
                    setNewKeyData({ name: '', quota: 10000 });
                  }}
                  className="w-full bg-slate-700 hover:bg-slate-600 py-2 rounded-lg font-semibold transition-all"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Key Name</label>
                  <input
                    type="text"
                    value={newKeyData.name}
                    onChange={(e) => setNewKeyData({ ...newKeyData, name: e.target.value })}
                    placeholder="e.g., Production Key"
                    className="w-full px-4 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Monthly Quota</label>
                  <select
                    value={newKeyData.quota}
                    onChange={(e) => setNewKeyData({ ...newKeyData, quota: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value={1000}>1,000 calls/month</option>
                    <option value={10000}>10,000 calls/month</option>
                    <option value={100000}>100,000 calls/month</option>
                    <option value={1000000}>1,000,000 calls/month</option>
                  </select>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={generateNewKey}
                    disabled={!newKeyData.name}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 py-2 rounded-lg font-semibold transition-all"
                  >
                    Generate Key
                  </button>
                  <button
                    onClick={() => {
                      setShowNewKeyModal(false);
                      setNewKeyData({ name: '', quota: 10000 });
                    }}
                    className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// =====================================================
// Revenue Dashboard View (for API Owners)
// =====================================================

const RevenueDashboardView: React.FC = () => {
  const [revenueShares, setRevenueShares] = useState<RevenueShare[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [pendingPayout, setPendingPayout] = useState(0);

  // Mock owner ID (in real app, get from auth)
  const ownerId = 'owner-123';

  useEffect(() => {
    loadRevenueData();
  }, []);

  const loadRevenueData = async () => {
    setLoading(true);
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(
        `${supabaseUrl}/functions/v1/agent-marketplace/revenue/shares?owner_id=${ownerId}`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
          }
        }
      );

      const result = await response.json();
      setRevenueShares(result.data?.shares || []);
      setTotalEarnings(result.data?.total_earnings || 0);
      setPendingPayout(result.data?.pending_payout || 0);
    } catch (error) {
      console.error('Error loading revenue data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-slate-400">Loading revenue data...</p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = revenueShares.slice(0, 12).reverse().map(share => ({
    period: new Date(share.period_end).toLocaleDateString('en-US', { month: 'short' }),
    revenue: parseFloat(share.owner_share_amount.toString()),
    calls: share.total_calls
  }));

  return (
    <div className="space-y-6">
      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-xl p-6 shadow-xl">
          <div className="text-sm text-green-200 mb-1">Total Earnings</div>
          <div className="text-4xl font-bold">${totalEarnings.toFixed(2)}</div>
          <div className="text-sm text-green-200 mt-2">All time</div>
        </div>

        <div className="bg-gradient-to-br from-yellow-600 to-yellow-800 rounded-xl p-6 shadow-xl">
          <div className="text-sm text-yellow-200 mb-1">Pending Payout</div>
          <div className="text-4xl font-bold">${pendingPayout.toFixed(2)}</div>
          <div className="text-sm text-yellow-200 mt-2">Will be paid soon</div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 shadow-xl">
          <div className="text-sm text-blue-200 mb-1">Revenue Share</div>
          <div className="text-4xl font-bold">70%</div>
          <div className="text-sm text-blue-200 mt-2">Platform: 30%</div>
        </div>
      </div>

      {/* Revenue Chart */}
      {chartData.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4">💰 Revenue History</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="period" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
              />
              <Legend />
              <Bar dataKey="revenue" fill="#10b981" name="Revenue ($)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Revenue Shares Table */}
      <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
        <h3 className="text-xl font-bold mb-4">📊 Revenue Breakdown</h3>

        {revenueShares.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            No revenue data yet. Publish your first agent as an API to start earning!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-slate-700">
                  <th className="pb-3 font-semibold">Period</th>
                  <th className="pb-3 font-semibold">API</th>
                  <th className="pb-3 font-semibold text-right">Calls</th>
                  <th className="pb-3 font-semibold text-right">Gross Revenue</th>
                  <th className="pb-3 font-semibold text-right">Platform Fee</th>
                  <th className="pb-3 font-semibold text-right">Your Share</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {revenueShares.map(share => (
                  <tr key={share.id} className="border-b border-slate-700">
                    <td className="py-3 text-sm">
                      {new Date(share.period_start).toLocaleDateString()} - {new Date(share.period_end).toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <div className="font-semibold">{share.api_endpoints.api_name}</div>
                      <div className="text-xs text-slate-400">{share.api_endpoints.endpoint_slug}</div>
                    </td>
                    <td className="py-3 text-right">{share.total_calls.toLocaleString()}</td>
                    <td className="py-3 text-right font-semibold">${parseFloat(share.gross_revenue.toString()).toFixed(2)}</td>
                    <td className="py-3 text-right text-red-400">-${parseFloat(share.platform_fee_amount.toString()).toFixed(2)}</td>
                    <td className="py-3 text-right font-bold text-green-400">${parseFloat(share.owner_share_amount.toString()).toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        share.payout_status === 'paid'
                          ? 'bg-green-900 text-green-300'
                          : share.payout_status === 'pending'
                          ? 'bg-yellow-900 text-yellow-300'
                          : 'bg-slate-700 text-slate-300'
                      }`}>
                        {share.payout_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payout Information */}
      <div className="bg-slate-800 rounded-xl p-6 shadow-xl">
        <h3 className="text-xl font-bold mb-4">💳 Payout Information</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-slate-300">Payout Schedule</span>
            <span className="font-semibold">Monthly (1st of each month)</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-300">Minimum Payout</span>
            <span className="font-semibold">$50.00</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-300">Payment Method</span>
            <span className="font-semibold">Stripe Connect</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentMarketplace;
