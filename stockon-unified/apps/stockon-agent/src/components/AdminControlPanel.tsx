import React, { useState } from 'react';

const AdminControlPanel: React.FC = () => {
  const [activeControl, setActiveControl] = useState('overview');

  const platformStats = {
    totalAgents: 47,
    activeAgents: 32,
    totalRevenue: 2847500,
    monthlyGrowth: 23.4,
    platformFees: 347200,
    investorCount: 156,
    portfolioValue: 8750000
  };

  const systemHealth = {
    uptime: '99.9%',
    responseTime: 245,
    errorRate: 0.01,
    edgeFunctions: 16,
    databaseHealth: 'Excellent',
    lastUpdate: '2 mins ago'
  };

  const recentActivities = [
    { time: '2 mins ago', action: 'New agent deployed', agent: 'CryptoTrend Analyzer', investor: 'Alpha Capital' },
    { time: '15 mins ago', action: 'Portfolio rebalanced', agent: 'AI Marketing Suite', amount: '$125K' },
    { time: '1 hour ago', action: 'Kill rule triggered', agent: 'SocialMedia Bot', reason: 'Low performance' },
    { time: '2 hours ago', action: 'Scale-up executed', agent: 'E-commerce Optimizer', allocation: '+500%' },
    { time: '3 hours ago', action: 'New investor onboarded', investor: 'Beta Ventures', portfolio: '$500K' },
    { time: '5 hours ago', action: 'Market Intelligence scan', findings: '3 opportunities detected' }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Agents</p>
              <p className="text-white text-3xl font-bold">{platformStats.totalAgents}</p>
              <p className="text-blue-200 text-xs">{platformStats.activeAgents} active</p>
            </div>
            <div className="text-blue-200 text-2xl">🤖</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Portfolio Value</p>
              <p className="text-white text-3xl font-bold">${(platformStats.portfolioValue / 1000000).toFixed(1)}M</p>
              <p className="text-green-200 text-xs">+{platformStats.monthlyGrowth}% this month</p>
            </div>
            <div className="text-green-200 text-2xl">💰</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Active Investors</p>
              <p className="text-white text-3xl font-bold">{platformStats.investorCount}</p>
              <p className="text-purple-200 text-xs">${(platformStats.platformFees / 1000).toFixed(0)}K fees earned</p>
            </div>
            <div className="text-purple-200 text-2xl">👥</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">System Health</p>
              <p className="text-white text-3xl font-bold">{systemHealth.uptime}</p>
              <p className="text-orange-200 text-xs">{systemHealth.responseTime}ms response</p>
            </div>
            <div className="text-orange-200 text-2xl">⚡</div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">Recent Platform Activity</h3>
          <p className="text-gray-600">Real-time updates from all platform operations</p>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">
                      {activity.agent && `Agent: ${activity.agent} `}
                      {activity.investor && `Investor: ${activity.investor} `}
                      {activity.amount && `Amount: ${activity.amount} `}
                      {activity.reason && `Reason: ${activity.reason} `}
                      {activity.allocation && `Allocation: ${activity.allocation} `}
                      {activity.portfolio && `Portfolio: ${activity.portfolio} `}
                      {activity.findings && `Findings: ${activity.findings} `}
                    </p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSystemControls = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">System Controls</h3>
          <p className="text-gray-600">Manage platform operations and settings</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-blue-50 rounded-lg">
              <h4 className="font-bold text-blue-900 mb-4">🎯 Portfolio Management</h4>
              <div className="space-y-3">
                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                  Trigger Rebalancing
                </button>
                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                  Update Kill Rules
                </button>
                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                  Scale Up/Scale Down
                </button>
              </div>
            </div>

            <div className="p-6 bg-green-50 rounded-lg">
              <h4 className="font-bold text-green-900 mb-4">👥 Investor Relations</h4>
              <div className="space-y-3">
                <button className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                  Onboard Investor
                </button>
                <button className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                  Send Portfolio Report
                </button>
                <button className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                  Update Tiers
                </button>
              </div>
            </div>

            <div className="p-6 bg-purple-50 rounded-lg">
              <h4 className="font-bold text-purple-900 mb-4">🤖 Agent Operations</h4>
              <div className="space-y-3">
                <button className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
                  Deploy New Agent
                </button>
                <button className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
                  Agent Health Check
                </button>
                <button className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
                  Performance Review
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edge Functions Status */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">Edge Functions Status</h3>
          <p className="text-gray-600">{systemHealth.edgeFunctions} functions operational</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: 'Portfolio Optimizer', status: '✅', latency: '120ms' },
              { name: 'ML Success Predictor', status: '✅', latency: '245ms' },
              { name: 'Auto Marketing', status: '✅', latency: '180ms' },
              { name: 'A/B Testing', status: '✅', latency: '95ms' },
              { name: 'Bundling Engine', status: '✅', latency: '156ms' },
              { name: 'Pivot Engine', status: '✅', latency: '203ms' },
              { name: 'Market Intelligence', status: '✅', latency: '167ms' },
              { name: 'Agent Marketplace', status: '✅', latency: '134ms' }
            ].map((func, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">{func.name}</span>
                <div className="text-right">
                  <div className="text-xs text-green-600">{func.status} Active</div>
                  <div className="text-xs text-gray-500">{func.latency}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Revenue Analytics</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Revenue Generated</span>
              <span className="font-bold text-green-600">${(platformStats.totalRevenue / 1000000).toFixed(2)}M</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Platform Fees (10%)</span>
              <span className="font-bold text-blue-600">${(platformStats.platformFees / 1000).toFixed(0)}K</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Average Agent Revenue</span>
              <span className="font-bold text-purple-600">${(platformStats.totalRevenue / platformStats.totalAgents / 1000).toFixed(0)}K</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Monthly Growth Rate</span>
              <span className="font-bold text-orange-600">+{platformStats.monthlyGrowth}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Performance Metrics</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Success Rate</span>
              <span className="font-bold text-green-600">73.2%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Avg Sharpe Ratio</span>
              <span className="font-bold text-blue-600">2.45</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Risk-Adjusted Return</span>
              <span className="font-bold text-purple-600">18.7%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Portfolio Correlation</span>
              <span className="font-bold text-orange-600">0.23</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6 rounded-xl shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Admin Control Panel</h2>
            <p className="text-gray-300 mt-2">Platform Operations & Management Dashboard</p>
          </div>
          <div className="text-right">
            <div className="text-white text-sm">Last Updated</div>
            <div className="text-gray-300 text-sm">{systemHealth.lastUpdate}</div>
          </div>
        </div>
      </div>

      {/* Control Tabs */}
      <div className="flex space-x-2">
        {[
          { id: 'overview', name: 'Platform Overview', icon: '📊' },
          { id: 'controls', name: 'System Controls', icon: '⚙️' },
          { id: 'analytics', name: 'Analytics', icon: '📈' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveControl(tab.id)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeControl === tab.id
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {activeControl === 'overview' && renderOverview()}
      {activeControl === 'controls' && renderSystemControls()}
      {activeControl === 'analytics' && renderAnalytics()}
    </div>
  );
};

export default AdminControlPanel;