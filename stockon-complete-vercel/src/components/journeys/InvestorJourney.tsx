import React, { useState } from 'react';
import { ArrowRight, CheckCircle, TrendingUp, Search, DollarSign, PieChart } from 'lucide-react';
import MarketplaceBrowser from '../MarketplaceBrowser';
import InvestmentDashboard from '../InvestmentDashboard';

type JourneyStep = 'welcome' | 'discover' | 'analyze' | 'invest' | 'complete';

const InvestorJourney: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<JourneyStep>('welcome');
  const [agentsReviewed, setAgentsReviewed] = useState(false);
  const [investmentMade, setInvestmentMade] = useState(false);

  const steps = [
    { id: 'welcome', name: 'Welcome', icon: TrendingUp, completed: currentStep !== 'welcome' },
    { id: 'discover', name: 'Discover', icon: Search, completed: agentsReviewed },
    { id: 'analyze', name: 'Analyze Risk', icon: CheckCircle, completed: false },
    { id: 'invest', name: 'Invest', icon: DollarSign, completed: investmentMade },
    { id: 'complete', name: 'Portfolio', icon: PieChart, completed: false },
  ];

  const renderWelcome = () => (
    <div className="max-w-4xl mx-auto text-center py-12">
      <div className="mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Your Investor Journey</h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover high-potential agents and projects, analyze risks, and build your portfolio
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Search className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 1: Discover</h3>
          </div>
          <p className="text-gray-600">
            Use Agent #14 (Marketplace Manager) to discover investment-grade agents and projects. 
            Get AI-powered recommendations based on your investment criteria.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 2: Analyze</h3>
          </div>
          <p className="text-gray-600">
            Review risk assessments from Agent #13 (Risk Score Agent). 
            Analyze performance metrics, ratings, and market potential.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 3: Invest</h3>
          </div>
          <p className="text-gray-600">
            Execute investments through Agent #2 (Smart Contract Custodian). 
            Secure, transparent blockchain-based transactions.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <PieChart className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Step 4: Monitor</h3>
          </div>
          <p className="text-gray-600">
            Track portfolio performance, monitor agent metrics, and optimize 
            your investment strategy through the dashboard.
          </p>
        </div>
      </div>

      <button
        onClick={() => setCurrentStep('discover')}
        className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-yellow-700 hover:to-orange-700 transition-all shadow-lg"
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
          className="text-yellow-600 hover:text-yellow-700 font-medium"
        >
          ← Back to Overview
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Discover Investment Opportunities</h2>
        <p className="text-gray-600 mb-4">
          Browse high-potential agents and projects. Use filters to find opportunities 
          that match your investment strategy and risk tolerance.
        </p>
      </div>
      <MarketplaceBrowser />
      <div className="mt-8 text-center">
        <button
          onClick={() => {
            setAgentsReviewed(true);
            setCurrentStep('analyze');
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-700 hover:to-red-700 transition-all"
        >
          Continue to Analysis
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderAnalyze = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('discover')}
          className="text-yellow-600 hover:text-yellow-700 font-medium"
        >
          ← Back to Discovery
        </button>
      </div>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Risk Analysis</h2>
          
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Selected Investment</h3>
            <p className="text-gray-700 mb-4">AI Trading Platform Project</p>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <span className="text-gray-600">Target Raise:</span>
                <span className="font-semibold ml-2">$100,000</span>
              </div>
              <div>
                <span className="text-gray-600">Current Funding:</span>
                <span className="font-semibold ml-2">$25,000 (25%)</span>
              </div>
              <div>
                <span className="text-gray-600">Token Price:</span>
                <span className="font-semibold ml-2">$10.00</span>
              </div>
              <div>
                <span className="text-gray-600">Min Investment:</span>
                <span className="font-semibold ml-2">$100</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded">
              <h4 className="font-semibold text-green-900 mb-2">Risk Level: MEDIUM</h4>
              <p className="text-sm text-green-800">
                Based on Agent #13 risk assessment, this project shows moderate risk 
                with strong potential for returns.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Key Metrics</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Team Experience</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                    <span className="text-sm font-medium">85%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Market Opportunity</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                    </div>
                    <span className="text-sm font-medium">78%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Technology Viability</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                    <span className="text-sm font-medium">65%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Competitive Advantage</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                    </div>
                    <span className="text-sm font-medium">72%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setCurrentStep('invest')}
                className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-teal-700 transition-all"
              >
                Proceed to Investment
              </button>
              <button
                onClick={() => setCurrentStep('discover')}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
              >
                Review Other Options
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderInvest = () => (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setCurrentStep('analyze')}
          className="text-yellow-600 hover:text-yellow-700 font-medium"
        >
          ← Back to Analysis
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Execute Investment</h2>
        <p className="text-gray-600 mb-4">
          Process your investment through Agent #2 (Smart Contract Custodian) with secure blockchain transactions.
        </p>
      </div>
      <InvestmentDashboard />
      <div className="mt-8 text-center">
        <button
          onClick={() => {
            setInvestmentMade(true);
            setCurrentStep('complete');
          }}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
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
        <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <PieChart className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Journey Complete!</h1>
        <p className="text-xl text-gray-600 mb-8">
          You've successfully discovered opportunities, analyzed risks, and executed your investment.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <h3 className="text-2xl font-semibold mb-6">What's Next?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div>
            <h4 className="font-semibold text-lg mb-2">Monitor Portfolio</h4>
            <p className="text-gray-600">Track your investments and agent performance through the dashboard.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Diversify Holdings</h4>
            <p className="text-gray-600">Discover new investment opportunities to balance your portfolio.</p>
          </div>
          <div>
            <h4 className="font-semibold text-lg mb-2">Optimize Returns</h4>
            <p className="text-gray-600">Use analytics to maximize your investment performance.</p>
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
          className="px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-lg font-semibold hover:from-yellow-700 hover:to-orange-700 transition-all"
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
                          ? 'bg-yellow-600 text-white'
                          : isCompleted
                          ? 'bg-orange-600 text-white'
                          : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        isActive ? 'text-yellow-600' : isCompleted ? 'text-orange-600' : 'text-gray-400'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-4 ${
                        isCompleted ? 'bg-orange-600' : 'bg-gray-200'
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
        {currentStep === 'analyze' && renderAnalyze()}
        {currentStep === 'invest' && renderInvest()}
        {currentStep === 'complete' && renderComplete()}
      </div>
    </div>
  );
};

export default InvestorJourney;
