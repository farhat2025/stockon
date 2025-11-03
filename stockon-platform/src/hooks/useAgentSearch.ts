import { useState, useMemo, useEffect } from 'react';
import { Agent } from '../types/agents.types';

export const useAgentSearch = (agents: Agent[], debounceMs: number = 300) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchQuery, debounceMs]);

  const searchResults = useMemo(() => {
    if (!debouncedQuery.trim()) {
      return agents;
    }

    const query = debouncedQuery.toLowerCase();

    return agents.filter((agent) => {
      // Search in name
      if (agent.name.toLowerCase().includes(query)) {
        return true;
      }

      // Search in description
      if (agent.description.toLowerCase().includes(query)) {
        return true;
      }

      // Search in category
      if (agent.category.toLowerCase().includes(query)) {
        return true;
      }

      // Search in tags
      if (agent.tags?.some((tag) => tag.toLowerCase().includes(query))) {
        return true;
      }

      // Search in use cases
      if (agent.useCases?.some((useCase) => useCase.toLowerCase().includes(query))) {
        return true;
      }

      // Search in key features
      if (agent.keyFeatures?.some((feature) => feature.toLowerCase().includes(query))) {
        return true;
      }

      // Search in tier
      if (agent.tier.toLowerCase().includes(query)) {
        return true;
      }

      // Search in status
      if (agent.status.toLowerCase().includes(query)) {
        return true;
      }

      return false;
    });
  }, [agents, debouncedQuery]);

  const clearSearch = () => {
    setSearchQuery('');
    setDebouncedQuery('');
  };

  const hasActiveSearch = debouncedQuery.trim().length > 0;

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    clearSearch,
    hasActiveSearch,
    isSearching: searchQuery !== debouncedQuery,
  };
};
