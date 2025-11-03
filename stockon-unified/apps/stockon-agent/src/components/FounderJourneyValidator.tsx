// @ts-nocheck
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface ValidationResult {
  validation_score: number;
  risk_score: number;
  risk_level: string;
  strengths: string[];
  weaknesses: string[];
  recommended_agents: number[];
  market_data: {
    size_billions: number;
    competition_level: string;
    growth_rate: number;
    avg_profit_margin: number;
  } | null;
  risk_factors: string[];
  analysis_method: string;
  overall_assessment: string;
}

const AGENT_NAMES: { [key: number]: string } = {
  1: 'AI Project Validator',
  3: 'Growth Strategist',
  5: 'Risk Analyst',
  7: 'Business Designer',
  13: 'Risk Score Agent',
  14: 'Marketplace Manager',
  15: 'Financial Planner',
  17: 'Problem Refinement Specialist'
};

const FounderJourneyValidator: React.FC = () => {
  const [formData, setFormData] = useState({
    project_name: '',
    problem_statement: '',
    solution_description: '',
    target_industry: 'SAAS'
  });

  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'form' | 'results'>('form');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateProject = async () => {
    if (!formData.project_name || !formData.problem_statement || !formData.target_industry) {
      setError('Please fill in all required fields');
      return;
    }

    setIsValidating(true);
    setError(null);

    try {
      const { data, error: functionError } = await supabase.functions.invoke('agent-1-project-validator', {
        body: formData
      });

      if (functionError) {
        throw new Error(functionError.message || 'Validation failed');
      }

      if (data?.error) {
        throw new Error(data.error.message || 'Validation failed');
      }

      // Save validation result to projects table
      const { error: dbError } = await supabase
        .from('projects')
        .insert({
          project_name: formData.project_name,
          problem_statement: formData.problem_statement,
          solution_description: formData.solution_description,
          target_industry: formData.target_industry,
          ai_validator_score: data.data.validation_score,
          initial_risk_level: data.data.risk_level,
          validation_report_json: data.data,
          recommended_agents: data.data.recommended_agents,
          validation_date: new Date().toISOString()
        });

      if (dbError) {
        console.error('Failed to save to database:', dbError);
      }

      setValidationResult(data.data);
      setActiveTab('results');
    } catch (err: any) {
      console.error('Validation error:', err);
      setError(err.message || 'An error occurred during validation');
    } finally {
      setIsValidating(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 border-green-300';
    if (score >= 60) return 'bg-blue-100 border-blue-300';
    if (score >= 40) return 'bg-yellow-100 border-yellow-300';
    return 'bg-red-100 border-red-300';
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const resetForm = () => {
    setFormData({
      project_name: '',
      problem_statement: '',
      solution_description: '',
      target_industry: 'SAAS'
    });
    setValidationResult(null);
    setActiveTab('form');
    setError(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 rounded-xl shadow-lg text-white">
        <h1 className="text-3xl font-bold mb-2">STOCKON Founder Journey</h1>
        <p className="text-lg text-indigo-100">
          Validate your startup idea with AI-powered analysis using Agent #13 and Agent #1
        </p>
        <p className="text-sm text-indigo-200 mt-2">
          Get risk assessment, market analysis, and personalized agent recommendations
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('form')}
            className={`flex-1 px-6 py-4 font-medium transition-colors ${
              activeTab === 'form'
                ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Project Details
          </button>
          <button
            onClick={() => setActiveTab('results')}
            disabled={!validationResult}
            className={`flex-1 px-6 py-4 font-medium transition-colors ${
              activeTab === 'results' && validationResult
                ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50'
                : 'text-gray-400 cursor-not-allowed'
            }`}
          >
            Validation Results
          </button>
        </div>
      </div>

      {/* Form Tab */}
      {activeTab === 'form' && (
        <div className="bg-white p-8 rounded-lg shadow-sm border">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Tell Us About Your Project</h2>
          
          <div className="space-y-6">
            {/* Project Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Project Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="project_name"
                value={formData.project_name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="e.g., FitTrack Pro, EasyInvoice, etc."
              />
            </div>

            {/* Target Industry */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Target Industry <span className="text-red-500">*</span>
              </label>
              <select
                name="target_industry"
                value={formData.target_industry}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              >
                <option value="SAAS">SaaS / Software</option>
                <option value="ECOMMERCE">E-commerce</option>
                <option value="FINTECH">FinTech / Finance</option>
                <option value="HEALTHTECH">HealthTech / Healthcare</option>
                <option value="EDTECH">EdTech / Education</option>
                <option value="MARKETING">Marketing Technology</option>
                <option value="ANALYTICS">Data Analytics</option>
                <option value="DEEPTECH">Deep Tech / AI</option>
              </select>
            </div>

            {/* Problem Statement */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Problem Statement <span className="text-red-500">*</span>
              </label>
              <textarea
                name="problem_statement"
                value={formData.problem_statement}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="Describe the problem your startup solves. Be specific about who has this problem and why it matters."
              />
              <p className="mt-2 text-sm text-gray-500">
                Tip: Include specific details, data, or examples to get better validation results
              </p>
            </div>

            {/* Solution Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Solution Description (Optional)
              </label>
              <textarea
                name="solution_description"
                value={formData.solution_description}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="How does your product/service solve the problem? What makes it unique?"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={validateProject}
              disabled={isValidating}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isValidating ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Validating with AI Agents...
                </span>
              ) : (
                'Validate My Project'
              )}
            </button>
          </div>
        </div>
      )}

      {/* Results Tab */}
      {activeTab === 'results' && validationResult && (
        <div className="space-y-6">
          {/* Score Overview */}
          <div className="bg-white p-8 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Validation Results</h2>
              <button
                onClick={resetForm}
                className="px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
              >
                Validate Another Project
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Validation Score */}
              <div className={`p-6 rounded-xl border-2 ${getScoreBgColor(validationResult.validation_score)}`}>
                <p className="text-sm font-semibold text-gray-700 mb-2">VALIDATION SCORE</p>
                <p className={`text-5xl font-bold ${getScoreColor(validationResult.validation_score)}`}>
                  {validationResult.validation_score}
                </p>
                <p className="text-sm text-gray-600 mt-2">out of 100</p>
                <div className="mt-4 w-full bg-white rounded-full h-3 border">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      validationResult.validation_score >= 80 ? 'bg-green-500' :
                      validationResult.validation_score >= 60 ? 'bg-blue-500' :
                      validationResult.validation_score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${validationResult.validation_score}%` }}
                  />
                </div>
              </div>

              {/* Risk Level */}
              <div className="p-6 rounded-xl border-2 bg-white">
                <p className="text-sm font-semibold text-gray-700 mb-2">RISK LEVEL</p>
                <div className="flex items-center space-x-3 mb-3">
                  <span className={`px-4 py-2 rounded-lg text-lg font-bold border-2 ${getRiskBadgeColor(validationResult.risk_level)}`}>
                    {validationResult.risk_level}
                  </span>
                  <span className="text-3xl font-bold text-gray-400">
                    {validationResult.risk_score}/100
                  </span>
                </div>
                <p className="text-sm text-gray-600">Agent #13 Risk Assessment</p>
              </div>

              {/* Market Data */}
              <div className="p-6 rounded-xl border-2 bg-gradient-to-br from-blue-50 to-indigo-50">
                <p className="text-sm font-semibold text-gray-700 mb-2">MARKET SIZE</p>
                {validationResult.market_data ? (
                  <>
                    <p className="text-4xl font-bold text-indigo-600">
                      ${validationResult.market_data.size_billions}B
                    </p>
                    <div className="mt-3 space-y-1 text-sm">
                      <p className="text-gray-700">
                        <span className="font-medium">Competition:</span> {validationResult.market_data.competition_level}
                      </p>
                      <p className="text-gray-700">
                        <span className="font-medium">Growth:</span> {validationResult.market_data.growth_rate}%
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="text-gray-500">No market data available</p>
                )}
              </div>
            </div>

            {/* Overall Assessment */}
            <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
                Overall Assessment
              </h3>
              <p className="text-gray-700 leading-relaxed">{validationResult.overall_assessment}</p>
              <p className="text-sm text-purple-600 mt-2 font-medium">
                Analysis Method: {validationResult.analysis_method}
              </p>
            </div>
          </div>

          {/* Strengths and Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Strengths
              </h3>
              <ul className="space-y-3">
                {validationResult.strengths.map((strength, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-sm font-bold mr-3">
                      {idx + 1}
                    </span>
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                Areas to Improve
              </h3>
              {validationResult.weaknesses.length > 0 ? (
                <ul className="space-y-3">
                  {validationResult.weaknesses.map((weakness, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-sm font-bold mr-3">
                        {idx + 1}
                      </span>
                      <span className="text-gray-700">{weakness}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">No significant weaknesses identified</p>
              )}
            </div>
          </div>

          {/* Risk Factors */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <svg className="w-6 h-6 mr-2 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Risk Factors (Agent #13 Analysis)
            </h3>
            <ul className="space-y-2">
              {validationResult.risk_factors.map((factor, idx) => (
                <li key={idx} className="flex items-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <span className="text-yellow-600 mr-3">▸</span>
                  <span className="text-gray-700">{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recommended Agents */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-xl shadow-lg text-white">
            <h3 className="text-2xl font-bold mb-4">Recommended Next Steps</h3>
            <p className="text-indigo-100 mb-6">
              Based on your validation score, we recommend connecting with these STOCKON AI agents:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {validationResult.recommended_agents.map((agentId) => (
                <div key={agentId} className="bg-white bg-opacity-20 backdrop-blur-sm p-5 rounded-lg border border-white border-opacity-30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-indigo-200">Agent #{agentId}</p>
                      <p className="text-lg font-bold">{AGENT_NAMES[agentId] || `Agent ${agentId}`}</p>
                    </div>
                    <button className="px-4 py-2 bg-white text-indigo-600 rounded-lg font-medium hover:bg-indigo-50 transition">
                      Connect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FounderJourneyValidator;
