import React from 'react';
import { UserRole } from '../../types/agents.types';
import { Briefcase, Code, TrendingUp, Shield } from 'lucide-react';

interface UserJourneySelectorProps {
  selectedRole: UserRole | null;
  onRoleSelect: (role: UserRole) => void;
}

const roleConfig = {
  FOUNDER: {
    icon: Briefcase,
    label: 'Founder',
    description: 'Launch and scale your business',
    color: 'blue',
  },
  DEVELOPER: {
    icon: Code,
    label: 'Developer',
    description: 'Build and earn from bounties',
    color: 'green',
  },
  INVESTOR: {
    icon: TrendingUp,
    label: 'Investor',
    description: 'Invest in AI agents',
    color: 'purple',
  },
  ADMIN: {
    icon: Shield,
    label: 'Admin',
    description: 'Manage platform',
    color: 'red',
  },
};

export const UserJourneySelector: React.FC<UserJourneySelectorProps> = ({
  selectedRole,
  onRoleSelect,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Choose Your Journey
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.entries(roleConfig) as [UserRole, typeof roleConfig[UserRole]][]).map(
          ([role, config]) => {
            const Icon = config.icon;
            const isSelected = selectedRole === role;
            const colorClasses = {
              blue: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20',
              green: 'border-green-500 bg-green-50 dark:bg-green-900/20',
              purple: 'border-purple-500 bg-purple-50 dark:bg-purple-900/20',
              red: 'border-red-500 bg-red-50 dark:bg-red-900/20',
            };
            const iconColors = {
              blue: 'text-blue-600 dark:text-blue-400',
              green: 'text-green-600 dark:text-green-400',
              purple: 'text-purple-600 dark:text-purple-400',
              red: 'text-red-600 dark:text-red-400',
            };

            return (
              <button
                key={role}
                onClick={() => onRoleSelect(role)}
                className={`
                  p-4 rounded-lg border-2 transition-all text-left
                  ${
                    isSelected
                      ? `${colorClasses[config.color]} ring-2 ring-offset-2 ring-${config.color}-500`
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }
                `}
              >
                <Icon
                  className={`h-8 w-8 mb-3 ${
                    isSelected ? iconColors[config.color] : 'text-gray-400'
                  }`}
                />
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                  {config.label}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {config.description}
                </p>
              </button>
            );
          }
        )}
      </div>
      {selectedRole && (
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-900 dark:text-blue-200">
            <span className="font-medium">Active Journey:</span> {roleConfig[selectedRole].label}
          </p>
        </div>
      )}
    </div>
  );
};
