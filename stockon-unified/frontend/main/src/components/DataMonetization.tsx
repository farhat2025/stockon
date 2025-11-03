// @ts-nocheck
// =====================================================
// IMPROVEMENT #21: Data Monetization & API Access
// =====================================================
// Frontend component for data marketplace and API management
// Features: Browse datasets, API docs, revenue dashboard, consumer management

import React, { useState, useEffect } from 'react';
import {
  Database, TrendingUp, DollarSign, Users, Eye, Download,
  Shield, Activity, Clock, CheckCircle, XCircle, Settings,
  Book, Code, Search, Filter, BarChart2, PieChart, LineChart,
  AlertCircle, Copy, RefreshCw, Star, Globe, Lock
} from 'lucide-react';
import {
  LineChart as RechartsLineChart, Line, BarChart as RechartsBarChart, Bar, PieChart as RechartsPieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, Area, AreaChart
} from 'recharts';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

interface DataProduct {
  id: string;
  product_name: string;
  product_type: string;
  description: string;
  data_category: string;
  pricing_model: string;
  base_price_usd: number;
  price_per_call_usd: number;
  monthly_subscription_usd: number;
  data_format: string;
  update_frequency: string;
  data_quality_score: number;
  freshness_score: number;
  completeness_percentage: number;
  accuracy_percentage: number;
  access_tier: string;
  rate_limit_per_hour: number;
  rate_limit_per_day: number;
  total_consumers: number;
  total_api_calls: number;
  total_revenue_usd: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
}

interface DataConsumer {
  id: string;
  consumer_name: string;
  consumer_type: string;
  email: string;
  company_name: string;
  industry: string;
  api_key: string;
  subscription_tier: string;
  monthly_quota: number;
  used_quota: number;
  total_api_calls: number;
  total_spent_usd: number;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

interface Insight {
  id: string;
  insight_type: string;
  insight_category: string;
  title: string;
  summary: string;
  detailed_analysis: string;
  key_metrics: any;
  time_period: string;
  period_start: string;
  period_end: string;
  confidence_level: number;
  market_impact: string;
  predicted_trend: string;
  trend_confidence: number;
  access_tier: string;
  created_at: string;
}

interface RevenueRecord {
  id: string;
  revenue_date: string;
  revenue_type: string;
  gross_revenue_usd: number;
  net_revenue_usd: number;
  api_calls_count: number;
  payment_status: string;
  created_at: string;
}

const DataMonetization: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'marketplace' | 'api-docs' | 'revenue' | 'consumers' | 'insights'>('marketplace');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State for data
  const [products, setProducts] = useState<DataProduct[]>([]);
  const [consumers, setConsumers] = useState<DataConsumer[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [revenue, setRevenue] = useState<RevenueRecord[]>([]);
  const [marketplaceStats, setMarketplaceStats] = useState<any>(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterPricing, setFilterPricing] = useState('all');
  
  // Selected items
  const [selectedProduct, setSelectedProduct] = useState<DataProduct | null>(null);
  const [selectedConsumer, setSelectedConsumer] = useState<DataConsumer | null>(null);

  // Function to call edge function
  const callEdgeFunction = async (action: string, params: any = {}) => {
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/data-monetization`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ action, ...params })
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Request failed');
      }

      return data.data;
    } catch (err: any) {
      console.error('Edge function error:', err);
      throw err;
    }
  };

  // Load marketplace data
  const loadMarketplace = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await callEdgeFunction('get_marketplace');
      setMarketplaceStats(data.marketplace_stats);
      setProducts(data.top_products || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load products
  const loadProducts = async () => {
    setLoading(true);
    try {
      const filters: any = {};
      if (filterType !== 'all') filters.product_type = filterType;
      if (filterPricing !== 'all') filters.pricing_model = filterPricing;
      
      const data = await callEdgeFunction('get_products', { filters });
      setProducts(data.products || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load consumers
  const loadConsumers = async () => {
    setLoading(true);
    try {
      const data = await callEdgeFunction('get_consumer_analytics');
      setConsumers(data.consumer_analytics || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load insights
  const loadInsights = async () => {
    setLoading(true);
    try {
      const data = await callEdgeFunction('get_insights', { filters: { limit: 50 } });
      setInsights(data.insights || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load revenue data
  const loadRevenue = async () => {
    setLoading(true);
    try {
      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const data = await callEdgeFunction('get_revenue', {
        filters: { start_date: startDate, end_date: endDate }
      });
      setRevenue(data.revenue_records || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load data on mount and tab change
  useEffect(() => {
    if (activeTab === 'marketplace') {
      loadMarketplace();
    } else if (activeTab === 'consumers') {
      loadConsumers();
    } else if (activeTab === 'insights') {
      loadInsights();
    } else if (activeTab === 'revenue') {
      loadRevenue();
    }
  }, [activeTab]);

  // Filter products by search
  const filteredProducts = products.filter(p =>
    p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Copy to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  // Format number
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  // Get tier badge color
  const getTierColor = (tier: string) => {
    const colors: any = {
      free: 'bg-gray-100 text-gray-800',
      basic: 'bg-blue-100 text-blue-800',
      professional: 'bg-purple-100 text-purple-800',
      enterprise: 'bg-yellow-100 text-yellow-800',
      premium: 'bg-indigo-100 text-indigo-800'
    };
    return colors[tier] || 'bg-gray-100 text-gray-800';
  };

  // Get pricing model color
  const getPricingColor = (model: string) => {
    const colors: any = {
      free: 'bg-green-100 text-green-800',
      subscription: 'bg-blue-100 text-blue-800',
      pay_per_call: 'bg-purple-100 text-purple-800',
      tiered: 'bg-yellow-100 text-yellow-800'
    };
    return colors[model] || 'bg-gray-100 text-gray-800';
  };

  // Render marketplace tab
  const renderMarketplace = () => (
    <div className="space-y-6">
      {/* Stats Overview */}
      {marketplaceStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Products</p>
                <p className="text-2xl font-bold mt-1">{marketplaceStats.total_products}</p>
              </div>
              <Database className="w-10 h-10 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Revenue (30d)</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(parseFloat(marketplaceStats.total_revenue_30d || 0))}</p>
              </div>
              <DollarSign className="w-10 h-10 text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">API Calls (30d)</p>
                <p className="text-2xl font-bold mt-1">{formatNumber(marketplaceStats.total_api_calls_30d)}</p>
              </div>
              <Activity className="w-10 h-10 text-purple-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Insights</p>
                <p className="text-2xl font-bold mt-1">{marketplaceStats.active_insights}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-yellow-500" />
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="market_insights">Market Insights</option>
            <option value="trading_signals">Trading Signals</option>
            <option value="agent_analytics">Agent Analytics</option>
            <option value="portfolio_data">Portfolio Data</option>
          </select>
          <select
            value={filterPricing}
            onChange={(e) => setFilterPricing(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Pricing</option>
            <option value="free">Free</option>
            <option value="subscription">Subscription</option>
            <option value="pay_per_call">Pay Per Call</option>
            <option value="tiered">Tiered</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold">{product.product_name}</h3>
                    {product.is_featured && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                  </div>
                  <div className="flex gap-2 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPricingColor(product.pricing_model)}`}>
                      {product.pricing_model.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getTierColor(product.access_tier)}`}>
                      {product.access_tier}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{product.description}</p>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Quality Score</span>
                  <span className="font-medium">{product.data_quality_score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${product.data_quality_score}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Freshness</span>
                  <span className="font-medium">{product.freshness_score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${product.freshness_score}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-gray-600">Format</p>
                  <p className="font-medium">{product.data_format.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Updates</p>
                  <p className="font-medium">{product.update_frequency}</p>
                </div>
                <div>
                  <p className="text-gray-600">Consumers</p>
                  <p className="font-medium">{formatNumber(product.total_consumers)}</p>
                </div>
                <div>
                  <p className="text-gray-600">API Calls</p>
                  <p className="font-medium">{formatNumber(product.total_api_calls)}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Pricing</span>
                  {product.pricing_model === 'subscription' && (
                    <span className="text-lg font-bold text-blue-600">
                      {formatCurrency(product.monthly_subscription_usd)}/mo
                    </span>
                  )}
                  {product.pricing_model === 'pay_per_call' && (
                    <span className="text-lg font-bold text-purple-600">
                      {formatCurrency(product.price_per_call_usd)}/call
                    </span>
                  )}
                  {product.pricing_model === 'free' && (
                    <span className="text-lg font-bold text-green-600">FREE</span>
                  )}
                  {product.pricing_model === 'tiered' && (
                    <span className="text-lg font-bold text-yellow-600">
                      From {formatCurrency(product.base_price_usd)}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && !loading && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No products found matching your criteria</p>
        </div>
      )}
    </div>
  );

  // Render API Documentation tab
  const renderApiDocs = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Book className="w-6 h-6 text-blue-600" />
          API Documentation
        </h2>

        <div className="space-y-6">
          {/* Getting Started */}
          <div className="border-l-4 border-blue-500 pl-4">
            <h3 className="text-xl font-semibold mb-2">Getting Started</h3>
            <p className="text-gray-600 mb-4">
              The Data Monetization API provides programmatic access to market insights, trading signals, and analytics data.
            </p>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-mono mb-2">Base URL:</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-gray-800 text-green-400 px-4 py-2 rounded">
                  {SUPABASE_URL}/functions/v1/data-monetization
                </code>
                <button
                  onClick={() => copyToClipboard(`${SUPABASE_URL}/functions/v1/data-monetization`)}
                  className="p-2 hover:bg-gray-200 rounded"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Authentication */}
          <div className="border-l-4 border-green-500 pl-4">
            <h3 className="text-xl font-semibold mb-2">Authentication</h3>
            <p className="text-gray-600 mb-4">
              All API requests require authentication using your API key in the Authorization header.
            </p>
            <div className="bg-gray-50 rounded-lg p-4">
              <pre className="text-sm bg-gray-800 text-green-400 p-4 rounded overflow-x-auto">
{`curl -X POST \\
  ${SUPABASE_URL}/functions/v1/data-monetization \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"action": "get_products"}'`}
              </pre>
            </div>
          </div>

          {/* Endpoints */}
          <div className="border-l-4 border-purple-500 pl-4">
            <h3 className="text-xl font-semibold mb-4">Available Actions</h3>
            <div className="space-y-4">
              {[
                { action: 'get_products', desc: 'Retrieve all available data products with optional filters' },
                { action: 'get_product_details', desc: 'Get detailed information about a specific product', params: '{"product_id": "uuid"}' },
                { action: 'get_insights', desc: 'Fetch aggregated market insights with filters', params: '{"filters": {"insight_type": "market_trends"}}' },
                { action: 'export_data', desc: 'Export data in CSV, JSON, or XML format', params: '{"export_request": {"product_id": "uuid", "format": "json"}}' },
                { action: 'validate_api_key', desc: 'Validate your API key and check quota', params: '{"api_key": "your_key"}' }
              ].map((endpoint, idx) => (
                <div key={idx} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Code className="w-4 h-4 text-purple-600" />
                    <span className="font-mono font-semibold">{endpoint.action}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{endpoint.desc}</p>
                  {endpoint.params && (
                    <pre className="text-xs bg-gray-800 text-green-400 p-3 rounded overflow-x-auto">
{`{
  "action": "${endpoint.action}",
  ${endpoint.params.slice(1, -1)}
}`}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Rate Limits */}
          <div className="border-l-4 border-yellow-500 pl-4">
            <h3 className="text-xl font-semibold mb-2">Rate Limits</h3>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Free Tier</p>
                  <p className="font-semibold">1,000 calls/month</p>
                </div>
                <div>
                  <p className="text-gray-600">Basic Tier</p>
                  <p className="font-semibold">10,000 calls/month</p>
                </div>
                <div>
                  <p className="text-gray-600">Professional Tier</p>
                  <p className="font-semibold">100,000 calls/month</p>
                </div>
                <div>
                  <p className="text-gray-600">Enterprise Tier</p>
                  <p className="font-semibold">Unlimited</p>
                </div>
              </div>
            </div>
          </div>

          {/* Response Format */}
          <div className="border-l-4 border-indigo-500 pl-4">
            <h3 className="text-xl font-semibold mb-2">Response Format</h3>
            <p className="text-gray-600 mb-4">All responses follow a standard JSON format:</p>
            <pre className="text-sm bg-gray-800 text-green-400 p-4 rounded overflow-x-auto">
{`{
  "success": true,
  "data": {
    // Response data here
  }
}

// On error:
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE"
  }
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );

  // Render Revenue Dashboard tab
  const renderRevenue = () => {
    // Prepare chart data
    const dailyRevenue = revenue.reduce((acc: any, r) => {
      const date = r.revenue_date;
      if (!acc[date]) {
        acc[date] = { date, gross: 0, net: 0, calls: 0 };
      }
      acc[date].gross += parseFloat(r.gross_revenue_usd.toString());
      acc[date].net += parseFloat(r.net_revenue_usd.toString());
      acc[date].calls += r.api_calls_count;
      return acc;
    }, {});

    const chartData = Object.values(dailyRevenue).sort((a: any, b: any) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const totalGross = revenue.reduce((sum, r) => sum + parseFloat(r.gross_revenue_usd.toString()), 0);
    const totalNet = revenue.reduce((sum, r) => sum + parseFloat(r.net_revenue_usd.toString()), 0);
    const totalCalls = revenue.reduce((sum, r) => sum + r.api_calls_count, 0);

    // Revenue by type
    const revenueByType = revenue.reduce((acc: any, r) => {
      if (!acc[r.revenue_type]) {
        acc[r.revenue_type] = 0;
      }
      acc[r.revenue_type] += parseFloat(r.gross_revenue_usd.toString());
      return acc;
    }, {});

    const pieData = Object.entries(revenueByType).map(([name, value]) => ({
      name: name.replace('_', ' '),
      value: parseFloat(value as string)
    }));

    const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

    return (
      <div className="space-y-6">
        {/* Revenue Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Gross Revenue</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(totalGross)}</p>
              </div>
              <DollarSign className="w-10 h-10 text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Net Revenue</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(totalNet)}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total API Calls</p>
                <p className="text-2xl font-bold mt-1">{formatNumber(totalCalls)}</p>
              </div>
              <Activity className="w-10 h-10 text-purple-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg per Call</p>
                <p className="text-2xl font-bold mt-1">
                  {formatCurrency(totalCalls > 0 ? totalGross / totalCalls : 0)}
                </p>
              </div>
              <BarChart2 className="w-10 h-10 text-yellow-500" />
            </div>
          </div>
        </div>

        {/* Revenue Trend Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Revenue Trend (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="gross" stackId="1" stroke="#3B82F6" fill="#3B82F6" name="Gross Revenue" />
              <Area type="monotone" dataKey="net" stackId="2" stroke="#10B981" fill="#10B981" name="Net Revenue" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Revenue by Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${formatCurrency(entry.value)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">API Calls Volume</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="calls" fill="#8B5CF6" name="API Calls" />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gross</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Calls</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {revenue.slice(0, 10).map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{r.revenue_date}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        {r.revenue_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(parseFloat(r.gross_revenue_usd.toString()))}</td>
                    <td className="px-4 py-3 text-sm">{formatCurrency(parseFloat(r.net_revenue_usd.toString()))}</td>
                    <td className="px-4 py-3 text-sm">{formatNumber(r.api_calls_count)}</td>
                    <td className="px-4 py-3 text-sm">
                      {r.payment_status === 'completed' ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <Clock className="w-5 h-5 text-yellow-500" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Render Consumers tab
  const renderConsumers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Data Consumers</h2>
        <button
          onClick={loadConsumers}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {consumers.map((consumer) => (
          <div key={consumer.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold">{consumer.consumer_name}</h3>
                  {consumer.is_verified && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  {!consumer.is_active && (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
                <div className="flex gap-2 mb-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getTierColor(consumer.subscription_tier)}`}>
                    {consumer.subscription_tier}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">
                    {consumer.consumer_type}
                  </span>
                </div>
                {consumer.company_name && (
                  <p className="text-sm text-gray-600">{consumer.company_name}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Quota Used</p>
                <p className="font-semibold">{formatNumber(consumer.used_quota)} / {formatNumber(consumer.monthly_quota)}</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className={`h-2 rounded-full ${
                      (consumer.used_quota / consumer.monthly_quota) > 0.9 ? 'bg-red-500' :
                      (consumer.used_quota / consumer.monthly_quota) > 0.7 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${Math.min((consumer.used_quota / consumer.monthly_quota) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Calls</p>
                <p className="font-semibold">{formatNumber(consumer.total_api_calls)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="font-semibold text-green-600">{formatCurrency(parseFloat(consumer.total_spent_usd.toString()))}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">API Key</p>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {consumer.api_key.substring(0, 20)}...
                  </code>
                  <button
                    onClick={() => copyToClipboard(consumer.api_key)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {consumers.length === 0 && !loading && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No consumers found</p>
        </div>
      )}
    </div>
  );

  // Render Insights tab
  const renderInsights = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Aggregated Market Insights</h2>

      <div className="grid grid-cols-1 gap-6">
        {insights.map((insight) => (
          <div key={insight.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-xl font-semibold">{insight.title}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getTierColor(insight.access_tier)}`}>
                    {insight.access_tier}
                  </span>
                </div>
                <div className="flex gap-2 mb-3">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                    {insight.insight_type.replace('_', ' ')}
                  </span>
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                    {insight.insight_category}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">
                    {insight.time_period}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {insight.market_impact === 'high' && (
                  <AlertCircle className="w-6 h-6 text-red-500" />
                )}
                {insight.predicted_trend === 'bullish' && (
                  <TrendingUp className="w-6 h-6 text-green-500" />
                )}
              </div>
            </div>

            <p className="text-gray-700 mb-4">{insight.summary}</p>

            {insight.detailed_analysis && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-700">{insight.detailed_analysis}</p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Confidence</p>
                <p className="font-semibold">{insight.confidence_level}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Trend Confidence</p>
                <p className="font-semibold">{insight.trend_confidence}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Market Impact</p>
                <p className={`font-semibold ${
                  insight.market_impact === 'high' ? 'text-red-600' :
                  insight.market_impact === 'medium' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {insight.market_impact}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Predicted Trend</p>
                <p className={`font-semibold ${
                  insight.predicted_trend === 'bullish' ? 'text-green-600' :
                  insight.predicted_trend === 'bearish' ? 'text-red-600' :
                  'text-gray-600'
                }`}>
                  {insight.predicted_trend}
                </p>
              </div>
            </div>

            {insight.key_metrics && Object.keys(insight.key_metrics).length > 0 && (
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold mb-2 text-sm">Key Metrics</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  {Object.entries(insight.key_metrics).map(([key, value]) => (
                    <div key={key}>
                      <p className="text-gray-600">{key.replace(/_/g, ' ')}</p>
                      <p className="font-medium">{typeof value === 'number' ? formatNumber(value) : value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {insights.length === 0 && !loading && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No insights available</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Database className="w-8 h-8 text-blue-600" />
            Data Monetization & API Access
          </h1>
          <p className="text-gray-600">Enterprise-grade data marketplace with comprehensive analytics</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {[
                { id: 'marketplace', label: 'Marketplace', icon: Database },
                { id: 'api-docs', label: 'API Documentation', icon: Book },
                { id: 'revenue', label: 'Revenue Dashboard', icon: DollarSign },
                { id: 'consumers', label: 'Consumers', icon: Users },
                { id: 'insights', label: 'Insights', icon: TrendingUp }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900">Error</h3>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        )}

        {/* Tab Content */}
        {!loading && (
          <>
            {activeTab === 'marketplace' && renderMarketplace()}
            {activeTab === 'api-docs' && renderApiDocs()}
            {activeTab === 'revenue' && renderRevenue()}
            {activeTab === 'consumers' && renderConsumers()}
            {activeTab === 'insights' && renderInsights()}
          </>
        )}
      </div>
    </div>
  );
};

export default DataMonetization;
