import React from 'react';
import { AgentFilters as AgentFiltersType, AgentCategory, AgentStatus, AgentTier, UserRole } from '../../types/agents.types';
import { Filter, X, ChevronDown, ChevronUp } from 'lucide-react';

interface AgentFiltersProps {
  filters: AgentFiltersType;
  onToggleCategory: (category: AgentCategory) => void;
  onToggleStatus: (status: AgentStatus) => void;
  onToggleTier: (tier: AgentTier) => void;
  onToggleRole: (role: UserRole) => void;
  onClearFilters: () => void;
  activeFilterCount: number;
}

export const AgentFilters: React.FC<AgentFiltersProps> = ({
  filters,
  onToggleCategory,
  onToggleStatus,
  onToggleTier,
  onToggleRole,
  onClearFilters,
  activeFilterCount,
}) => {
  const [expandedSections, setExpandedSections] = React.useState({
    categories: true,
    statuses: true,
    tiers: true,
    roles: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const categories: { value: AgentCategory; label: string }[] = [
    { value: 'BUSINESS_STRATEGY', label: 'Business Strategy' },
    { value: 'DEVELOPMENT', label: 'Development' },
    { value: 'CREATIVE_DESIGN', label: 'Creative & Design' },
    { value: 'MARKETING_GROWTH', label: 'Marketing & Growth' },
    { value: 'CUSTOMER_SUPPORT', label: 'Customer Support' },
    { value: 'LEGAL_COMPLIANCE', label: 'Legal & Compliance' },
    { value: 'OPERATIONS', label: 'Operations' },
    { value: 'INDUSTRY_SPECIFIC', label: 'Industry Specific' },
    { value: 'PLATFORM_INTEGRATIONS', label: 'Platform Integrations' },
  ];

  const statuses: { value: AgentStatus; label: string; color: string }[] = [
    { value: 'LIVE', label: 'Live', color: 'text-green-600' },
    { value: 'BETA', label: 'Beta', color: 'text-blue-600' },
    { value: 'Q1_2026', label: 'Q1 2026', color: 'text-orange-600' },
    { value: 'Q2_2026', label: 'Q2 2026', color: 'text-orange-600' },
    { value: 'NEEDED', label: 'Needed (Bounty)', color: 'text-purple-600' },
  ];

  const tiers: { value: AgentTier; label: string; icon: string }[] = [
    { value: 'CORE', label: 'Core', icon: '⚙️' },
    { value: 'ORCHESTRATOR', label: 'Orchestrator', icon: '🎯' },
    { value: 'SPECIALIZED', label: 'Specialized', icon: '✨' },
  ];

  const roles: { value: UserRole; label: string }[] = [
    { value: 'FOUNDER', label: 'Founder' },
    { value: 'DEVELOPER', label: 'Developer' },
    { value: 'INVESTOR', label: 'Investor' },
    { value: 'ADMIN', label: 'Admin' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Filters
          </h2>
          {activeFilterCount > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            onClick={onClearFilters}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1"
          >
            <X className="h-4 w-4" />
            Clear
          </button>
        )}
      </div>

      {/* Categories Filter */}
      <div className="mb-6">
        <button
          onClick={() => toggleSection('categories')}
          className="w-full flex items-center justify-between mb-3 text-sm font-medium text-gray-900 dark:text-white"
        >
          <span>Categories</span>
          {expandedSections.categories ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
        {expandedSections.categories && (
          <div className="space-y-2">
            {categories.map((category) => (
              <label
                key={category.value}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={filters.categories.includes(category.value)}
                  onChange={() => onToggleCategory(category.value)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
                  {category.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Status Filter */}
      <div className="mb-6">
        <button
          onClick={() => toggleSection('statuses')}
          className="w-full flex items-center justify-between mb-3 text-sm font-medium text-gray-900 dark:text-white"
        >
          <span>Status</span>
          {expandedSections.statuses ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
        {expandedSections.statuses && (
          <div className="space-y-2">
            {statuses.map((status) => (
              <label
                key={status.value}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={filters.statuses.includes(status.value)}
                  onChange={() => onToggleStatus(status.value)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className={`text-sm ${status.color} group-hover:opacity-80`}>
                  {status.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Tier Filter */}
      <div className="mb-6">
        <button
          onClick={() => toggleSection('tiers')}
          className="w-full flex items-center justify-between mb-3 text-sm font-medium text-gray-900 dark:text-white"
        >
          <span>Agent Tier</span>
          {expandedSections.tiers ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
        {expandedSections.tiers && (
          <div className="space-y-2">
            {tiers.map((tier) => (
              <label
                key={tier.value}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={filters.tiers.includes(tier.value)}
                  onChange={() => onToggleTier(tier.value)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
                  {tier.icon} {tier.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Target Role Filter */}
      <div>
        <button
          onClick={() => toggleSection('roles')}
          className="w-full flex items-center justify-between mb-3 text-sm font-medium text-gray-900 dark:text-white"
        >
          <span>Target Role</span>
          {expandedSections.roles ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
        {expandedSections.roles && (
          <div className="space-y-2">
            {roles.map((role) => (
              <label
                key={role.value}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={filters.roles.includes(role.value)}
                  onChange={() => onToggleRole(role.value)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
                  {role.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
