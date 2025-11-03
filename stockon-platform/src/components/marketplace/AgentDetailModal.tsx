import React, { useState } from 'react';
import { Agent } from '../../types/agents.types';
import { X, TrendingUp, Users, DollarSign, Activity, Shield, GitBranch, Zap } from 'lucide-react';
import { getAgentById } from '../../data/agentsData';

interface AgentDetailModalProps {
  agent: Agent;
  onClose: () => void;
}

export const AgentDetailModal: React.FC<AgentDetailModalProps> = ({
  agent,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'technical' | 'dependencies'>('overview');

  // Get dependent and triggered agents
  const dependentAgents = agent.dependsOn?.map((id) => getAgentById(id)).filter(Boolean) || [];
  const triggeredAgents = agent.triggers?.map((id) => getAgentById(id)).filter(Boolean) || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="text-6xl">{agent.icon}</div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {agent.name}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  {agent.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-full text-sm font-medium">
                    {agent.status}
                  </span>
                  <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 rounded-full text-sm font-medium">
                    {agent.tier}
                  </span>
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium">
                    {agent.category.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="h-6 w-6 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 flex">
          {['overview', 'performance', 'technical', 'dependencies'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === tab
                  ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Key Features */}
              {agent.keyFeatures && agent.keyFeatures.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Key Features
                  </h3>
                  <ul className="space-y-2">
                    {agent.keyFeatures.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Use Cases */}
              {agent.useCases && agent.useCases.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Use Cases
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {agent.useCases.map((useCase, index) => (
                      <div
                        key={index}
                        className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                      >
                        <p className="text-gray-700 dark:text-gray-300">{useCase}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Target Roles */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Target Roles
                </h3>
                <div className="flex flex-wrap gap-2">
                  {agent.targetRoles.map((role) => (
                    <span
                      key={role}
                      className="px-4 py-2 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 rounded-lg font-medium"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              {/* Investment Info */}
              {agent.investment && (
                <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200 mb-4">
                    Investment Opportunity
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-blue-700 dark:text-blue-300">Token Price</p>
                      <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                        ${agent.investment.tokenPrice.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-blue-700 dark:text-blue-300">Available</p>
                      <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                        {agent.investment.availableTokens.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-blue-700 dark:text-blue-300">Min Investment</p>
                      <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                        ${agent.investment.minInvestment}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-blue-700 dark:text-blue-300">Market Cap</p>
                      <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                        ${((agent.investment.marketCap || 0) / 1000000).toFixed(1)}M
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Bounty Info */}
              {agent.bounty && (
                <div className="p-6 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-200 mb-4">
                    Bounty Information
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-purple-700 dark:text-purple-300">Bounty Amount</span>
                      <span className="text-3xl font-bold text-purple-900 dark:text-purple-100">
                        ${agent.bounty.amount.toLocaleString()}
                      </span>
                    </div>
                    {agent.bounty.deadline && (
                      <div className="flex items-center justify-between">
                        <span className="text-purple-700 dark:text-purple-300">Deadline</span>
                        <span className="font-semibold text-purple-900 dark:text-purple-100">
                          {agent.bounty.deadline}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="text-purple-700 dark:text-purple-300 mb-2">Required Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {agent.bounty.requiredSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-sm"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'performance' && agent.metrics && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {agent.metrics.revenue && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                      <span className="text-sm text-green-700 dark:text-green-300">Revenue</span>
                    </div>
                    <p className="text-3xl font-bold text-green-900 dark:text-green-100">
                      ${agent.metrics.revenue.toLocaleString()}/mo
                    </p>
                  </div>
                )}
                {agent.metrics.roi && (
                  <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      <span className="text-sm text-purple-700 dark:text-purple-300">ROI</span>
                    </div>
                    <p className="text-3xl font-bold text-purple-900 dark:text-purple-100">
                      {agent.metrics.roi}%
                    </p>
                  </div>
                )}
                {agent.metrics.activeUsers && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm text-blue-700 dark:text-blue-300">Active Users</span>
                    </div>
                    <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                      {agent.metrics.activeUsers.toLocaleString()}
                    </p>
                  </div>
                )}
                {agent.metrics.uptime && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className="h-5 w-5 text-green-600 dark:text-green-400" />
                      <span className="text-sm text-green-700 dark:text-green-300">Uptime</span>
                    </div>
                    <p className="text-3xl font-bold text-green-900 dark:text-green-100">
                      {agent.metrics.uptime}%
                    </p>
                  </div>
                )}
                {agent.metrics.riskLevel && (
                  <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                      <span className="text-sm text-orange-700 dark:text-orange-300">Risk Level</span>
                    </div>
                    <p className="text-3xl font-bold text-orange-900 dark:text-orange-100">
                      {agent.metrics.riskLevel}/10
                    </p>
                  </div>
                )}
                {agent.metrics.growthRate && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm text-blue-700 dark:text-blue-300">Growth Rate</span>
                    </div>
                    <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                      +{agent.metrics.growthRate}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'technical' && agent.technical && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Tech Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {agent.technical.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {agent.technical.apiEndpoint && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    API Endpoint
                  </h3>
                  <code className="block p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-800 dark:text-gray-200">
                    {agent.technical.apiEndpoint}
                  </code>
                </div>
              )}

              {agent.technical.documentation && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Documentation
                  </h3>
                  <a
                    href={agent.technical.documentation}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {agent.technical.documentation}
                  </a>
                </div>
              )}

              {agent.technical.github && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    GitHub Repository
                  </h3>
                  <a
                    href={agent.technical.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2"
                  >
                    <GitBranch className="h-5 w-5" />
                    {agent.technical.github}
                  </a>
                </div>
              )}
            </div>
          )}

          {activeTab === 'dependencies' && (
            <div className="space-y-6">
              {dependentAgents.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Depends On
                  </h3>
                  <div className="space-y-2">
                    {dependentAgents.map((dep) => (
                      <div
                        key={dep!.id}
                        className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 flex items-center gap-3"
                      >
                        <span className="text-3xl">{dep!.icon}</span>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {dep!.name}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {dep!.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {triggeredAgents.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Can Trigger
                  </h3>
                  <div className="space-y-2">
                    {triggeredAgents.map((triggered) => (
                      <div
                        key={triggered!.id}
                        className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 flex items-center gap-3"
                      >
                        <span className="text-3xl">{triggered!.icon}</span>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {triggered!.name}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {triggered!.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {dependentAgents.length === 0 && triggeredAgents.length === 0 && (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No dependencies or triggers configured for this agent.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3">
          {agent.status === 'LIVE' && agent.investment && (
            <button className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors">
              Invest Now
            </button>
          )}
          {agent.status === 'NEEDED' && agent.bounty && (
            <button className="flex-1 py-3 px-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors">
              Apply for Bounty
            </button>
          )}
          {agent.status === 'BETA' && (
            <button className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors">
              Try Beta
            </button>
          )}
          {(agent.status === 'Q1_2026' || agent.status === 'Q2_2026') && (
            <button className="flex-1 py-3 px-6 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-colors">
              Get Notified
            </button>
          )}
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
