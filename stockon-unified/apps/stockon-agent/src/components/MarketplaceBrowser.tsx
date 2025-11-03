import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const SUPABASE_URL = "https://uarsjurrcchaxxrvqgcm.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI";

interface MarketplaceAgent {
  id: number;
  agent_name: string;
  agent_type: string;
  category: string;
  description: string;
  capabilities: string[];
  use_cases: string[];
  target_personas: string[];
  token_price: number;
  rating: number;
  review_count: number;
  usage_count: number;
  is_featured: boolean;
  recommendation_score?: number;
  recommendation_reason?: string;
}

interface SearchFilters {
  category: string;
  persona_type: string;
  search_query: string;
  min_price: string;
  max_price: string;
  featured_only: boolean;
}

interface AgentReview {
  id: number;
  rating: number;
  title: string;
  review_text: string;
  use_case: string;
  helpful_votes: number;
  created_at: string;
}

const MarketplaceBrowser: React.FC = () => {
  const [agents, setAgents] = useState<MarketplaceAgent[]>([]);
  const [recommendations, setRecommendations] = useState<MarketplaceAgent[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'browse' | 'recommendations'>('browse');
  const [selectedAgent, setSelectedAgent] = useState<any | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({
    category: '',
    persona_type: '',
    search_query: '',
    min_price: '',
    max_price: '',
    featured_only: false
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 });

  useEffect(() => {
    if (viewMode === 'recommendations') {
      loadRecommendations();
    } else {
      loadAgents();
    }
  }, [viewMode, pagination.page]);

  useEffect(() => {
    if (viewMode === 'browse') {
      setPagination(prev => ({ ...prev, page: 1 }));
      loadAgents();
    }
  }, [filters]);

  const loadAgents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.category) params.set('category', filters.category);
      if (filters.persona_type) params.set('persona_type', filters.persona_type);
      if (filters.search_query) params.set('search_query', filters.search_query);
      if (filters.min_price) params.set('min_price', filters.min_price);
      if (filters.max_price) params.set('max_price', filters.max_price);
      if (filters.featured_only) params.set('featured_only', 'true');
      params.set('method', 'browse');
      params.set('page', pagination.page.toString());
      params.set('limit', pagination.limit.toString());

      const { data, error } = await supabase.functions.invoke('agent-14-marketplace', {
        body: {},
        headers: {},
        method: 'GET'
      });

      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/agent-14-marketplace?${params.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'apikey': SUPABASE_ANON_KEY
          }
        }
      );

      const result = await response.json();
      setAgents(result.agents || []);
      setPagination(prev => ({ ...prev, ...result.pagination }));
    } catch (error) {
      console.error('Error loading agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        method: 'recommendations',
        user_id: '11111111-1111-1111-1111-111111111111',
        context: 'PERSONA_MATCH'
      });

      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/agent-14-marketplace?${params.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'apikey': SUPABASE_ANON_KEY
          }
        }
      );

      const data = await response.json();
      setRecommendations(data.recommendations || []);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAgentDetails = async (agentId: number) => {
    try {
      const params = new URLSearchParams({
        method: 'agent-details',
        agent_id: agentId.toString()
      });

      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/agent-14-marketplace?${params.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'apikey': SUPABASE_ANON_KEY
          }
        }
      );

      const data = await response.json();
      setSelectedAgent(data);
    } catch (error) {
      console.error('Error loading agent details:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      'BUSINESS': 'Business',
      'TECHNICAL': 'Code',
      'FINANCIAL': 'DollarSign',
      'MARKETING': 'TrendingUp',
      'DISCOVERY': 'Search'
    };
    return icons[category] || 'Bot';
  };

  const renderAgentCard = (agent: MarketplaceAgent, showRecommendation = false) => (
    <div key={agent.id} className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-all duration-200 border border-gray-700 hover:border-blue-500">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-semibold text-white">{agent.agent_name}</h3>
            {agent.is_featured && (
              <span className="px-2 py-1 bg-yellow-600 text-xs rounded-full font-medium">
                Featured
              </span>
            )}
          </div>
          <p className="text-gray-400 text-sm">{agent.agent_type}</p>
        </div>
        <div className="text-right ml-4">
          <p className="text-2xl font-bold text-green-400">${agent.token_price}</p>
          <p className="text-sm text-gray-400">per token</p>
        </div>
      </div>

      <p className="text-gray-300 mb-4 line-clamp-2 min-h-[3rem]">{agent.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {agent.capabilities?.slice(0, 3).map((capability: string, index: number) => (
          <span key={index} className="px-2 py-1 bg-blue-600 bg-opacity-30 text-blue-300 text-xs rounded-full border border-blue-500">
            {capability}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span className="flex items-center gap-1">
            <span className="text-yellow-400">★</span> {agent.rating}
          </span>
          <span>{agent.usage_count.toLocaleString()} uses</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => getAgentDetails(agent.id)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Details
          </button>
        </div>
      </div>

      {showRecommendation && agent.recommendation_score && (
        <div className="mt-4 p-3 bg-green-900 bg-opacity-30 border border-green-500 rounded">
          <div className="flex items-start justify-between gap-2">
            <p className="text-green-300 text-sm flex-1">
              <strong className="text-green-400">Why recommended:</strong> {agent.recommendation_reason}
            </p>
            <span className="text-green-400 text-sm font-bold whitespace-nowrap">
              {Math.round(agent.recommendation_score * 100)}% match
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text">
            Agent Marketplace
          </h1>
          <p className="text-xl text-gray-300">Discover AI agents for every need</p>
        </div>

        {/* View Toggle */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-800 rounded-lg p-1 flex border border-gray-700">
            <button
              onClick={() => setViewMode('browse')}
              className={`px-6 py-3 rounded font-medium transition-all ${
                viewMode === 'browse' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              Browse Agents
            </button>
            <button
              onClick={() => setViewMode('recommendations')}
              className={`px-6 py-3 rounded font-medium transition-all ${
                viewMode === 'recommendations' 
                  ? 'bg-purple-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              Personalized
            </button>
          </div>
        </div>

        {viewMode === 'browse' && (
          <>
            {/* Filters */}
            <div className="bg-gray-800 rounded-lg p-6 mb-8 border border-gray-700">
              <h2 className="text-xl font-semibold mb-4">Filter Agents</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <input
                  placeholder="Search agents..."
                  value={filters.search_query}
                  onChange={(e) => setFilters({...filters, search_query: e.target.value})}
                  className="p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                />
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({...filters, category: e.target.value})}
                  className="p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                >
                  <option value="">All Categories</option>
                  <option value="BUSINESS">Business</option>
                  <option value="TECHNICAL">Technical</option>
                  <option value="FINANCIAL">Financial</option>
                  <option value="MARKETING">Marketing</option>
                </select>
                <select
                  value={filters.persona_type}
                  onChange={(e) => setFilters({...filters, persona_type: e.target.value})}
                  className="p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                >
                  <option value="">All Personas</option>
                  <option value="FOUNDER">Founder</option>
                  <option value="DEVELOPER">Developer</option>
                  <option value="INVESTOR">Investor</option>
                  <option value="EXPLORER">Explorer</option>
                </select>
                <input
                  type="number"
                  placeholder="Min Price"
                  value={filters.min_price}
                  onChange={(e) => setFilters({...filters, min_price: e.target.value})}
                  className="p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                />
                <input
                  type="number"
                  placeholder="Max Price"
                  value={filters.max_price}
                  onChange={(e) => setFilters({...filters, max_price: e.target.value})}
                  className="p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                />
                <label className="flex items-center gap-2 bg-gray-700 p-3 rounded border border-gray-600 cursor-pointer hover:border-blue-500 transition-colors">
                  <input
                    type="checkbox"
                    checked={filters.featured_only}
                    onChange={(e) => setFilters({...filters, featured_only: e.target.checked})}
                    className="rounded"
                  />
                  <span>Featured Only</span>
                </label>
              </div>
            </div>

            {/* Agents Grid */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
                <p className="mt-4 text-gray-300">Loading agents...</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {agents.map(agent => renderAgentCard(agent))}
                </div>
                
                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={pagination.page === 1}
                      className="px-4 py-2 bg-gray-800 rounded border border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                    >
                      Previous
                    </button>
                    <span className="px-4 py-2 bg-gray-800 rounded border border-gray-700">
                      Page {pagination.page} of {pagination.pages}
                    </span>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                      disabled={pagination.page === pagination.pages}
                      className="px-4 py-2 bg-gray-800 rounded border border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {viewMode === 'recommendations' && (
          <div>
            <h2 className="text-2xl font-semibold mb-6 text-center">Personalized Recommendations</h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
                <p className="mt-4 text-gray-300">Generating recommendations...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map(agent => renderAgentCard(agent, true))}
              </div>
            )}
          </div>
        )}

        {/* Agent Details Modal */}
        {selectedAgent && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 rounded-lg p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-white">{selectedAgent.agent.agent_name}</h2>
                  <p className="text-gray-400 text-lg">{selectedAgent.agent.agent_type}</p>
                </div>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="text-gray-400 hover:text-white text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              
              <p className="text-lg mb-6 text-gray-300">{selectedAgent.agent.description}</p>
              
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3 text-white">Capabilities</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedAgent.agent.capabilities?.map((capability: string, index: number) => (
                    <span key={index} className="px-3 py-1 bg-blue-600 bg-opacity-30 border border-blue-500 text-blue-300 rounded-full">
                      {capability}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3 text-white">Use Cases</h3>
                <ul className="list-disc list-inside text-gray-300">
                  {selectedAgent.agent.use_cases?.map((useCase: string, index: number) => (
                    <li key={index}>{useCase}</li>
                  ))}
                </ul>
              </div>
              
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3 text-white">Reviews ({selectedAgent.reviews?.length || 0})</h3>
                {selectedAgent.reviews && selectedAgent.reviews.length > 0 ? (
                  <div className="space-y-4">
                    {selectedAgent.reviews.slice(0, 3).map((review: AgentReview) => (
                      <div key={review.id} className="bg-gray-700 p-4 rounded border border-gray-600">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-white">{review.title}</h4>
                          <span className="text-yellow-400">{'★'.repeat(review.rating)}</span>
                        </div>
                        <p className="text-gray-300 text-sm mb-2">{review.review_text}</p>
                        <p className="text-gray-400 text-xs">Use case: {review.use_case}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">No reviews yet</p>
                )}
              </div>
              
              <div className="flex items-center justify-between pt-6 border-t border-gray-700">
                <div className="text-left">
                  <p className="text-3xl font-bold text-green-400">${selectedAgent.agent.token_price}</p>
                  <p className="text-gray-400">per token</p>
                </div>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
                >
                  Start Using Agent
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketplaceBrowser;
