import { useState, useMemo } from 'react';
import { Agent, AgentStatus, AgentTier, AgentCategory, UserRole } from '../types/agents.types';

export interface AgentFilters {
  categories: AgentCategory[];
  statuses: AgentStatus[];
  tiers: AgentTier[];
  roles: UserRole[];
  minRevenue?: number;
  maxRevenue?: number;
  minROI?: number;
  maxROI?: number;
  minRisk?: number;
  maxRisk?: number;
}

export const useAgentFilters = (agents: Agent[]) => {
  const [filters, setFilters] = useState<AgentFilters>({
    categories: [],
    statuses: [],
    tiers: [],
    roles: [],
  });

  const updateFilter = <K extends keyof AgentFilters>(
    key: K,
    value: AgentFilters[K]
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const toggleCategory = (category: AgentCategory) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  };

  const toggleStatus = (status: AgentStatus) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  };

  const toggleTier = (tier: AgentTier) => {
    setFilters((prev) => ({
      ...prev,
      tiers: prev.tiers.includes(tier)
        ? prev.tiers.filter((t) => t !== tier)
        : [...prev.tiers, tier],
    }));
  };

  const toggleRole = (role: UserRole) => {
    setFilters((prev) => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...prev.roles, role],
    }));
  };

  const clearFilters = () => {
    setFilters({
      categories: [],
      statuses: [],
      tiers: [],
      roles: [],
    });
  };

  const filteredAgents = useMemo(() => {
    let filtered = [...agents];

    // Filter by categories
    if (filters.categories.length > 0) {
      filtered = filtered.filter((agent) =>
        filters.categories.includes(agent.category)
      );
    }

    // Filter by statuses
    if (filters.statuses.length > 0) {
      filtered = filtered.filter((agent) =>
        filters.statuses.includes(agent.status)
      );
    }

    // Filter by tiers
    if (filters.tiers.length > 0) {
      filtered = filtered.filter((agent) =>
        filters.tiers.includes(agent.tier)
      );
    }

    // Filter by roles
    if (filters.roles.length > 0) {
      filtered = filtered.filter((agent) =>
        agent.targetRoles.some((role) => filters.roles.includes(role))
      );
    }

    // Filter by revenue
    if (filters.minRevenue !== undefined) {
      filtered = filtered.filter(
        (agent) =>
          agent.metrics?.revenue !== undefined &&
          agent.metrics.revenue >= filters.minRevenue!
      );
    }

    if (filters.maxRevenue !== undefined) {
      filtered = filtered.filter(
        (agent) =>
          agent.metrics?.revenue !== undefined &&
          agent.metrics.revenue <= filters.maxRevenue!
      );
    }

    // Filter by ROI
    if (filters.minROI !== undefined) {
      filtered = filtered.filter(
        (agent) =>
          agent.metrics?.roi !== undefined &&
          agent.metrics.roi >= filters.minROI!
      );
    }

    if (filters.maxROI !== undefined) {
      filtered = filtered.filter(
        (agent) =>
          agent.metrics?.roi !== undefined &&
          agent.metrics.roi <= filters.maxROI!
      );
    }

    // Filter by risk
    if (filters.minRisk !== undefined) {
      filtered = filtered.filter(
        (agent) =>
          agent.metrics?.riskLevel !== undefined &&
          agent.metrics.riskLevel >= filters.minRisk!
      );
    }

    if (filters.maxRisk !== undefined) {
      filtered = filtered.filter(
        (agent) =>
          agent.metrics?.riskLevel !== undefined &&
          agent.metrics.riskLevel <= filters.maxRisk!
      );
    }

    return filtered;
  }, [agents, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    count += filters.categories.length;
    count += filters.statuses.length;
    count += filters.tiers.length;
    count += filters.roles.length;
    if (filters.minRevenue !== undefined) count++;
    if (filters.maxRevenue !== undefined) count++;
    if (filters.minROI !== undefined) count++;
    if (filters.maxROI !== undefined) count++;
    if (filters.minRisk !== undefined) count++;
    if (filters.maxRisk !== undefined) count++;
    return count;
  }, [filters]);

  return {
    filters,
    setFilters,
    updateFilter,
    toggleCategory,
    toggleStatus,
    toggleTier,
    toggleRole,
    clearFilters,
    filteredAgents,
    activeFilterCount,
  };
};
