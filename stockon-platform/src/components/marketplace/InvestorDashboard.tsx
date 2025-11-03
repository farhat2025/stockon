import React from 'react';
import { Agent } from '../../types/agents.types';
import { TrendingUp, DollarSign, PieChart, Activity, Shield, Star } from 'lucide-react';

interface InvestorDashboardProps {
  agents: Agent[];
  onSelectAgent: (agent: Agent) => void;
}

export const InvestorDashboard: React.FC<InvestorDashboardProps> = ({
  agents,
  onSelectAgent,
}) => {
  // Filter investable agents (LIVE status with investment data)
  const investableAgents = agents.filter(
    (a) => a.status === 'LIVE' && a.investment && a.targetRoles.includes('INVESTOR')
  );

  // Top performing agents
  const topPerformers = [...investableAgents]
    .filter((a) => a.metrics?.roi)
    .sort((a, b) => (b.metrics?.roi || 0) - (a.metrics?.roi || 0))
    .slice(0, 5);

  // Calculate portfolio metrics
  const totalMarketCap = investableAgents.reduce(
    (sum, agent) => sum + (agent.investment?.tokenPrice || 0) * (agent.investment?.totalSupply || 0),
    0
  );
  const avgROI = investableAgents.length
    ? investableAgents.reduce((sum, agent) => sum + (agent.metrics?.roi || 0), 0) / investableAgents.length
    : 0;

  // Risk distribution
  const riskDistribution = {
    low: investableAgents.filter((a) => (a.metrics?.riskLevel || 0) < 3).length,
    medium: investableAgents.filter((a) => (a.metrics?.riskLevel || 0) >= 3 && (a.metrics?.riskLevel || 0) < 7).length,
    high: investableAgents.filter((a) => (a.metrics?.riskLevel || 0) >= 7).length,
  };

  // Best value opportunities (high ROI, low risk)
  const bestValue = [...investableAgents]
    .filter((a) => a.metrics?.roi && a.metrics?.riskLevel)
    .sort((a, b) => {
      const scoreA = (a.metrics?.roi || 0) / (a.metrics?.riskLevel || 10);
      const scoreB = (b.metrics?.roi || 0) / (b.metrics?.riskLevel || 10);
      return scoreB - scoreA;
    })
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Investor Dashboard</h1>
        </div>
        <p className="text-purple-100 text-lg">
          Invest in AI agents and earn from their success
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <PieChart className="h-5 w-5 text-purple-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Investable Agents</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{investableAgents.length}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="h-5 w-5 text-green-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Market Cap</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            ${(totalMarketCap / 1000000).toFixed(1)}M
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Avg ROI</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{avgROI.toFixed(1)}%</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-5 w-5 text-orange-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Low Risk</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{riskDistribution.low}</p>
        </div>
      </div>

      {/* Top Performers */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-600" />
          Top Performing Agents
        </h2>
        <div className="space-y-4">
          {topPerformers.map((agent, index) => (
            <div
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 cursor-pointer transition-colors group"
            >
              <div className="flex items-center justify-center w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-full text-purple-600 dark:text-purple-400 font-bold">
                #{index + 1}
              </div>
              <div className="text-4xl">{agent.icon}</div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400">
                      {agent.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {agent.category}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {agent.metrics?.roi}% ROI
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ${agent.investment?.tokenPrice.toFixed(2)} per token
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Revenue</span>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      ${agent.metrics?.revenue?.toLocaleString()}/mo
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Active Users</span>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {agent.metrics?.activeUsers?.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Risk Level</span>
                    <p className={`font-semibold ${
                      (agent.metrics?.riskLevel || 0) < 3
                        ? 'text-green-600 dark:text-green-400'
                        : (agent.metrics?.riskLevel || 0) < 7
                        ? 'text-orange-600 dark:text-orange-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {agent.metrics?.riskLevel}/10
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Best Value Opportunities */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Shield className="h-5 w-5 text-green-600" />
          Best Value Opportunities (High ROI, Low Risk)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bestValue.map((agent) => {
            const valueScore = ((agent.metrics?.roi || 0) / (agent.metrics?.riskLevel || 10)).toFixed(1);
            return (
              <div
                key={agent.id}
                onClick={() => onSelectAgent(agent)}
                className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 cursor-pointer transition-colors group"
              >
                <div className="text-4xl mb-3">{agent.icon}</div>
                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 mb-2">
                  {agent.name}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">ROI</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">
                      {agent.metrics?.roi}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Risk</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {agent.metrics?.riskLevel}/10
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Value Score</span>
                    <span className="font-semibold text-purple-600 dark:text-purple-400">
                      {valueScore}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400">Token Price</span>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      ${agent.investment?.tokenPrice.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risk Distribution */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Risk Distribution
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span className="font-semibold text-green-900 dark:text-green-200">Low Risk</span>
            </div>
            <p className="text-3xl font-bold text-green-700 dark:text-green-400">
              {riskDistribution.low}
            </p>
            <p className="text-sm text-green-600 dark:text-green-500 mt-1">
              Risk Level 1-2
            </p>
          </div>
          <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-orange-600" />
              <span className="font-semibold text-orange-900 dark:text-orange-200">Medium Risk</span>
            </div>
            <p className="text-3xl font-bold text-orange-700 dark:text-orange-400">
              {riskDistribution.medium}
            </p>
            <p className="text-sm text-orange-600 dark:text-orange-500 mt-1">
              Risk Level 3-6
            </p>
          </div>
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-red-600" />
              <span className="font-semibold text-red-900 dark:text-red-200">High Risk</span>
            </div>
            <p className="text-3xl font-bold text-red-700 dark:text-red-400">
              {riskDistribution.high}
            </p>
            <p className="text-sm text-red-600 dark:text-red-500 mt-1">
              Risk Level 7-10
            </p>
          </div>
        </div>
      </div>

      {/* Investment Strategy */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Investment Strategy Tips
        </h2>
        <ul className="space-y-3 text-gray-700 dark:text-gray-300">
          <li className="flex items-start gap-3">
            <span className="text-purple-600 dark:text-purple-400 text-xl">💡</span>
            <span>Diversify across different categories to minimize risk</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-purple-600 dark:text-purple-400 text-xl">📊</span>
            <span>Focus on agents with consistent revenue growth and high uptime</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-purple-600 dark:text-purple-400 text-xl">⚡</span>
            <span>Early-stage investments in beta agents can offer higher returns</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-purple-600 dark:text-purple-400 text-xl">🔒</span>
            <span>Monitor risk levels and adjust portfolio based on market conditions</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
