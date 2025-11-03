import React from 'react';
import { Agent, AgentStatus } from '../../types/agents.types';
import { Briefcase, TrendingUp, Users, Zap, CheckCircle, Clock } from 'lucide-react';

interface FounderDashboardProps {
  agents: Agent[];
  onSelectAgent: (agent: Agent) => void;
}

export const FounderDashboard: React.FC<FounderDashboardProps> = ({
  agents,
  onSelectAgent,
}) => {
  // Filter agents relevant for founders
  const liveAgents = agents.filter((a) => a.status === 'LIVE' && a.targetRoles.includes('FOUNDER'));
  const betaAgents = agents.filter((a) => a.status === 'BETA' && a.targetRoles.includes('FOUNDER'));
  const upcomingAgents = agents.filter(
    (a) => (a.status === 'Q1_2026' || a.status === 'Q2_2026') && a.targetRoles.includes('FOUNDER')
  );

  // Calculate business metrics
  const totalRevenuePotential = liveAgents.reduce(
    (sum, agent) => sum + (agent.metrics?.revenue || 0),
    0
  );
  const avgROI = liveAgents.length
    ? liveAgents.reduce((sum, agent) => sum + (agent.metrics?.roi || 0), 0) / liveAgents.length
    : 0;

  // Recommended agents for founders
  const recommendedAgents = agents
    .filter((a) => a.status === 'LIVE' && a.targetRoles.includes('FOUNDER'))
    .sort((a, b) => (b.metrics?.roi || 0) - (a.metrics?.roi || 0))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Briefcase className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Founder Dashboard</h1>
        </div>
        <p className="text-blue-100 text-lg">
          Launch and scale your business with AI-powered agents
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Live Agents</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{liveAgents.length}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">In Beta</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{betaAgents.length}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="h-5 w-5 text-purple-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Avg ROI</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{avgROI.toFixed(1)}%</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="h-5 w-5 text-orange-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Coming Soon</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{upcomingAgents.length}</p>
        </div>
      </div>

      {/* Recommended Agents */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Users className="h-5 w-5" />
          Recommended for Your Business
        </h2>
        <div className="space-y-4">
          {recommendedAgents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 cursor-pointer transition-colors group"
            >
              <div className="text-4xl">{agent.icon}</div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {agent.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{agent.description}</p>
                <div className="flex items-center gap-4 mt-3 text-sm">
                  {agent.metrics?.revenue && (
                    <span className="text-green-600 dark:text-green-400">
                      ${agent.metrics.revenue.toLocaleString()}/mo
                    </span>
                  )}
                  {agent.metrics?.roi && (
                    <span className="text-purple-600 dark:text-purple-400">
                      {agent.metrics.roi}% ROI
                    </span>
                  )}
                  {agent.metrics?.activeUsers && (
                    <span className="text-gray-600 dark:text-gray-400">
                      {agent.metrics.activeUsers.toLocaleString()} users
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories for Founders */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Essential Categories for Founders
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h3 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">
              Business Strategy
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              AI Validator, Market Research, Competitor Intelligence
            </p>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h3 className="font-semibold text-green-900 dark:text-green-200 mb-2">
              Operations
            </h3>
            <p className="text-sm text-green-700 dark:text-green-300">
              Workflow Automation, Resource Planning, Task Management
            </p>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <h3 className="font-semibold text-purple-900 dark:text-purple-200 mb-2">
              Marketing & Growth
            </h3>
            <p className="text-sm text-purple-700 dark:text-purple-300">
              Auto Marketing, SEO, Social Media Management
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
