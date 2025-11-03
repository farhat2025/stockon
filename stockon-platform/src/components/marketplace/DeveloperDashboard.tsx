import React from 'react';
import { Agent } from '../../types/agents.types';
import { Code, DollarSign, Trophy, GitBranch, Clock, TrendingUp } from 'lucide-react';

interface DeveloperDashboardProps {
  agents: Agent[];
  onSelectAgent: (agent: Agent) => void;
}

export const DeveloperDashboard: React.FC<DeveloperDashboardProps> = ({
  agents,
  onSelectAgent,
}) => {
  // Filter bounty agents (NEEDED status)
  const bountyAgents = agents.filter((a) => a.status === 'NEEDED');

  // Sort by bounty amount
  const topBounties = [...bountyAgents]
    .sort((a, b) => (b.bounty?.amount || 0) - (a.bounty?.amount || 0))
    .slice(0, 5);

  // Calculate total bounty pool
  const totalBountyPool = bountyAgents.reduce((sum, agent) => sum + (agent.bounty?.amount || 0), 0);

  // Group by tech stack
  const bountyByTechStack: Record<string, number> = {};
  bountyAgents.forEach((agent) => {
    agent.bounty?.requiredSkills.forEach((skill) => {
      bountyByTechStack[skill] = (bountyByTechStack[skill] || 0) + (agent.bounty?.amount || 0);
    });
  });

  const topTechStacks = Object.entries(bountyByTechStack)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Code className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Developer Dashboard</h1>
        </div>
        <p className="text-green-100 text-lg">
          Build AI agents and earn bounties from the community
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="h-5 w-5 text-yellow-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Active Bounties</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{bountyAgents.length}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="h-5 w-5 text-green-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Pool</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            ${totalBountyPool.toLocaleString()}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Avg Bounty</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            ${bountyAgents.length ? Math.round(totalBountyPool / bountyAgents.length).toLocaleString() : 0}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="h-5 w-5 text-purple-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Priority High</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {bountyAgents.filter((a) => a.bounty?.priority === 'HIGH').length}
          </p>
        </div>
      </div>

      {/* Top Bounties */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-600" />
          Top Bounties
        </h2>
        <div className="space-y-4">
          {topBounties.map((agent, index) => (
            <div
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 cursor-pointer transition-colors group"
            >
              <div className="flex items-center justify-center w-10 h-10 bg-yellow-100 dark:bg-yellow-900/20 rounded-full text-yellow-600 dark:text-yellow-400 font-bold">
                #{index + 1}
              </div>
              <div className="text-4xl">{agent.icon}</div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400">
                      {agent.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {agent.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ${agent.bounty?.amount.toLocaleString()}
                    </p>
                    {agent.bounty?.priority && (
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          agent.bounty.priority === 'HIGH'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                            : agent.bounty.priority === 'MEDIUM'
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
                        }`}
                      >
                        {agent.bounty.priority}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {agent.bounty?.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack Demand */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <GitBranch className="h-5 w-5" />
          Tech Stack Demand
        </h2>
        <div className="space-y-3">
          {topTechStacks.map(([tech, amount], index) => (
            <div key={tech} className="flex items-center gap-4">
              <div className="flex items-center justify-center w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-medium text-gray-600 dark:text-gray-400">
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-900 dark:text-white">{tech}</span>
                  <span className="text-green-600 dark:text-green-400 font-semibold">
                    ${amount.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${(amount / totalBountyPool) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Getting Started */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-6 border border-green-200 dark:border-green-800">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          How to Claim Bounties
        </h2>
        <ol className="space-y-3 text-gray-700 dark:text-gray-300">
          <li className="flex items-start gap-3">
            <span className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-sm font-bold">
              1
            </span>
            <span>Browse available bounties and select one that matches your skills</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-sm font-bold">
              2
            </span>
            <span>Review the technical requirements and integration specifications</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-sm font-bold">
              3
            </span>
            <span>Build the agent following our API standards and best practices</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-sm font-bold">
              4
            </span>
            <span>Submit your code via GitHub PR and await review</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-sm font-bold">
              5
            </span>
            <span>Once approved, receive your bounty payment and ongoing revenue share</span>
          </li>
        </ol>
      </div>
    </div>
  );
};
