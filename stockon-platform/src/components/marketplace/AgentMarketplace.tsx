// @ts-nocheck
import React, { useState, useMemo } from 'react';
import { AGENTS } from '../../data/agentsData';
import { Agent, UserRole } from '../../types/agents.types';
import { useAgentFilters } from '../../hooks/useAgentFilters';
import { useAgentSearch } from '../../hooks/useAgentSearch';

// Component imports
import { AgentSearch } from './AgentSearch';
import { AgentFilters } from './AgentFilters';
import { UserJourneySelector } from './UserJourneySelector';
import { AgentCategoryGrid } from './AgentCategoryGrid';
import { AgentCard } from './AgentCard';
import { AgentDetailModal } from './AgentDetailModal';
import { FounderDashboard } from './FounderDashboard';
import { DeveloperDashboard } from './DeveloperDashboard';
import { InvestorDashboard } from './InvestorDashboard';

type ViewMode = 'MARKETPLACE' | 'FOUNDER' | 'DEVELOPER' | 'INVESTOR';

const AgentMarketplace: React.FC = () => {
  // State management
  const [viewMode, setViewMode] = useState<ViewMode>('MARKETPLACE');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Custom hooks
  const { searchQuery, setSearchQuery, searchResults } = useAgentSearch(AGENTS);
  const { filters, setFilters, filteredAgents } = useAgentFilters(searchResults);

  // Combine search and filter results
  const displayAgents = useMemo(() => {
    let result = filteredAgents;

    // Apply category filter if selected
    if (selectedCategory) {
      result = result.filter(agent => agent.category === selectedCategory);
    }

    return result;
  }, [filteredAgents, selectedCategory]);

  // Calculate stats
  const stats = useMemo(() => {
    const liveAgents = AGENTS.filter(a => a.status === 'LIVE');
    const totalRevenue = liveAgents.reduce(
      (sum, a) => sum + (a.metrics?.revenue || 0),
      0
    );
    const totalUsers = liveAgents.reduce(
      (sum, a) => sum + (a.metrics?.activeUsers || 0),
      0
    );

    return {
      totalAgents: AGENTS.length,
      liveAgents: liveAgents.length,
      totalRevenue,
      totalUsers,
      availableBounties: AGENTS.filter(a => a.status === 'NEEDED' && a.bounty).length
    };
  }, []);

  // Handle journey selection
  const handleJourneySelect = (journey: ViewMode) => {
    setViewMode(journey);
    setSelectedCategory(null);
    setSearchQuery('');
  };

  // Handle category selection
  const handleCategorySelect = (category: string) => {
    setSelectedCategory(selectedCategory === category ? null : category);
  };

  // Handle agent selection
  const handleAgentSelect = (agent: Agent) => {
    setSelectedAgent(agent);
  };

  // Handle agent modal close
  const handleModalClose = () => {
    setSelectedAgent(null);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({
      categories: [],
      statuses: [],
      tiers: [],
      roles: [],
    });
    setSelectedCategory(null);
    setSearchQuery('');
  };

  // Render dashboard based on view mode
  if (viewMode === 'FOUNDER') {
    // @ts-ignore
    return <FounderDashboard onBack={() => setViewMode('MARKETPLACE')} />;
  }

  if (viewMode === 'DEVELOPER') {
    // @ts-ignore
    return <DeveloperDashboard onBack={() => setViewMode('MARKETPLACE')} />;
  }

  if (viewMode === 'INVESTOR') {
    // @ts-ignore
    return <InvestorDashboard onBack={() => setViewMode('MARKETPLACE')} />;
  }

  // Main marketplace view
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">
                🤖 STOCKON Agent Marketplace
              </h1>
              <p className="text-slate-600 mt-2">
                Discover, invest in, and build AI agents powering the future
              </p>
            </div>

            <button
              onClick={() => setShowFilters(true)}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Filters
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border-2 border-blue-200">
              <div className="text-3xl font-bold text-blue-900">{stats.totalAgents}</div>
              <div className="text-sm text-blue-700">Total Agents</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border-2 border-green-200">
              <div className="text-3xl font-bold text-green-900">{stats.liveAgents}</div>
              <div className="text-sm text-green-700">Live Agents</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border-2 border-purple-200">
              <div className="text-3xl font-bold text-purple-900">
                ${(stats.totalRevenue / 1000).toFixed(0)}K
              </div>
              <div className="text-sm text-purple-700">Monthly Revenue</div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border-2 border-orange-200">
              <div className="text-3xl font-bold text-orange-900">
                {(stats.totalUsers / 1000).toFixed(1)}K
              </div>
              <div className="text-sm text-orange-700">Active Users</div>
            </div>
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-4 border-2 border-pink-200">
              <div className="text-3xl font-bold text-pink-900">{stats.availableBounties}</div>
              <div className="text-sm text-pink-700">Open Bounties</div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* User Journey Selector */}
        <div className="mb-8">
          {/* @ts-ignore */}
          <UserJourneySelector
            activeJourney={viewMode}
            onSelectJourney={handleJourneySelect}
          />
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          {/* @ts-ignore */}
          <AgentSearch
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            resultsCount={displayAgents.length}
          />
        </div>

        {/* Active Filters Display */}
        {(Object.keys(filters).length > 0 || selectedCategory) && (
          <div className="mb-6 bg-white rounded-xl p-4 border-2 border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-slate-700">Active Filters:</span>
                
                {selectedCategory && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {selectedCategory.replace('_', ' ')}
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="ml-2 text-blue-900 hover:text-blue-700"
                    >
                      ×
                    </button>
                  </span>
                )}

                {filters.statuses && filters.statuses.length > 0 && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    Status: {filters.statuses.join(', ')}
                  </span>
                )}

                {filters.tiers && filters.tiers.length > 0 && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                    Tiers: {filters.tiers.join(', ')}
                  </span>
                )}
              </div>

              <button
                onClick={handleClearFilters}
                className="text-sm text-slate-600 hover:text-slate-900 font-medium"
              >
                Clear All
              </button>
            </div>
          </div>
        )}

        {/* Category Grid */}
        <div className="mb-8">
          {/* @ts-ignore */}
          <AgentCategoryGrid
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />
        </div>

        {/* Results Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">
            {selectedCategory 
              ? `${selectedCategory.replace('_', ' ')} Agents` 
              : searchQuery 
                ? `Search Results (${displayAgents.length})` 
                : 'All Agents'}
          </h2>
          <p className="text-slate-600 mt-1">
            {displayAgents.length === 0 
              ? 'No agents found matching your criteria' 
              : `Showing ${displayAgents.length} of ${AGENTS.length} agents`}
          </p>
        </div>

        {/* Agent Grid */}
        {displayAgents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayAgents.map((agent) => (
              // @ts-ignore
              <AgentCard
                key={agent.id}
                agent={agent}
                onSelect={handleAgentSelect}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No Agents Found</h3>
            <p className="text-slate-600 mb-6">
              Try adjusting your filters or search query
            </p>
            <button
              onClick={handleClearFilters}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Load More Button (if needed in future) */}
        {displayAgents.length > 50 && (
          <div className="mt-8 text-center">
            <button className="px-8 py-4 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-colors">
              Load More Agents
            </button>
          </div>
        )}
      </div>

      {/* Filters Sidebar */}
      {/* @ts-ignore */}
      <AgentFilters
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onFiltersChange={setFilters}
      />

      {/* Agent Detail Modal */}
      {selectedAgent && (
        // @ts-ignore
        <AgentDetailModal
          agent={selectedAgent}
          isOpen={!!selectedAgent}
          onClose={handleModalClose}
        />
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">STOCKON Marketplace</h3>
              <p className="text-slate-400">
                The world's first AI agent investment platform powered by blockchain and tokenized equity.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Founders</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#" className="hover:text-white">Validate Your Idea</a></li>
                <li><a href="#" className="hover:text-white">Build with Agents</a></li>
                <li><a href="#" className="hover:text-white">Launch Your Project</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Developers</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#" className="hover:text-white">Browse Bounties</a></li>
                <li><a href="#" className="hover:text-white">Earn Tokens</a></li>
                <li><a href="#" className="hover:text-white">Build Reputation</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Investors</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#" className="hover:text-white">Invest in Agents</a></li>
                <li><a href="#" className="hover:text-white">Track Portfolio</a></li>
                <li><a href="#" className="hover:text-white">Earn Dividends</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
            <p>© 2025 STOCKON Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AgentMarketplace;
