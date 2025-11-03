// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, PieChart as PieChartIcon, Activity, AlertCircle } from 'lucide-react';

// Type assertion helper for Recharts components to fix React 18 compatibility
const RechartsWrapper: any = {
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
};

interface Investment {
  id: string;
  investor_id: string;
  asset_name: string;
  asset_type: string;
  initial_investment: number;
  current_value: number;
  purchase_date: string;
  roi: number;
}

interface Investor {
  id: string;
  name: string;
  email: string;
  total_portfolio_value: number;
  total_invested: number;
}

interface PortfolioMetrics {
  total_roi: number;
  total_value: number;
  total_invested: number;
  diversification_score: number;
  sharpe_ratio: number;
  best_performer: Investment | null;
  worst_performer: Investment | null;
}

export default function FinancialAnalyzer() {
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [selectedInvestorId, setSelectedInvestorId] = useState<string>('');
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [metrics, setMetrics] = useState<PortfolioMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadInvestors();
  }, []);

  useEffect(() => {
    if (selectedInvestorId) {
      loadInvestorData(selectedInvestorId);
    }
  }, [selectedInvestorId]);

  const loadInvestors = async () => {
    try {
      const { data, error } = await supabase
        .from('fin_investors')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setInvestors(data || []);
      if (data && data.length > 0) {
        setSelectedInvestorId(data[0].id);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadInvestorData = async (investorId: string) => {
    setLoading(true);
    setError('');
    
    try {
      // Load investments
      const { data: investmentsData, error: investmentsError } = await supabase
        .from('fin_investments')
        .select('*')
        .eq('investor_id', investorId)
        .order('purchase_date', { ascending: false });
      
      if (investmentsError) throw investmentsError;
      
      const processedInvestments = (investmentsData || []).map(inv => ({
        ...inv,
        roi: ((inv.current_value - inv.initial_investment) / inv.initial_investment) * 100
      }));
      
      setInvestments(processedInvestments);
      
      // Calculate metrics
      if (processedInvestments.length > 0) {
        const totalInvested = processedInvestments.reduce((sum, inv) => sum + inv.initial_investment, 0);
        const totalValue = processedInvestments.reduce((sum, inv) => sum + inv.current_value, 0);
        const totalROI = ((totalValue - totalInvested) / totalInvested) * 100;
        
        // Calculate diversification score (simple version)
        const assetTypes = new Set(processedInvestments.map(inv => inv.asset_type));
        const diversificationScore = Math.min((assetTypes.size / 4) * 100, 100);
        
        // Calculate Sharpe ratio (simplified)
        const returns = processedInvestments.map(inv => inv.roi);
        const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
        const stdDev = Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length);
        const sharpeRatio = stdDev > 0 ? (avgReturn - 2) / stdDev : 0; // 2% risk-free rate
        
        const sortedByROI = [...processedInvestments].sort((a, b) => b.roi - a.roi);
        
        setMetrics({
          total_roi: totalROI,
          total_value: totalValue,
          total_invested: totalInvested,
          diversification_score: diversificationScore,
          sharpe_ratio: sharpeRatio,
          best_performer: sortedByROI[0] || null,
          worst_performer: sortedByROI[sortedByROI.length - 1] || null,
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getAssetTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      stocks: '#3b82f6',
      crypto: '#f59e0b',
      bonds: '#10b981',
      real_estate: '#8b5cf6',
    };
    return colors[type] || '#6b7280';
  };

  const getHealthStatus = (roi: number) => {
    if (roi >= 15) return { label: 'Excellent', color: 'text-green-600', bg: 'bg-green-100' };
    if (roi >= 10) return { label: 'Good', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (roi >= 5) return { label: 'Fair', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { label: 'Poor', color: 'text-red-600', bg: 'bg-red-100' };
  };

  // Prepare chart data
  const assetDistribution = investments.reduce((acc, inv) => {
    const existing = acc.find(item => item.name === inv.asset_type);
    if (existing) {
      existing.value += inv.current_value;
    } else {
      acc.push({ name: inv.asset_type, value: inv.current_value });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Financial Analyzer Agent #72</h1>
          <p className="text-gray-600">Comprehensive Portfolio Analysis & Performance Metrics</p>
        </div>

        {/* Investor Selection */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Investor
          </label>
          <select
            value={selectedInvestorId}
            onChange={(e) => setSelectedInvestorId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {investors.map(investor => (
              <option key={investor.id} value={investor.id}>
                {investor.name} - ${investor.total_portfolio_value.toLocaleString()}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : metrics ? (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">Total ROI</h3>
                  {metrics.total_roi >= 0 ? (
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  )}
                </div>
                <p className={`text-3xl font-bold ${metrics.total_roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.total_roi.toFixed(2)}%
                </p>
                <p className="text-sm text-gray-500 mt-1">Portfolio Returns</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">Portfolio Value</h3>
                  <DollarSign className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-blue-600">
                  ${metrics.total_value.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Invested: ${metrics.total_invested.toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">Diversification</h3>
                  <PieChartIcon className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-3xl font-bold text-purple-600">
                  {metrics.diversification_score.toFixed(0)}%
                </p>
                <p className="text-sm text-gray-500 mt-1">Asset Spread</p>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-600">Sharpe Ratio</h3>
                  <Activity className="w-5 h-5 text-orange-600" />
                </div>
                <p className="text-3xl font-bold text-orange-600">
                  {metrics.sharpe_ratio.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-1">Risk-Adjusted Returns</p>
              </div>
            </div>

            {/* Portfolio Health */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Health Status</h3>
              <div className="flex items-center space-x-4">
                <div className={`px-6 py-3 rounded-lg ${getHealthStatus(metrics.total_roi).bg}`}>
                  <span className={`text-lg font-bold ${getHealthStatus(metrics.total_roi).color}`}>
                    {getHealthStatus(metrics.total_roi).label}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-green-500 h-4 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(Math.max(metrics.total_roi * 2, 0), 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Asset Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={assetDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {assetDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Investment Performance</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={investments.slice(0, 10)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="asset_name" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
                    <Legend />
                    <Bar dataKey="roi" fill="#3b82f6" name="ROI %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Investments Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Investment Details</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Asset
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Initial Investment
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Current Value
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ROI
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Purchase Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {investments.map((investment) => (
                      <tr key={investment.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {investment.asset_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span 
                            className="px-2 py-1 rounded-full text-xs font-medium"
                            style={{ 
                              backgroundColor: `${getAssetTypeColor(investment.asset_type)}20`,
                              color: getAssetTypeColor(investment.asset_type)
                            }}
                          >
                            {investment.asset_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${investment.initial_investment.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${investment.current_value.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={investment.roi >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                            {investment.roi >= 0 ? '+' : ''}{investment.roi.toFixed(2)}%
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(investment.purchase_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Best & Worst Performers */}
            {(metrics.best_performer || metrics.worst_performer) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                {metrics.best_performer && (
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-green-900 mb-3">Best Performer</h3>
                    <p className="text-2xl font-bold text-green-700">{metrics.best_performer.asset_name}</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">
                      +{metrics.best_performer.roi.toFixed(2)}%
                    </p>
                    <p className="text-sm text-green-700 mt-1">
                      ${metrics.best_performer.current_value.toLocaleString()} value
                    </p>
                  </div>
                )}
                {metrics.worst_performer && (
                  <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-red-900 mb-3">Needs Attention</h3>
                    <p className="text-2xl font-bold text-red-700">{metrics.worst_performer.asset_name}</p>
                    <p className="text-3xl font-bold text-red-600 mt-2">
                      {metrics.worst_performer.roi.toFixed(2)}%
                    </p>
                    <p className="text-sm text-red-700 mt-1">
                      ${metrics.worst_performer.current_value.toLocaleString()} value
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500">Select an investor to view portfolio analysis</p>
          </div>
        )}
      </div>
    </div>
  );
}
