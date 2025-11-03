import React from 'react';
import { Agent } from '../../types/agents.types';
import { TrendingUp, Users, DollarSign, Activity, Zap } from 'lucide-react';

interface AgentCardProps {
  agent: Agent;
  onClick: () => void;
}

export const AgentCard: React.FC<AgentCardProps> = ({ agent, onClick }) => {
  const statusColors = {
    LIVE: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
    BETA: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
    Q1_2026: 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400',
    Q2_2026: 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400',
    NEEDED: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  };

  const tierColors = {
    CORE: 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400',
    ORCHESTRATOR: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
    SPECIALIZED: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  };

  const tierIcons = {
    CORE: '⚙️',
    ORCHESTRATOR: '🎯',
    SPECIALIZED: '✨',
  };

  const statusLabels = {
    LIVE: 'Live',
    BETA: 'Beta',
    Q1_2026: 'Q1 2026',
    Q2_2026: 'Q2 2026',
    NEEDED: 'Bounty',
  };

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer p-6 group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="text-5xl">{agent.icon}</div>
        <div className="flex flex-col gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[agent.status]}`}>
            {statusLabels[agent.status]}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${tierColors[agent.tier]}`}>
            {tierIcons[agent.tier]} {agent.tier}
          </span>
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
        {agent.name}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
        {agent.description}
      </p>

      {/* Tags */}
      {agent.tags && agent.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {agent.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded"
            >
              {tag}
            </span>
          ))}
          {agent.tags.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded">
              +{agent.tags.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Metrics for LIVE agents */}
      {agent.status === 'LIVE' && agent.metrics && (
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          {agent.metrics.revenue && (
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Revenue</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  ${agent.metrics.revenue.toLocaleString()}/mo
                </p>
              </div>
            </div>
          )}
          {agent.metrics.roi && (
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">ROI</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {agent.metrics.roi}%
                </p>
              </div>
            </div>
          )}
          {agent.metrics.activeUsers && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Users</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {agent.metrics.activeUsers.toLocaleString()}
                </p>
              </div>
            </div>
          )}
          {agent.metrics.uptime && (
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Uptime</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {agent.metrics.uptime}%
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Investment info for LIVE agents */}
      {agent.status === 'LIVE' && agent.investment && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Token Price</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                ${agent.investment.tokenPrice.toFixed(2)}
              </p>
            </div>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
              Invest
            </button>
          </div>
        </div>
      )}

      {/* Bounty info for NEEDED agents */}
      {agent.status === 'NEEDED' && agent.bounty && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400">Bounty</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                ${agent.bounty.amount.toLocaleString()}
              </p>
            </div>
            <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors">
              Apply
            </button>
          </div>
          {agent.bounty.priority && (
            <div className="mt-2">
              <span className={`text-xs px-2 py-1 rounded-full ${
                agent.bounty.priority === 'HIGH'
                  ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                  : agent.bounty.priority === 'MEDIUM'
                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
              }`}>
                {agent.bounty.priority} Priority
              </span>
            </div>
          )}
        </div>
      )}

      {/* Coming Soon badge for future agents */}
      {(agent.status === 'Q1_2026' || agent.status === 'Q2_2026') && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center gap-2 text-orange-600 dark:text-orange-400">
            <Zap className="h-4 w-4" />
            <span className="text-sm font-medium">Coming Soon</span>
          </div>
        </div>
      )}

      {/* Beta badge */}
      {agent.status === 'BETA' && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
            Try Beta
          </button>
        </div>
      )}
    </div>
  );
};
