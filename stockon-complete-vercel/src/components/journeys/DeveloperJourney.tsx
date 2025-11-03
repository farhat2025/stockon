import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Code, Search, DollarSign, Trophy } from 'lucide-react';
import MarketplaceBrowser from '../MarketplaceBrowser';
import InvestmentDashboard from '../InvestmentDashboard';

type JourneyStep = 'welcome' | 'discover' | 'apply' | 'earn' | 'complete';

const DeveloperJourney: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<JourneyStep>('welcome');
  const [bountyFound, setBountyFound] = useState(false);
  const [workCompleted, setWorkCompleted] = useState(false);

  const steps = [
    { id: 'welcome', name: 'Welcome', icon: Code, completed: currentStep !== 'welcome' },
    { id: 'discover', name: 'Find Bounties', icon: Search, completed: bountyFound },
    { id: 'apply', name: 'Apply & Work', icon: CheckCircle, completed: workCompleted },
    { id: 'earn', name: 'Get Paid', icon: DollarSign, completed: false },
    { id: 'complete', name: 'Success', icon: Trophy, completed: false },
  ];

  const renderWelcome = () => (
    <div className="max-w-4xl mx-auto text-center py-12">
      <div className="mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Code className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Your Developer Journey</h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover bounties, work on exciting projects, and earn rewards
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Search className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 1: Discover</h3>
          </div>
          <p className="text-gray-600">
            Use Agent #14 (Marketplace Manager) to find bounties and development opportunities. 
            Get AI-powered recommendations based on your skills.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 2: Apply</h3>
          </div>
          <p className="text-gray-600">
            Connect with project agents, review requirements, and apply to bounties 
            that match your expertise and interests.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Code className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 3: Work</h3>
          </div>
          <p className="text-gray-600">
            Complete development tasks using agent tools and frameworks. 
            Track progress and collaborate with other specialists.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 4: Earn</h3>
          </div>
          <p className="text-gray-600">
            Receive payments through Agent #2 (Smart Contract Custodian). 
            Secure, transparent, blockchain-based compensation.
          </p>
        </div>
      </div>

      <button
        onClick={() => setCurrentStep('discover')}
        className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-green-700 hover:to-teal-700 transition-all shadow-lg"
      >
        Start Your Journey
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );

  const renderDiscover = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('welcome')}
          className="text-green-600 hover:text-green-700 font-medium"
        >
          ← Back to Overview
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Discover Bounties & Opportunities</h2>
        <p className="text-gray-600 mb-4">
          Browse available development opportunities filtered specifically for developers. 
          Find projects that match your skills and interests.
        </p>
      </div>
      <MarketplaceBrowser />
      <div className="mt-8 text-center">
        <button
          onClick={() => {
            setBountyFound(true);
            setCurrentStep('apply');
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all"
        >
          Continue to Apply
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderApply = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('discover')}
          className="text-green-600 hover:text-green-700 font-medium"
        >
          ← Back to Discovery
        </button>
      </div>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Apply to Bounty</h2>
          
          <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Selected Project</h3>
            <p className="text-gray-700 mb-4">Full Stack Developer - AI Trading Platform</p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Budget:</span>
                <span className="font-semibold ml-2">$5,000</span>
              </div>
              <div>
                <span className="text-gray-600">Timeline:</span>
                <span className="font-semibold ml-2">4 weeks</span>
              </div>
              <div>
                <span className="text-gray-600">Skills Required:</span>
                <span className="font-semibold ml-2">React, Node.js, Python</span>
              </div>
              <div>
                <span className="text-gray-600">Experience:</span>
                <span className="font-semibold ml-2">3+ years</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cover Letter
              </label>
              <textarea
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Explain why you're a great fit for this project..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Portfolio URL
              </label>
              <input
                type="url"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="https://your-portfolio.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estimated Completion Time
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 3 weeks"
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setWorkCompleted(true);
                  setCurrentStep('earn');
                }}
                className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-teal-700 transition-all"
              >
                Submit Application
              </button>
              <button
                onClick={() => setCurrentStep('discover')}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEarn = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('apply')}
          className="text-green-600 hover:text-green-700 font-medium"
        >
          ← Back to Application
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Manage Earnings</h2>
        <p className="text-gray-600 mb-4">
          Track your completed work and receive payments through secure smart contract processing.
        </p>
      </div>
      <InvestmentDashboard />
      <div className="mt-8 text-center">
        <button
          onClick={() => setCurrentStep('complete')}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-700 hover:to-red-700 transition-all"
        >
          Complete Journey
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderComplete = () => (
    <div className="max-w-4xl mx-auto text-center py-12">
      <div className="mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Journey Complete!</h1>
        <p className="text-xl text-gray-600 mb-8">
          You've successfully discovered bounties, applied to projects, and set up earnings.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <h3 className="text-2xl font-semibold mb-6">What's Next?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div>
            <h4 className="font-semibold text-lg mb-2">Find More Work</h4>
            <p className="text-gray-600">Continue discovering new bounties and opportunities in the marketplace.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Build Portfolio</h4>
            <p className="text-gray-600">Showcase completed projects to attract higher-value opportunities.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Track Earnings</h4>
            <p className="text-gray-600">Monitor your income and manage payments through the dashboard.</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={() => setCurrentStep('welcome')}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
        >
          Start New Journey
        </button>
        <button
          onClick={() => window.location.href = '/dashboard'}
          className="px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-teal-700 transition-all"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      {/* Progress Steps */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = step.completed;
              
              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                        isActive
                          ? 'bg-green-600 text-white'
                          : isCompleted
                          ? 'bg-teal-600 text-white'
                          : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        isActive ? 'text-green-600' : isCompleted ? 'text-teal-600' : 'text-gray-400'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-4 ${
                        isCompleted ? 'bg-teal-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto">
        {currentStep === 'welcome' && renderWelcome()}
        {currentStep === 'discover' && renderDiscover()}
        {currentStep === 'apply' && renderApply()}
        {currentStep === 'earn' && renderEarn()}
        {currentStep === 'complete' && renderComplete()}
      </div>
    </div>
  );
};

export default DeveloperJourney;
