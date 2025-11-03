import React from 'react';
import { Rocket, Code, TrendingUp, Compass } from 'lucide-react';

interface JourneySelectionProps {
  onSelectJourney: (journey: string) => void;
}

const JourneySelection: React.FC<JourneySelectionProps> = ({ onSelectJourney }) => {
  const journeys = [
    {
      id: 'founder',
      name: 'Founder',
      icon: Rocket,
      gradient: 'from-blue-500 to-purple-600',
      description: 'Build and validate your startup idea with AI-powered agents',
      features: ['Project Validation', 'Risk Assessment', 'Agent Discovery', 'Funding Setup']
    },
    {
      id: 'developer',
      name: 'Developer',
      icon: Code,
      gradient: 'from-green-500 to-teal-600',
      description: 'Discover bounties, work on exciting projects, and earn rewards',
      features: ['Find Bounties', 'Apply to Projects', 'Complete Work', 'Get Paid']
    },
    {
      id: 'investor',
      name: 'Investor',
      icon: TrendingUp,
      gradient: 'from-yellow-500 to-orange-600',
      description: 'Discover opportunities, analyze risks, and build your portfolio',
      features: ['Discover Agents', 'Risk Analysis', 'Execute Investments', 'Monitor Portfolio']
    },
    {
      id: 'explorer',
      name: 'Explorer',
      icon: Compass,
      gradient: 'from-purple-500 to-pink-600',
      description: 'Explore the platform and unlock the full potential of AI agents',
      features: ['Discover Agents', 'Monitor Performance', 'Try Features', 'Master Platform']
    }
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Journey</h1>
        <p className="text-xl text-gray-600">
          Select a guided experience tailored to your role and goals
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {journeys.map((journey) => {
          const Icon = journey.icon;
          
          return (
            <div
              key={journey.id}
              onClick={() => onSelectJourney(journey.id)}
              className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer overflow-hidden group"
            >
              <div className={`h-32 bg-gradient-to-r ${journey.gradient} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                <Icon className="w-16 h-16 text-white" />
              </div>
              
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-3">{journey.name} Journey</h2>
                <p className="text-gray-600 mb-4">{journey.description}</p>
                
                <div className="space-y-2">
                  {journey.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                      <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${journey.gradient}`}></div>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <button className={`mt-6 w-full py-3 rounded-lg font-semibold text-white bg-gradient-to-r ${journey.gradient} hover:opacity-90 transition-opacity`}>
                  Start {journey.name} Journey
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Not sure which journey to choose?</h3>
        <p className="text-gray-700 mb-4">
          Each journey is designed to guide you through specific workflows and features. 
          You can always switch between journeys or explore all features directly from the dashboard.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <strong className="text-gray-900">Founder Journey:</strong> Best for startup entrepreneurs
          </div>
          <div>
            <strong className="text-gray-900">Developer Journey:</strong> Best for technical specialists
          </div>
          <div>
            <strong className="text-gray-900">Investor Journey:</strong> Best for investors and backers
          </div>
          <div>
            <strong className="text-gray-900">Explorer Journey:</strong> Best for first-time users
          </div>
        </div>
      </div>
    </div>
  );
};

export default JourneySelection;
