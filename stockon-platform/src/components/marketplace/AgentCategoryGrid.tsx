import React from 'react';
import { CategoryInfo } from '../../types/agents.types';
import { AGENT_CATEGORIES } from '../../data/agentsData';
import { getCategoryStats } from '../../data/agentsData';

interface AgentCategoryGridProps {
  onSelectCategory: (categoryId: string) => void;
}

export const AgentCategoryGrid: React.FC<AgentCategoryGridProps> = ({
  onSelectCategory,
}) => {
  const categoryStats = getCategoryStats();

  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:border-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:border-green-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 hover:border-purple-400',
    orange: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 hover:border-orange-400',
    teal: 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800 hover:border-teal-400',
    red: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:border-red-400',
    gray: 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 hover:border-gray-400',
    indigo: 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 hover:border-indigo-400',
    pink: 'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800 hover:border-pink-400',
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Object.values(AGENT_CATEGORIES).map((category) => {
        const stats = categoryStats[category.id] || { total: 0, live: 0 };
        const colorClass = colorClasses[category.color] || colorClasses.blue;

        return (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`${colorClass} rounded-xl p-6 border-2 transition-all hover:shadow-lg text-left group`}
          >
            {/* Icon */}
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
              {category.icon}
            </div>

            {/* Title */}
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {category.name}
            </h3>

            {/* Description */}
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {category.description}
            </p>

            {/* Stats */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Total Agents</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.total}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Live</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {stats.live}
                </p>
              </div>
            </div>

            {/* Arrow indicator */}
            <div className="mt-4 flex items-center gap-2 text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-sm font-medium">Explore</span>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </button>
        );
      })}
    </div>
  );
};
