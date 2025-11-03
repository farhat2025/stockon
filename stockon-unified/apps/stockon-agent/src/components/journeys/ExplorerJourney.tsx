import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Compass, Search, Zap, Star } from 'lucide-react';
import MarketplaceBrowser from '../MarketplaceBrowser';
import AgentOrchestrationDashboard from '../AgentOrchestrationDashboard';

type JourneyStep = 'welcome' | 'discover' | 'explore' | 'use' | 'complete';

const ExplorerJourney: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<JourneyStep>('welcome');
  const [agentsDiscovered, setAgentsDiscovered] = useState(false);
  const [agentsExplored, setAgentsExplored] = useState(false);

  const steps = [
    { id: 'welcome', name: 'Welcome', icon: Compass, completed: currentStep !== 'welcome' },
    { id: 'discover', name: 'Discover', icon: Search, completed: agentsDiscovered },
    { id: 'explore', name: 'Explore Agents', icon: Zap, completed: agentsExplored },
    { id: 'use', name: 'Use Features', icon: CheckCircle, completed: false },
    { id: 'complete', name: 'Master', icon: Star, completed: false },
  ];

  const renderWelcome = () => (
    <div className="max-w-4xl mx-auto text-center py-12">
      <div className="mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Compass className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Your Explorer Journey</h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover powerful AI agents, explore features, and unlock the full potential of the platform
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Search className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 1: Discover</h3>
          </div>
          <p className="text-gray-600">
            Use Agent #14 (Marketplace Manager) to discover all available agents. 
            Get personalized recommendations based on your interests and needs.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 2: Explore</h3>
          </div>
          <p className="text-gray-600">
            Monitor all agents through the orchestration dashboard. 
            See real-time status, performance metrics, and capabilities.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 3: Try Features</h3>
          </div>
          <p className="text-gray-600">
            Test different agents and their capabilities. Experience validation, 
            marketplace browsing, and investment features firsthand.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Star className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 4: Master</h3>
          </div>
          <p className="text-gray-600">
            Become a power user by understanding how to combine agents for 
            complex workflows and maximize platform value.
          </p>
        </div>
      </div>

      <button
        onClick={() => setCurrentStep('discover')}
        className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg"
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
          className="text-purple-600 hover:text-purple-700 font-medium"
        >
          ← Back to Overview
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Discover Available Agents</h2>
        <p className="text-gray-600 mb-4">
          Browse the complete marketplace of AI agents. Each agent is specialized for different tasks 
          and can be combined to create powerful workflows.
        </p>
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Available Agent Categories:</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span>Business (4 agents)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
              <span>Technical (5 agents)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
              <span>Financial (3 agents)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
              <span>Marketing (2 agents)</span>
            </div>
          </div>
        </div>
      </div>
      <MarketplaceBrowser />
      <div className="mt-8 text-center">
        <button
          onClick={() => {
            setAgentsDiscovered(true);
            setCurrentStep('explore');
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-600 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-pink-700 hover:to-red-700 transition-all"
        >
          Continue to Explore
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderExplore = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('discover')}
          className="text-purple-600 hover:text-purple-700 font-medium"
        >
          ← Back to Discovery
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Explore Agent Performance</h2>
        <p className="text-gray-600 mb-4">
          Monitor all agents in real-time through the orchestration dashboard. See which agents 
          are online, their performance metrics, and current activity.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3">
            <p className="text-sm text-gray-600">Agent #1</p>
            <p className="font-semibold text-blue-900">Project Validator</p>
            <p className="text-xs text-blue-700 mt-1">Validation & Scoring</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3">
            <p className="text-sm text-gray-600">Agent #2</p>
            <p className="font-semibold text-green-900">Smart Contracts</p>
            <p className="text-xs text-green-700 mt-1">Payment Processing</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-3">
            <p className="text-sm text-gray-600">Agent #13</p>
            <p className="font-semibold text-yellow-900">Risk Analysis</p>
            <p className="text-xs text-yellow-700 mt-1">Risk Assessment</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3">
            <p className="text-sm text-gray-600">Agent #14</p>
            <p className="font-semibold text-purple-900">Marketplace</p>
            <p className="text-xs text-purple-700 mt-1">Agent Discovery</p>
          </div>
        </div>
      </div>
      <AgentOrchestrationDashboard />
      <div className="mt-8 text-center">
        <button
          onClick={() => {
            setAgentsExplored(true);
            setCurrentStep('use');
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all"
        >
          Continue to Features
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderUse = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('explore')}
          className="text-purple-600 hover:text-purple-700 font-medium"
        >
          ← Back to Explore
        </button>
      </div>
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Try Key Features</h2>
          
          <div className="space-y-6">
            <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">1. Validate a Project Idea</h3>
                  <p className="text-gray-600 mb-3">
                    Navigate to "Validate Project" and test Agent #1 by submitting a startup idea. 
                    You'll receive an AI-powered validation score with strengths and weaknesses.
                  </p>
                  <button
                    onClick={() => window.location.href = '/dashboard'}
                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    Try Validation →
                  </button>
                </div>
              </div>
            </div>

            <div className="border-l-4 border-purple-500 bg-purple-50 p-6 rounded-lg">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Search className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">2. Browse the Marketplace</h3>
                  <p className="text-gray-600 mb-3">
                    Use Agent #14 to browse agents, apply filters, and get personalized recommendations. 
                    View detailed agent profiles with capabilities and reviews.
                  </p>
                  <button
                    onClick={() => window.location.href = '/dashboard'}
                    className="text-purple-600 hover:text-purple-700 font-medium text-sm"
                  >
                    Browse Marketplace →
                  </button>
                </div>
              </div>
            </div>

            <div className="border-l-4 border-green-500 bg-green-50 p-6 rounded-lg">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">3. Process a Demo Investment</h3>
                  <p className="text-gray-600 mb-3">
                    Test Agent #2 by processing a simulated investment. Experience the blockchain-based 
                    payment flow and receive transaction confirmations.
                  </p>
                  <button
                    onClick={() => window.location.href = '/dashboard'}
                    className="text-green-600 hover:text-green-700 font-medium text-sm"
                  >
                    Try Investment →
                  </button>
                </div>
              </div>
            </div>

            <div className="border-l-4 border-orange-500 bg-orange-50 p-6 rounded-lg">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">4. Monitor Agent Performance</h3>
                  <p className="text-gray-600 mb-3">
                    Use the Agent Control dashboard to see real-time metrics, system health, and 
                    individual agent performance across the platform.
                  </p>
                  <button
                    onClick={() => window.location.href = '/dashboard'}
                    className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                  >
                    View Dashboard →
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={() => setCurrentStep('complete')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
            >
              Complete Journey
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderComplete = () => (
    <div className="max-w-4xl mx-auto text-center py-12">
      <div className="mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Star className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Journey Complete!</h1>
        <p className="text-xl text-gray-600 mb-8">
          You've successfully explored the platform and discovered all agent capabilities.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <h3 className="text-2xl font-semibold mb-6">You're Now a Platform Expert!</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div>
            <h4 className="font-semibold text-lg mb-2">Advanced Workflows</h4>
            <p className="text-gray-600">Combine multiple agents to create powerful automated workflows.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Power User Features</h4>
            <p className="text-gray-600">Access advanced features and customization options.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Share Knowledge</h4>
            <p className="text-gray-600">Help other users discover the full potential of the platform.</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 mb-8">
        <h4 className="font-semibold text-lg mb-4">Recommended Next Steps:</h4>
        <div className="space-y-2 text-left">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span>Customize your dashboard with favorite agents</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span>Set up notifications for agent activities</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span>Explore advanced analytics and reporting</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span>Join the community to share tips and tricks</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={() => setCurrentStep('welcome')}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
        >
          Restart Journey
        </button>
        <button
          onClick={() => window.location.href = '/dashboard'}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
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
                          ? 'bg-purple-600 text-white'
                          : isCompleted
                          ? 'bg-pink-600 text-white'
                          : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        isActive ? 'text-purple-600' : isCompleted ? 'text-pink-600' : 'text-gray-400'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-4 ${
                        isCompleted ? 'bg-pink-600' : 'bg-gray-200'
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
        {currentStep === 'explore' && renderExplore()}
        {currentStep === 'use' && renderUse()}
        {currentStep === 'complete' && renderComplete()}
      </div>
    </div>
  );
};

export default ExplorerJourney;
