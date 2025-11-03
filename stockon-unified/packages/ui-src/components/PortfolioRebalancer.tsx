// @ts-nocheck
import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp, TrendingDown, Activity, Target, RefreshCw, BarChart3,
  PieChart, AlertCircle, CheckCircle, Settings, Play, Download,
  Zap, Shield, GitBranch, Grid, Percent, DollarSign, Clock
} from 'lucide-react';
import {
  AreaChart, Area, PieChart as RechartsPie, Pie, Cell, ScatterChart, Scatter,
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, Treemap
} from 'recharts';

// ================================================================
// TYPES & INTERFACES
// ================================================================

interface AgentAllocation {
  agent_id: string;
  agent_name: string;
  current_allocation: number;
  target_allocation: number;
  current_amount: number;
  expected_return: number;
  volatility: number;
  sharpe_ratio: number;
}

interface PortfolioMetrics {
  total_value: number;
  expected_return: number;
  volatility: number;
  sharpe_ratio: number;
  diversification_score: number;
}

interface EfficientFrontierPoint {
  target_return: number;
  volatility: number;
  sharpe_ratio: number;
  allocations: Record<string, number>;
  is_optimal: boolean;
}

interface RebalancingTrigger {
  trigger_id: string;
  trigger_name: string;
  trigger_type: string;
  reason: string;
  auto_execute: boolean;
}

interface RiskProfile {
  id: string;
  profile_name: string;
  risk_tolerance: string;
  max_single_allocation: number;
  target_sharpe_ratio: number;
  target_volatility: number;
  rebalancing_threshold: number;
}

// ================================================================
// MAIN COMPONENT
// ================================================================

export default function PortfolioRebalancer() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'allocations' | 'frontier' | 'correlations' | 'history'>('dashboard');
  const [loading, setLoading] = useState(false);
  const [portfolioMetrics, setPortfolioMetrics] = useState<PortfolioMetrics | null>(null);
  const [allocations, setAllocations] = useState<AgentAllocation[]>([]);
  const [riskProfiles, setRiskProfiles] = useState<RiskProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<string>('');
  const [rebalancingNeeded, setRebalancingNeeded] = useState(false);
  const [triggeredRules, setTriggeredRules] = useState<RebalancingTrigger[]>([]);
  const [efficientFrontier, setEfficientFrontier] = useState<EfficientFrontierPoint[]>([]);
  const [correlationMatrix, setCorrelationMatrix] = useState<any>(null);
  const [rebalancingHistory, setRebalancingHistory] = useState<any[]>([]);
  const [simulatedMetrics, setSimulatedMetrics] = useState<PortfolioMetrics | null>(null);

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

  // ================================================================
  // API CALLS
  // ================================================================

  const callEdgeFunction = async (action: string, data: any = {}) => {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/portfolio-rebalancing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ action, data }),
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.statusText}`);
    }

    return response.json();
  };

  const loadRiskProfiles = async () => {
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/risk_profiles?select=*`, {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
      });
      const data = await response.json();
      setRiskProfiles(data);
      if (data.length > 0 && !selectedProfile) {
        setSelectedProfile(data[0].id);
      }
    } catch (error) {
      console.error('Error loading risk profiles:', error);
    }
  };

  const loadPortfolioMetrics = async () => {
    setLoading(true);
    try {
      const result = await callEdgeFunction('get_portfolio_metrics');
      if (result.success) {
        setPortfolioMetrics(result.data);
      }
    } catch (error) {
      console.error('Error loading portfolio metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkRebalancingNeeded = async () => {
    setLoading(true);
    try {
      const result = await callEdgeFunction('check_rebalancing_needed');
      if (result.success) {
        setRebalancingNeeded(result.data.needs_rebalancing);
        setTriggeredRules(result.data.triggered_rules || []);
      }
    } catch (error) {
      console.error('Error checking rebalancing:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateOptimalAllocation = async () => {
    if (!selectedProfile) return;
    
    setLoading(true);
    try {
      const result = await callEdgeFunction('calculate_optimal_allocation', {
        risk_profile_id: selectedProfile
      });
      if (result.success) {
        setAllocations(result.data.optimized_allocations);
        setSimulatedMetrics(result.data.optimized_metrics);
      }
    } catch (error) {
      console.error('Error calculating optimal allocation:', error);
    } finally {
      setLoading(false);
    }
  };

  const executeRebalancing = async () => {
    if (!selectedProfile) return;
    
    const confirmed = confirm('Execute portfolio rebalancing? This will adjust all agent allocations.');
    if (!confirmed) return;

    setLoading(true);
    try {
      const result = await callEdgeFunction('execute_rebalancing', {
        risk_profile_id: selectedProfile,
        triggered_by: 'manual'
      });
      if (result.success) {
        alert(`Rebalancing completed!\nSharpe Ratio improved by: ${result.data.improvement.sharpe_ratio.toFixed(2)}\nVolatility reduced by: ${result.data.improvement.volatility_reduction.toFixed(2)}%`);
        await loadPortfolioMetrics();
        await checkRebalancingNeeded();
        await loadRebalancingHistory();
      }
    } catch (error) {
      console.error('Error executing rebalancing:', error);
      alert('Failed to execute rebalancing. Please check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const loadEfficientFrontier = async () => {
    if (!selectedProfile) return;
    
    setLoading(true);
    try {
      const result = await callEdgeFunction('get_efficient_frontier', {
        risk_profile_id: selectedProfile,
        num_points: 25
      });
      if (result.success) {
        setEfficientFrontier(result.data.frontier_points);
      }
    } catch (error) {
      console.error('Error loading efficient frontier:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCorrelationAnalysis = async () => {
    setLoading(true);
    try {
      const result = await callEdgeFunction('get_correlation_analysis');
      if (result.success) {
        setCorrelationMatrix(result.data);
      }
    } catch (error) {
      console.error('Error loading correlation analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRebalancingHistory = async () => {
    setLoading(true);
    try {
      const result = await callEdgeFunction('get_rebalancing_history', {
        limit: 10,
        offset: 0
      });
      if (result.success) {
        setRebalancingHistory(result.data);
      }
    } catch (error) {
      console.error('Error loading rebalancing history:', error);
    } finally {
      setLoading(false);
    }
  };

  // ================================================================
  // EFFECTS
  // ================================================================

  useEffect(() => {
    loadRiskProfiles();
    loadPortfolioMetrics();
    checkRebalancingNeeded();
    loadRebalancingHistory();
  }, []);

  useEffect(() => {
    if (selectedProfile) {
      if (activeTab === 'frontier') {
        loadEfficientFrontier();
      } else if (activeTab === 'correlations') {
        loadCorrelationAnalysis();
      }
    }
  }, [activeTab, selectedProfile]);

  // ================================================================
  // RENDER FUNCTIONS
  // ================================================================

  const renderDashboard = () => {
    const profile = riskProfiles.find(p => p.id === selectedProfile);

    return (
      <div className="space-y-6">
        {/* Header with Actions */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Portfolio Rebalancing Dashboard</h2>
            <p className="text-gray-600 mt-1">Intelligent auto-diversification using Modern Portfolio Theory</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={checkRebalancingNeeded}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Check Status
            </button>
            <button
              onClick={calculateOptimalAllocation}
              disabled={loading || !selectedProfile}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              <Target className="w-4 h-4" />
              Optimize
            </button>
            <button
              onClick={executeRebalancing}
              disabled={loading || !rebalancingNeeded}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              Execute Rebalance
            </button>
          </div>
        </div>

        {/* Risk Profile Selector */}
        <div className="bg-white rounded-lg shadow p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Risk Profile
          </label>
          <select
            value={selectedProfile}
            onChange={(e) => setSelectedProfile(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {riskProfiles.map(profile => (
              <option key={profile.id} value={profile.id}>
                {profile.profile_name} - {profile.risk_tolerance} (Target Sharpe: {profile.target_sharpe_ratio})
              </option>
            ))}
          </select>
          {profile && (
            <div className="mt-4 grid grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Max Allocation:</span>
                <span className="ml-2 font-semibold">{profile.max_single_allocation}%</span>
              </div>
              <div>
                <span className="text-gray-600">Target Volatility:</span>
                <span className="ml-2 font-semibold">{profile.target_volatility}%</span>
              </div>
              <div>
                <span className="text-gray-600">Rebalance Threshold:</span>
                <span className="ml-2 font-semibold">{profile.rebalancing_threshold}%</span>
              </div>
              <div>
                <span className="text-gray-600">Risk Tolerance:</span>
                <span className="ml-2 font-semibold capitalize">{profile.risk_tolerance}</span>
              </div>
            </div>
          )}
        </div>

        {/* Rebalancing Status Alert */}
        {rebalancingNeeded && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900">Rebalancing Recommended</h3>
                <p className="text-orange-700 text-sm mt-1">
                  Your portfolio has drifted from target allocations. {triggeredRules.length} trigger(s) activated.
                </p>
                <div className="mt-3 space-y-2">
                  {triggeredRules.map((rule, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <Zap className="w-4 h-4 text-orange-600" />
                      <span className="font-medium">{rule.trigger_name}:</span>
                      <span className="text-gray-700">{rule.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Portfolio Metrics Cards */}
        {portfolioMetrics && (
          <div className="grid grid-cols-5 gap-4">
            <MetricCard
              title="Total Value"
              value={`$${portfolioMetrics.total_value.toLocaleString()}`}
              icon={<DollarSign className="w-5 h-5" />}
              color="blue"
            />
            <MetricCard
              title="Sharpe Ratio"
              value={portfolioMetrics.sharpe_ratio.toFixed(2)}
              subtitle={portfolioMetrics.sharpe_ratio > 2 ? 'Excellent' : portfolioMetrics.sharpe_ratio > 1 ? 'Good' : 'Fair'}
              icon={<TrendingUp className="w-5 h-5" />}
              color="green"
            />
            <MetricCard
              title="Expected Return"
              value={`${portfolioMetrics.expected_return.toFixed(1)}%`}
              icon={<Percent className="w-5 h-5" />}
              color="purple"
            />
            <MetricCard
              title="Volatility"
              value={`${portfolioMetrics.volatility.toFixed(1)}%`}
              subtitle="Risk Level"
              icon={<Activity className="w-5 h-5" />}
              color="orange"
            />
            <MetricCard
              title="Diversification"
              value={`${portfolioMetrics.diversification_score.toFixed(0)}%`}
              subtitle={portfolioMetrics.diversification_score > 80 ? 'Excellent' : portfolioMetrics.diversification_score > 60 ? 'Good' : 'Needs Work'}
              icon={<Shield className="w-5 h-5" />}
              color="indigo"
            />
          </div>
        )}

        {/* Comparison: Current vs Simulated */}
        {simulatedMetrics && portfolioMetrics && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Optimization Preview</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-3">Current Portfolio</h4>
                <div className="space-y-2">
                  <ComparisonRow label="Sharpe Ratio" value={portfolioMetrics.sharpe_ratio.toFixed(2)} />
                  <ComparisonRow label="Expected Return" value={`${portfolioMetrics.expected_return.toFixed(1)}%`} />
                  <ComparisonRow label="Volatility" value={`${portfolioMetrics.volatility.toFixed(1)}%`} />
                  <ComparisonRow label="Diversification" value={`${portfolioMetrics.diversification_score.toFixed(0)}%`} />
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-700 mb-3">Optimized Portfolio</h4>
                <div className="space-y-2">
                  <ComparisonRow 
                    label="Sharpe Ratio" 
                    value={simulatedMetrics.sharpe_ratio.toFixed(2)}
                    improvement={simulatedMetrics.sharpe_ratio - portfolioMetrics.sharpe_ratio}
                  />
                  <ComparisonRow 
                    label="Expected Return" 
                    value={`${simulatedMetrics.expected_return.toFixed(1)}%`}
                    improvement={simulatedMetrics.expected_return - portfolioMetrics.expected_return}
                  />
                  <ComparisonRow 
                    label="Volatility" 
                    value={`${simulatedMetrics.volatility.toFixed(1)}%`}
                    improvement={portfolioMetrics.volatility - simulatedMetrics.volatility}
                    inverted
                  />
                  <ComparisonRow 
                    label="Diversification" 
                    value={`${simulatedMetrics.diversification_score.toFixed(0)}%`}
                    improvement={simulatedMetrics.diversification_score - portfolioMetrics.diversification_score}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Risk-Return Chart */}
        {allocations.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Risk-Return Profile by Agent</h3>
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  type="number" 
                  dataKey="volatility" 
                  name="Volatility" 
                  unit="%" 
                  label={{ value: 'Risk (Volatility %)', position: 'bottom' }}
                />
                <YAxis 
                  type="number" 
                  dataKey="expected_return" 
                  name="Return" 
                  unit="%" 
                  label={{ value: 'Expected Return %', angle: -90, position: 'left' }}
                />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                          <p className="font-semibold">{data.agent_name}</p>
                          <p className="text-sm">Return: {data.expected_return.toFixed(1)}%</p>
                          <p className="text-sm">Risk: {data.volatility.toFixed(1)}%</p>
                          <p className="text-sm">Sharpe: {data.sharpe_ratio.toFixed(2)}</p>
                          <p className="text-sm">Allocation: {data.target_allocation.toFixed(1)}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter 
                  name="Agents" 
                  data={allocations} 
                  fill="#8884d8"
                >
                  {allocations.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    );
  };

  const renderAllocations = () => {
    if (allocations.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Click "Optimize" to calculate optimal allocations</p>
        </div>
      );
    }

    // Prepare data for charts
    const pieData = allocations.map(a => ({
      name: a.agent_name,
      value: a.target_allocation
    }));

    const treemapData = allocations.map(a => ({
      name: a.agent_name,
      size: a.target_allocation,
      value: a.target_allocation
    }));

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Portfolio Allocations</h2>
          <button
            onClick={() => {
              const csv = 'Agent Name,Current %,Target %,Amount,Return %,Volatility %,Sharpe\n' +
                allocations.map(a => 
                  `${a.agent_name},${a.current_allocation},${a.target_allocation},${a.current_amount},${a.expected_return},${a.volatility},${a.sharpe_ratio}`
                ).join('\n');
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'portfolio_allocations.csv';
              a.click();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Pie Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Allocation Distribution</h3>
            <ResponsiveContainer width="100%" height={350}>
              <RechartsPie>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPie>
            </ResponsiveContainer>
          </div>

          {/* Treemap */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Hierarchical View</h3>
            <ResponsiveContainer width="100%" height={350}>
              <Treemap
                data={treemapData}
                dataKey="size"
                aspectRatio={4 / 3}
                stroke="#fff"
                fill="#8884d8"
              >
                {treemapData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Treemap>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Allocation Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current %</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Target %</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Drift</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sharpe</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {allocations.map((alloc, idx) => {
                const drift = alloc.target_allocation - alloc.current_allocation;
                return (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                        />
                        <span className="font-medium text-gray-900">{alloc.agent_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {alloc.current_allocation.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {alloc.target_allocation.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${
                        Math.abs(drift) < 2 ? 'text-green-600' : 
                        Math.abs(drift) < 5 ? 'text-orange-600' : 'text-red-600'
                      }`}>
                        {drift > 0 ? '+' : ''}{drift.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      ${alloc.current_amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {alloc.expected_return.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {alloc.volatility.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {alloc.sharpe_ratio.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderEfficientFrontier = () => {
    if (efficientFrontier.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Loading efficient frontier...</p>
        </div>
      );
    }

    const optimalPoint = efficientFrontier.find(p => p.is_optimal);

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Efficient Frontier</h2>
          <p className="text-gray-600 mt-1">Optimal risk-return combinations based on Modern Portfolio Theory</p>
        </div>

        {/* Efficient Frontier Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Risk vs Return Trade-off</h3>
          <ResponsiveContainer width="100%" height={500}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                type="number" 
                dataKey="volatility" 
                name="Volatility" 
                unit="%" 
                label={{ value: 'Portfolio Risk (Volatility %)', position: 'bottom' }}
              />
              <YAxis 
                type="number" 
                dataKey="target_return" 
                name="Return" 
                unit="%" 
                label={{ value: 'Expected Return %', angle: -90, position: 'left' }}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                        <p className="font-semibold">{data.is_optimal ? '⭐ Optimal Portfolio' : 'Frontier Point'}</p>
                        <p className="text-sm">Return: {data.target_return.toFixed(2)}%</p>
                        <p className="text-sm">Risk: {data.volatility.toFixed(2)}%</p>
                        <p className="text-sm">Sharpe: {data.sharpe_ratio.toFixed(2)}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter 
                name="Efficient Frontier" 
                data={efficientFrontier.filter(p => !p.is_optimal)} 
                fill="#8884d8"
                line={{ stroke: '#8884d8', strokeWidth: 2 }}
              />
              {optimalPoint && (
                <Scatter 
                  name="Optimal Portfolio" 
                  data={[optimalPoint]} 
                  fill="#22c55e"
                  shape="star"
                />
              )}
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Optimal Portfolio Details */}
        {optimalPoint && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg shadow p-6 border border-green-200">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-semibold text-green-900">Optimal Portfolio Configuration</h3>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <span className="text-sm text-gray-600">Expected Return</span>
                <p className="text-2xl font-bold text-green-700">{optimalPoint.target_return.toFixed(2)}%</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Portfolio Risk</span>
                <p className="text-2xl font-bold text-green-700">{optimalPoint.volatility.toFixed(2)}%</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Sharpe Ratio</span>
                <p className="text-2xl font-bold text-green-700">{optimalPoint.sharpe_ratio.toFixed(2)}</p>
              </div>
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Optimal Allocations:</h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(optimalPoint.allocations).map(([agentId, allocation]) => (
                  <div key={agentId} className="flex justify-between text-sm bg-white px-3 py-2 rounded">
                    <span className="text-gray-700">Agent {agentId.slice(0, 8)}...</span>
                    <span className="font-medium">{(allocation as number).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Frontier Points Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expected Return</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Volatility</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sharpe Ratio</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {efficientFrontier.map((point, idx) => (
                <tr key={idx} className={point.is_optimal ? 'bg-green-50' : 'hover:bg-gray-50'}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {point.is_optimal && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Optimal
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {point.target_return.toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {point.volatility.toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {point.sharpe_ratio.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderCorrelations = () => {
    if (!correlationMatrix) {
      return (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <GitBranch className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Loading correlation analysis...</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Correlation Analysis</h2>
          <p className="text-gray-600 mt-1">Inter-agent correlation matrix for diversification insights</p>
        </div>

        {/* High Correlation Warning */}
        {correlationMatrix.diversification_risk && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">High Correlation Detected</h3>
                <p className="text-red-700 text-sm mt-1">
                  {correlationMatrix.high_correlations.length} agent pair(s) show correlation above 0.7, 
                  which may reduce diversification benefits.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* High Correlations List */}
        {correlationMatrix.high_correlations.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">High Correlation Pairs</h3>
            <div className="space-y-3">
              {correlationMatrix.high_correlations.map((corr: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <GitBranch className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {corr.agent_a.name} ↔ {corr.agent_b.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {corr.data_points} data points over {corr.calculation_period_days} days
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${
                      Math.abs(corr.correlation_coefficient) > 0.8 ? 'text-red-600' : 'text-orange-600'
                    }`}>
                      {corr.correlation_coefficient.toFixed(3)}
                    </p>
                    <p className="text-xs text-gray-600">{corr.confidence_level}% confidence</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Correlation Matrix Heatmap */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Correlation Matrix Heatmap</h3>
          <div className="text-sm text-gray-600 mb-4">
            <p>Green = Low correlation (good for diversification)</p>
            <p>Red = High correlation (may indicate risk concentration)</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-xs font-medium text-gray-500 border-b"></th>
                  {Object.keys(correlationMatrix.correlation_matrix).slice(0, 10).map((agentId) => (
                    <th key={agentId} className="px-3 py-2 text-xs font-medium text-gray-500 border-b">
                      {agentId.slice(0, 6)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(correlationMatrix.correlation_matrix).slice(0, 10).map(([rowId, row]: [string, any]) => (
                  <tr key={rowId}>
                    <td className="px-3 py-2 text-xs font-medium text-gray-700 border-r">
                      {rowId.slice(0, 6)}
                    </td>
                    {Object.keys(correlationMatrix.correlation_matrix).slice(0, 10).map((colId) => {
                      const value = row[colId] || 0;
                      const absValue = Math.abs(value);
                      const color = absValue > 0.7 ? 'bg-red-200' : 
                                   absValue > 0.4 ? 'bg-yellow-200' : 
                                   absValue > 0.2 ? 'bg-blue-100' : 'bg-green-100';
                      return (
                        <td key={colId} className={`px-3 py-2 text-xs text-center ${color}`}>
                          {value.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderHistory = () => {
    if (rebalancingHistory.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No rebalancing history yet</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Rebalancing History</h2>

        {/* Performance Over Time */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Sharpe Ratio Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={rebalancingHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="rebalanced_at" 
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleString()}
              />
              <Legend />
              <Line type="monotone" dataKey="pre_sharpe_ratio" stroke="#ef4444" name="Before" />
              <Line type="monotone" dataKey="post_sharpe_ratio" stroke="#22c55e" name="After" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trigger</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agents</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sharpe Δ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vol Δ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rebalancingHistory.map((record, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(record.rebalanced_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <span className="capitalize">{record.triggered_by.replace('_', ' ')}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {record.agents_adjusted} adjusted
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-medium ${
                      record.sharpe_improvement > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {record.sharpe_improvement > 0 ? '+' : ''}{record.sharpe_improvement?.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-medium ${
                      record.volatility_reduction > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {record.volatility_reduction > 0 ? '-' : '+'}{Math.abs(record.volatility_reduction || 0).toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      record.status === 'completed' ? 'bg-green-100 text-green-800' : 
                      record.status === 'failed' ? 'bg-red-100 text-red-800' : 
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // ================================================================
  // MAIN RENDER
  // ================================================================

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          <TabButton
            active={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
            icon={<BarChart3 className="w-5 h-5" />}
            label="Dashboard"
          />
          <TabButton
            active={activeTab === 'allocations'}
            onClick={() => setActiveTab('allocations')}
            icon={<PieChart className="w-5 h-5" />}
            label="Allocations"
          />
          <TabButton
            active={activeTab === 'frontier'}
            onClick={() => setActiveTab('frontier')}
            icon={<Activity className="w-5 h-5" />}
            label="Efficient Frontier"
          />
          <TabButton
            active={activeTab === 'correlations'}
            onClick={() => setActiveTab('correlations')}
            icon={<GitBranch className="w-5 h-5" />}
            label="Correlations"
          />
          <TabButton
            active={activeTab === 'history'}
            onClick={() => setActiveTab('history')}
            icon={<Clock className="w-5 h-5" />}
            label="History"
          />
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'allocations' && renderAllocations()}
      {activeTab === 'frontier' && renderEfficientFrontier()}
      {activeTab === 'correlations' && renderCorrelations()}
      {activeTab === 'history' && renderHistory()}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-lg font-medium">Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ================================================================
// HELPER COMPONENTS
// ================================================================

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'
];

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
}

function MetricCard({ title, value, subtitle, icon, color }: MetricCardProps) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function TabButton({ active, onClick, icon, label }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-4 border-b-2 font-medium transition-colors ${
        active
          ? 'border-blue-600 text-blue-600'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

interface ComparisonRowProps {
  label: string;
  value: string;
  improvement?: number;
  inverted?: boolean;
}

function ComparisonRow({ label, value, improvement, inverted = false }: ComparisonRowProps) {
  const showImprovement = improvement !== undefined;
  const isPositive = inverted ? improvement! < 0 : improvement! > 0;
  
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100">
      <span className="text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-semibold text-gray-900">{value}</span>
        {showImprovement && (
          <span className={`text-sm font-medium flex items-center gap-1 ${
            isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(improvement!).toFixed(2)}
          </span>
        )}
      </div>
    </div>
  );
}
