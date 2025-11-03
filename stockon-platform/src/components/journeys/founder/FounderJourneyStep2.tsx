import React, { useState, useEffect } from 'react';

interface ValidationResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  marketSize: {
    tam: number;
    sam: number;
    som: number;
  };
  businessModel: {
    pricing: string;
    revenue: number;
  };
  recommendedAgents: Array<{
    id: number;
    name: string;
    role: string;
  }>;
  estimates: {
    cost: number;
    timeline: number;
  };
}

const FounderJourneyStep2: React.FC = () => {
  const [isValidating, setIsValidating] = useState(true);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

  useEffect(() => {
    // Simulate AI validation process
    const timer = setTimeout(() => {
      setValidationResult({
        score: 87,
        strengths: [
          'Large addressable market ($15B+ TAM)',
          'Clear problem-solution fit',
          'High demand from e-commerce sector',
          'Scalable AI technology'
        ],
        weaknesses: [
          'Competitive market with established players',
          'Requires significant ML training data',
          'Customer acquisition cost may be high initially'
        ],
        marketSize: {
          tam: 15000000000,
          sam: 2500000000,
          som: 125000000
        },
        businessModel: {
          pricing: 'Subscription + Usage-based',
          revenue: 250000
        },
        recommendedAgents: [
          { id: 37, name: 'API Integration Agent', role: 'Backend Integration' },
          { id: 110, name: 'ML Model Trainer', role: 'AI/ML Development' },
          { id: 44, name: 'Testing Automation', role: 'Quality Assurance' }
        ],
        estimates: {
          cost: 50000,
          timeline: 12
        }
      });
      setIsValidating(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-slate-100">
      
      {/* Progress Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-purple-600">Step 2 of 5</span>
            <span className="text-sm text-slate-600">AI Validation & Analysis</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full transition-all" style={{ width: '40%' }}></div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-8">
        
        {isValidating ? (
          // Loading State
          <div className="text-center py-20">
            <div className="text-8xl mb-6 animate-bounce">🤖</div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              AI Agents are analyzing your idea...
            </h2>
            <p className="text-xl text-slate-600 mb-8">
              This will take about 30 seconds
            </p>
            <div className="max-w-2xl mx-auto space-y-4">
              {[
                'Agent #1 (Validator) - Analyzing market viability...',
                'Agent #9 (Market Research) - Calculating TAM/SAM/SOM...',
                'Agent #7 (Business Model) - Evaluating revenue potential...',
                'Agent #15 (Financial Analyst) - Estimating costs and timeline...'
              ].map((text, i) => (
                <div key={i} className="bg-white rounded-xl p-4 border-2 border-purple-200 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-purple-600 rounded-full animate-ping"></div>
                    <span className="text-slate-700">{text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : validationResult && (
          // Results
          <div className="space-y-8">
            
            {/* Validation Score */}
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl p-8 text-white text-center">
              <div className="text-7xl font-bold mb-4">{validationResult.score}%</div>
              <h2 className="text-3xl font-bold mb-2">Validation Score</h2>
              <p className="text-xl text-white text-opacity-90">
                {validationResult.score >= 80 ? '✅ Strong idea!' : validationResult.score >= 60 ? '⚠️ Needs improvement' : '❌ High risk'}
              </p>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 rounded-2xl border-2 border-green-200 p-6">
                <h3 className="text-2xl font-bold text-green-900 mb-4">💪 Strengths</h3>
                <ul className="space-y-3">
                  {validationResult.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-green-800">
                      <span className="text-green-600 mt-1">✓</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-orange-50 rounded-2xl border-2 border-orange-200 p-6">
                <h3 className="text-2xl font-bold text-orange-900 mb-4">⚠️ Challenges</h3>
                <ul className="space-y-3">
                  {validationResult.weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-orange-800">
                      <span className="text-orange-600 mt-1">•</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Market Size */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">📊 Market Size Analysis</h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-sm text-slate-600 mb-2">Total Addressable Market</div>
                  <div className="text-3xl font-bold text-blue-600">${(validationResult.marketSize.tam / 1e9).toFixed(1)}B</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-slate-600 mb-2">Serviceable Available Market</div>
                  <div className="text-3xl font-bold text-purple-600">${(validationResult.marketSize.sam / 1e9).toFixed(1)}B</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-slate-600 mb-2">Serviceable Obtainable Market</div>
                  <div className="text-3xl font-bold text-green-600">${(validationResult.marketSize.som / 1e6).toFixed(0)}M</div>
                </div>
              </div>
            </div>

            {/* Business Model */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">💰 Business Model</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-blue-50 rounded-xl p-6">
                  <div className="text-sm text-blue-600 mb-2">Recommended Pricing</div>
                  <div className="text-2xl font-bold text-blue-900">{validationResult.businessModel.pricing}</div>
                </div>
                <div className="bg-green-50 rounded-xl p-6">
                  <div className="text-sm text-green-600 mb-2">Year 1 Revenue Estimate</div>
                  <div className="text-2xl font-bold text-green-900">${validationResult.businessModel.revenue.toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* Recommended Team */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">👥 Recommended Development Team</h3>
              <div className="grid gap-4">
                {validationResult.recommendedAgents.map(agent => (
                  <div key={agent.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border-2 border-slate-200">
                    <div>
                      <div className="font-bold text-slate-900">{agent.name}</div>
                      <div className="text-sm text-slate-600">{agent.role}</div>
                    </div>
                    <span className="text-sm text-purple-600">Agent #{agent.id}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Estimates */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border-2 border-purple-200 p-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">⏱️ Project Estimates</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="text-sm text-purple-600 mb-2">Estimated Cost</div>
                  <div className="text-4xl font-bold text-purple-900">${validationResult.estimates.cost.toLocaleString()}</div>
                  <div className="text-sm text-purple-700 mt-2">50,000 STOCKON tokens</div>
                </div>
                <div>
                  <div className="text-sm text-blue-600 mb-2">Estimated Timeline</div>
                  <div className="text-4xl font-bold text-blue-900">{validationResult.estimates.timeline} weeks</div>
                  <div className="text-sm text-blue-700 mt-2">From approval to launch</div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button className="flex-1 py-4 px-6 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors">
                ← Back to Edit
              </button>
              <button className="flex-1 py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-blue-700 transition-colors">
                Next: Approval & Payment →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FounderJourneyStep2;
