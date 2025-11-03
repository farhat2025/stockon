import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Rocket, Search, DollarSign, BarChart3 } from 'lucide-react';
import FounderJourneyValidator from '../FounderJourneyValidator';
import MarketplaceBrowser from '../MarketplaceBrowser';
import InvestmentDashboard from '../InvestmentDashboard';

type JourneyStep = 'welcome' | 'validate' | 'marketplace' | 'invest' | 'complete';

const FounderJourney: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<JourneyStep>('welcome');
  const [validationComplete, setValidationComplete] = useState(false);
  const [agentSelected, setAgentSelected] = useState(false);

  const steps = [
    { id: 'welcome', name: 'Welcome', icon: Rocket, completed: currentStep !== 'welcome' },
    { id: 'validate', name: 'Validate Idea', icon: CheckCircle, completed: validationComplete },
    { id: 'marketplace', name: 'Find Agents', icon: Search, completed: agentSelected },
    { id: 'invest', name: 'Fund Project', icon: DollarSign, completed: false },
    { id: 'complete', name: 'Launch', icon: BarChart3, completed: false },
  ];

  const renderWelcome = () => (
    <div className="max-w-4xl mx-auto text-center py-12">
      <div className="mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Rocket className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Your Founder Journey</h1>
        <p className="text-xl text-gray-600 mb-8">
          Build and validate your startup idea with AI-powered agents
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 1: Validate</h3>
          </div>
          <p className="text-gray-600">
            Use Agent #1 (AI Project Validator) to assess your startup idea. Get validation scores, 
            strengths, weaknesses, and risk analysis powered by Agent #13.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Search className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 2: Discover</h3>
          </div>
          <p className="text-gray-600">
            Browse Agent #14 (Marketplace Manager) to find development agents, 
            technical specialists, and marketing experts for your project.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 3: Fund</h3>
          </div>
          <p className="text-gray-600">
            Use Agent #2 (Smart Contract Custodian) to fund your project or 
            hire agents. Secure blockchain-based payment processing.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 4: Launch</h3>
          </div>
          <p className="text-gray-600">
            Monitor your project progress, track agent performance, and manage 
            your startup development through the agent dashboard.
          </p>
        </div>
      </div>

      <button
        onClick={() => setCurrentStep('validate')}
        className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
      >
        Start Your Journey
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );

  const renderValidate = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('welcome')}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          ← Back to Overview
        </button>
      </div>
      <FounderJourneyValidator />
      <div className="mt-8 text-center">
        <button
          onClick={() => {
            setValidationComplete(true);
            setCurrentStep('marketplace');
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
        >
          Continue to Marketplace
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderMarketplace = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('validate')}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          ← Back to Validation
        </button>
      </div>
      <MarketplaceBrowser />
      <div className="mt-8 text-center">
        <button
          onClick={() => {
            setAgentSelected(true);
            setCurrentStep('invest');
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-teal-700 transition-all"
        >
          Continue to Funding
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderInvest = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('marketplace')}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          ← Back to Marketplace
        </button>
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
          <CheckCircle className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Journey Complete!</h1>
        <p className="text-xl text-gray-600 mb-8">
          You've successfully validated your idea, discovered agents, and set up funding.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <h3 className="text-2xl font-semibold mb-6">What's Next?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div>
            <h4 className="font-semibold text-lg mb-2">Monitor Progress</h4>
            <p className="text-gray-600">Track your project development and agent performance in the dashboard.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Hire More Agents</h4>
            <p className="text-gray-600">Return to the marketplace to find additional specialists as needed.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Scale Your Startup</h4>
            <p className="text-gray-600">Use the advanced features to optimize and grow your business.</p>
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
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all"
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
                          ? 'bg-blue-600 text-white'
                          : isCompleted
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-4 ${
                        isCompleted ? 'bg-green-600' : 'bg-gray-200'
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
        {currentStep === 'validate' && renderValidate()}
        {currentStep === 'marketplace' && renderMarketplace()}
        {currentStep === 'invest' && renderInvest()}
        {currentStep === 'complete' && renderComplete()}
      </div>
    </div>
  );
};

export default FounderJourney;
