import React, { useState } from 'react';

interface IdeaForm {
  problemStatement: string;
  agentDescription: string;
  industry: string;
  targetUsers: string;
  hasTeam: string;
}

const FounderJourneyStep1: React.FC = () => {
  const [form, setForm] = useState<IdeaForm>({
    problemStatement: '',
    agentDescription: '',
    industry: '',
    targetUsers: '',
    hasTeam: ''
  });

  const industries = [
    'E-commerce & Retail',
    'Healthcare & Medical',
    'Finance & Banking',
    'Education & Learning',
    'Marketing & Advertising',
    'Real Estate',
    'Transportation & Logistics',
    'Human Resources',
    'Customer Service',
    'Other'
  ];

  const isFormValid = () => {
    return form.problemStatement.length >= 50 &&
           form.agentDescription.length >= 100 &&
           form.industry &&
           form.targetUsers &&
           form.hasTeam;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      
      {/* Progress Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-600">Step 1 of 5</span>
            <span className="text-sm text-slate-600">Idea & Setup</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: '20%' }}></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">🚀</div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            What AI Agent do you want to build?
          </h1>
          <p className="text-xl text-slate-600">
            Describe your idea and we'll help you validate and build it
          </p>
        </div>

        {/* AI Helper Box */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-2xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-4xl">🤖</div>
            <div>
              <h3 className="font-bold text-purple-900 mb-2">
                Agent #29 (Onboarding Assistant) is here to help!
              </h3>
              <p className="text-purple-700">
                Answer these 5 questions and I'll guide you through creating your AI agent from idea to launch.
              </p>
            </div>
          </div>
        </div>

        {/* Question Form */}
        <div className="space-y-8">
          
          {/* Question 1 */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
            <label className="block mb-4">
              <div className="flex items-center gap-3 mb-3">
                <span className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold">1</span>
                <span className="text-xl font-bold text-slate-900">
                  What problem does your agent solve? *
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Describe the pain point or challenge that your AI agent will address (minimum 50 characters)
              </p>
              <textarea
                rows={4}
                value={form.problemStatement}
                onChange={(e) => setForm({ ...form, problemStatement: e.target.value })}
                placeholder="Example: E-commerce businesses lose 30% of customers due to slow customer service responses..."
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
              />
              <div className="flex items-center justify-between mt-2">
                <span className={`text-sm ${form.problemStatement.length >= 50 ? 'text-green-600' : 'text-slate-400'}`}>
                  {form.problemStatement.length >= 50 ? '✓' : ''} {form.problemStatement.length}/50 characters
                </span>
              </div>
            </label>
          </div>

          {/* Question 2 */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
            <label className="block mb-4">
              <div className="flex items-center gap-3 mb-3">
                <span className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold">2</span>
                <span className="text-xl font-bold text-slate-900">
                  Describe your AI agent in detail *
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                What will your agent do? What features will it have? (minimum 100 characters)
              </p>
              <textarea
                rows={6}
                value={form.agentDescription}
                onChange={(e) => setForm({ ...form, agentDescription: e.target.value })}
                placeholder="Example: An AI-powered customer service agent that provides instant, accurate responses 24/7. Features include: natural language understanding, integration with knowledge bases, multi-language support..."
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
              />
              <div className="flex items-center justify-between mt-2">
                <span className={`text-sm ${form.agentDescription.length >= 100 ? 'text-green-600' : 'text-slate-400'}`}>
                  {form.agentDescription.length >= 100 ? '✓' : ''} {form.agentDescription.length}/100 characters
                </span>
              </div>
            </label>
          </div>

          {/* Question 3 */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
            <label className="block">
              <div className="flex items-center gap-3 mb-3">
                <span className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold">3</span>
                <span className="text-xl font-bold text-slate-900">
                  Which industry is this for? *
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Select the primary industry or vertical
              </p>
              <select
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
              >
                <option value="">Select an industry...</option>
                {industries.map(industry => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Question 4 */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
            <label className="block">
              <div className="flex items-center gap-3 mb-3">
                <span className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold">4</span>
                <span className="text-xl font-bold text-slate-900">
                  Who are your target users? *
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Who will use this agent? (e.g., small businesses, developers, marketers)
              </p>
              <input
                type="text"
                value={form.targetUsers}
                onChange={(e) => setForm({ ...form, targetUsers: e.target.value })}
                placeholder="Example: E-commerce store owners with 10-500 employees"
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>

          {/* Question 5 */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold">5</span>
              <span className="text-xl font-bold text-slate-900">
                Do you have a team? *
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Select your current team status
            </p>
            <div className="space-y-3">
              {[
                { value: 'solo', label: 'Solo founder - I will build this myself', icon: '👤' },
                { value: 'small', label: 'Small team (2-5 people)', icon: '👥' },
                { value: 'need-developers', label: 'I need to hire developers from STOCKON marketplace', icon: '🔍' }
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setForm({ ...form, hasTeam: option.value })}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-3 ${
                    form.hasTeam === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-2xl">{option.icon}</span>
                  <span className="font-medium text-slate-900">{option.label}</span>
                  {form.hasTeam === option.value && (
                    <svg className="w-6 h-6 text-blue-600 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4">
          <button className="flex-1 py-4 px-6 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors">
            Save as Draft
          </button>
          <button 
            disabled={!isFormValid()}
            className="flex-1 py-4 px-6 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next: AI Validation →
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="text-3xl">💡</div>
            <div>
              <h3 className="font-bold text-blue-900 mb-2">What happens next?</h3>
              <ul className="space-y-2 text-blue-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Step 2:</strong> AI agents will validate your idea and provide market analysis</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Step 3:</strong> Get approval and secure funding with token distribution</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Step 4:</strong> Build your agent with developers or AI assistance</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span><strong>Step 5:</strong> Launch and earn revenue!</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FounderJourneyStep1;
