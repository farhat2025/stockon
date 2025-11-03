// @ts-nocheck
import React, { useState, useMemo } from 'react';
import { useAgents, useFeaturedAgents } from '../../lib/queries';
import { Agent } from '../../types/agents.types';

// Component imports
import { AgentSearch } from './AgentSearch';
import { AgentFilters } from './AgentFilters';
import { UserJourneySelector } from './UserJourneySelector';
import { AgentCategoryGrid } from './AgentCategoryGrid';
import { AgentCard } from './AgentCard';
import { AgentDetailModal } from './AgentDetailModal';
import { LoadingSpinner } from '../ui/LoadingSpinner';

type ViewMode = 'MARKETPLACE' | 'FOUNDER' | 'DEVELOPER' | 'INVESTOR';

const AgentMarketplaceWithQuery: React.FC = () => {
  // State management
  const [viewMode, setViewMode] = useState<ViewMode>('MARKETPLACE');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    category: 'all',
    status: 'all',
    riskLevel: 'all',
    search: ''
  });

  // TanStack Query hooks - LIVE DATA FROM DATABASE
  const { 
    data: agents = [], 
    isLoading: agentsLoading, 
    error: agentsError,
    refetch: refetchAgents 
  } = useAgents(filters);

  const { 
    data: featuredAgents = [], 
    isLoading: featuredLoading 
  } = useFeaturedAgents();

  // Filter and search logic
  const filteredAgents = useMemo(() => {
    let result = agents;

    // Apply filters from UI
    if (filters.category && filters.category !== 'all') {
      result = result.filter(agent => agent.category === filters.category);
    }
    if (filters.status && filters.status !== 'all') {
      result = result.filter(agent => agent.status === filters.status);
    }
    if (filters.riskLevel && filters.riskLevel !== 'all') {
      result = result.filter(agent => agent.risk_level === filters.riskLevel);
    }
    if (filters.search) {
      result = result.filter(agent => 
        agent.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        agent.description?.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    return result;
  }, [agents, filters]);

  // Calculate stats from LIVE DATA
  const stats = useMemo(() => {
    const liveAgents = agents.filter(a => a.status === 'live');
    const totalRevenue = liveAgents.reduce(
      (sum, a) => sum + (a.performance_score || 0),
      0
    );
    const avgPerformance = liveAgents.length > 0 
      ? totalRevenue / liveAgents.length 
      : 0;

    return {
      totalAgents: agents.length,
      liveAgents: liveAgents.length,
      avgPerformance: avgPerformance.toFixed(1),
      totalRevenue: totalRevenue.toFixed(2),
      categories: [...new Set(agents.map(a => a.category))].length
    };
  }, [agents]);

  // Loading state
  if (agentsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Error state
  if (agentsError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600 mb-2">
            Error Loading Agents
          </h2>
          <p className="text-gray-600 mb-4">
            {agentsError.message || 'Failed to load agents'}
          </p>
          <button 
            onClick={() => refetchAgents()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Agent Marketplace
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Discover and deploy AI agents for your projects
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">
                Live Data from Database
              </div>
              <div className="text-lg font-semibold">
                {stats.totalAgents} Total Agents
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Dashboard */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Agents</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalAgents}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Live Agents</p>
                <p className="text-2xl font-bold text-gray-900">{stats.liveAgents}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Performance</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgPerformance}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-gray-900">{stats.categories}</p>
              </div>
            </div>
          </div>
        </div>

        {/* User Journey Selector */}
        <UserJourneySelector viewMode={viewMode} setViewMode={setViewMode} />

        {/* Search and Filters */}
        <div className="mb-8">
          <AgentSearch
            searchQuery={filters.search}
            onSearchChange={(search) => setFilters(prev => ({ ...prev, search }))}
            onShowFilters={() => setShowFilters(!showFilters)}
          />

          {showFilters && (
            <AgentFilters
              filters={filters}
              onFiltersChange={setFilters}
              agentCount={filteredAgents.length}
            />
          )}
        </div>

        {/* Featured Agents Section */}
        {featuredAgents.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Featured Agents
            </h2>
            {featuredLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                  </div>
                ))}
              </div>
            ) : (
              <AgentCategoryGrid agents={featuredAgents} onAgentSelect={setSelectedAgent} />
            )}
          </div>
        )}

        {/* Main Agents Grid */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              All Agents
            </h2>
            <div className="text-sm text-gray-600">
              Showing {filteredAgents.length} of {agents.length} agents
            </div>
          </div>

          {filteredAgents.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.034 0-3.9.785-5.291 2.105M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v-.106A12.318 12.318 0 018.624 15c-2.125 0-4.077.78-5.584 2.058M18 12a6 6 0 00-6-6 6 6 0 00-6 6h6z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No agents found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your search or filters to find agents.
              </p>
            </div>
          ) : (
            <AgentCategoryGrid agents={filteredAgents} onAgentSelect={setSelectedAgent} />
          )}
        </div>
      </div>

      {/* Agent Detail Modal */}
      {selectedAgent && (
        <AgentDetailModal
          agent={selectedAgent}
          isOpen={!!selectedAgent}
          onClose={() => setSelectedAgent(null)}
        />
      )}
    </div>
  );
};

export default AgentMarketplaceWithQuery;