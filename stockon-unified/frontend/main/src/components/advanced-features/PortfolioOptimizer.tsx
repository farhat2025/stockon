// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ScatterChart, Scatter, ZAxis } from 'recharts';

interface Agent {
  id: string;
  name: string;
  revenue: number;
  development_cost: number;
  current_allocation?: number;
}

interface OptimizationResult {
  sharpe_ratio: number;
  total_return: number;
  total_investment: number;
  roi: number;
  allocations: Array<{
    agent_id: string;
    recommended_allocation: number;
  }>;
  rebalance_needed: boolean;
  recommendation: string;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const PortfolioOptimizer: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([
    { id: '1', name: 'Customer Support Bot', revenue: 2500, development_cost: 1000 },
    { id: '2', name: 'Data Analyzer', revenue: 1800, development_cost: 800 },
    { id: '3', name: 'Content Generator', revenue: 3200, development_cost: 1200 },
    { id: '4', name: 'Email Automation', revenue: 1500, development_cost: 600 }
  ]);
  const [optimization, setOptimization] = useState<OptimizationResult | null>(null);
  const [activeTab, setActiveTab] = useState('current');

  const fetchPortfolioAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('portfolio_agents')
        .select('id, name, metrics')
        .eq('status', 'active')
        .limit(10);

      if (error) throw error;
      
      if (data && data.length > 0) {
        const loadedAgents = data.map(agent => ({
          id: agent.id,
          name: agent.name,
          revenue: agent.metrics?.mrr || Math.random() * 3000 + 500,
          development_cost: Math.random() * 1500 + 500
        }));
        setAgents(loadedAgents);
      }
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  useEffect(() => {
    fetchPortfolioAgents();
  }, []);

  const runOptimization = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('portfolio-optimizer', {
        body: {
          tier: 'aggressive',
          agents: agents.map(a => ({
            id: a.id,
            name: a.name,
            revenue: a.revenue,
            development_cost: a.development_cost
          }))
        }
      });

      if (error) throw error;
      
      // Merge allocations back to agents
      const updatedAgents = agents.map(agent => {
        const allocation = data.allocations.find((a: any) => a.agent_id === agent.id);
        return {
          ...agent,
          current_allocation: allocation ? allocation.recommended_allocation : 0
        };
      });
      setAgents(updatedAgents);
      setOptimization(data);
    } catch (error) {
      console.error('Optimization error:', error);
      alert('Error running optimization. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentAllocation = agents.map((agent, idx) => ({
    name: agent.name,
    value: agent.current_allocation || (1 / agents.length),
    revenue: agent.revenue
  }));

  const performanceData = agents.map(agent => ({
    name: agent.name.substring(0, 15),
    Revenue: agent.revenue,
    Cost: agent.development_cost,
    ROI: agent.revenue / agent.development_cost
  }));

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Portfolio Optimizer</h2>
        <p className="text-gray-600">AI-powered portfolio optimization using Modern Portfolio Theory</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('current')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'current'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Current Portfolio
        </button>
        <button
          onClick={() => setActiveTab('optimize')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'optimize'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Optimization
        </button>
        <button
          onClick={() => setActiveTab('performance')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'performance'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Performance
        </button>
      </div>

      {/* Current Portfolio Tab */}
      {activeTab === 'current' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Portfolio Allocation</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={currentAllocation}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${(value * 100).toFixed(1)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {currentAllocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Agent List</h3>
            <div className="space-y-3">
              {agents.map((agent, idx) => (
                <div key={agent.id} className="p-3 border rounded-lg hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-gray-800">{agent.name}</div>
                      <div className="text-sm text-gray-600">
                        Revenue: ${agent.revenue.toFixed(0)} | Cost: ${agent.development_cost.toFixed(0)}
                      </div>
                    </div>
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                  </div>
                  {agent.current_allocation && (
                    <div className="mt-2">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Allocation</span>
                        <span className="font-medium">{(agent.current_allocation * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${agent.current_allocation * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Optimization Tab */}
      {activeTab === 'optimize' && (
        <div>
          <div className="mb-6">
            <button
              onClick={runOptimization}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-md transition disabled:opacity-50"
            >
              {loading ? 'Optimizing...' : 'Run Portfolio Optimization'}
            </button>
          </div>

          {optimization ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Sharpe Ratio</h3>
                  <p className="text-3xl font-bold text-blue-700">
                    {optimization.sharpe_ratio.toFixed(2)}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Total Return</h3>
                  <p className="text-3xl font-bold text-green-700">
                    ${optimization.total_return.toFixed(0)}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Total Investment</h3>
                  <p className="text-3xl font-bold text-purple-700">
                    ${optimization.total_investment.toFixed(0)}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Portfolio ROI</h3>
                  <p className="text-3xl font-bold text-orange-700">
                    {optimization.roi.toFixed(2)}x
                  </p>
                </div>
              </div>

              <div className={`p-4 rounded-lg border ${
                optimization.rebalance_needed 
                  ? 'bg-yellow-50 border-yellow-300' 
                  : 'bg-green-50 border-green-300'
              }`}>
                <h3 className="text-sm font-semibold mb-2 text-gray-800">
                  {optimization.rebalance_needed ? 'Rebalancing Recommended' : 'Portfolio Status'}
                </h3>
                <p className="text-gray-700">{optimization.recommendation}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Recommended Allocations</h3>
                <div className="space-y-3">
                  {optimization.allocations.map((alloc, idx) => {
                    const agent = agents.find(a => a.id === alloc.agent_id);
                    return (
                      <div key={alloc.agent_id} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{agent?.name || alloc.agent_id}</span>
                          <span className="text-lg font-bold text-blue-600">
                            {(alloc.recommended_allocation * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="h-3 rounded-full"
                            style={{
                              width: `${alloc.recommended_allocation * 100}%`,
                              backgroundColor: COLORS[idx % COLORS.length]
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center">
                <p className="text-gray-600">Click "Run Portfolio Optimization" to analyze your portfolio</p>
                <p className="text-sm text-gray-500 mt-1">Uses Modern Portfolio Theory for optimal allocation</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Performance Tab */}
      {activeTab === 'performance' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Revenue vs Cost Analysis</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-15} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Revenue" fill="#3B82F6" />
                <Bar dataKey="Cost" fill="#EF4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {agents.map((agent, idx) => {
              const roi = agent.revenue / agent.development_cost;
              return (
                <div key={agent.id} className="p-4 border rounded-lg hover:shadow-md transition">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-gray-800">{agent.name}</h4>
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Revenue:</span>
                      <span className="font-medium">${agent.revenue.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cost:</span>
                      <span className="font-medium">${agent.development_cost.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-gray-600">ROI:</span>
                      <span className={`font-bold ${roi > 2 ? 'text-green-600' : 'text-orange-600'}`}>
                        {roi.toFixed(2)}x
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioOptimizer;
