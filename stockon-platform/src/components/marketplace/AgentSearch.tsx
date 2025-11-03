import React from 'react';
import { Search, X, Loader2 } from 'lucide-react';

interface AgentSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onClear: () => void;
  isSearching?: boolean;
  placeholder?: string;
}

export const AgentSearch: React.FC<AgentSearchProps> = ({
  searchQuery,
  onSearchChange,
  onClear,
  isSearching = false,
  placeholder = 'Search agents by name, category, features...',
}) => {
  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100 placeholder-gray-500"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {isSearching && (
            <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
          )}
          {searchQuery && (
            <button
              onClick={onClear}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
            </button>
          )}
        </div>
      </div>
      {searchQuery && (
        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Searching for: <span className="font-medium text-gray-900 dark:text-gray-100">{searchQuery}</span>
        </div>
      )}
    </div>
  );
};
