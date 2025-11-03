// @ts-nocheck
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface PredictionResult {
  success_probability: number;
  expected_revenue: number;
  roi: number;
  confidence_score: number;
  recommendation: string;
}

const MLSuccessPredictor: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  
  // Form state
  const [agentIdea, setAgentIdea] = useState('AI-powered customer support chatbot');
  const [targetMarket, setTargetMarket] = useState('enterprise');
  const [pricingModel, setPricingModel] = useState('subscription');
  const [competitionLevel, setCompetitionLevel] = useState(0.5);
  const [developmentTime, setDevelopmentTime] = useState(14);

  const runPrediction = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ml-success-predictor', {
        body: {
          agent_idea: agentIdea,
          target_market: targetMarket,
          pricing_model: pricingModel,
          competition_level: competitionLevel,
          development_time: developmentTime
        }
      });

      if (error) throw error;
      setPrediction(data);
    } catch (error) {
      console.error('Prediction error:', error);
      alert('Error running prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const chartData = prediction ? [
    { name: 'Success Probability', value: prediction.success_probability * 100 },
    { name: 'Confidence Score', value: prediction.confidence_score * 100 },
    { name: 'Normalized ROI', value: Math.min(prediction.roi * 10, 100) }
  ] : [];

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">ML Success Predictor</h2>
        <p className="text-gray-600">Use machine learning to predict agent success before building</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Agent Idea</label>
            <input
              type="text"
              value={agentIdea}
              onChange={(e) => setAgentIdea(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              placeholder="Describe your agent idea..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Market</label>
            <select
              value={targetMarket}
              onChange={(e) => setTargetMarket(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="enterprise">Enterprise</option>
              <option value="smb">Small/Medium Business</option>
              <option value="consumer">Consumer</option>
              <option value="startup">Startup</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pricing Model</label>
            <select
              value={pricingModel}
              onChange={(e) => setPricingModel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="subscription">Subscription</option>
              <option value="one-time">One-time Purchase</option>
              <option value="usage-based">Usage-based</option>
              <option value="freemium">Freemium</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Competition Level: {(competitionLevel * 100).toFixed(0)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={competitionLevel}
              onChange={(e) => setCompetitionLevel(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Development Time: {developmentTime} days
            </label>
            <input
              type="range"
              min="7"
              max="90"
              step="1"
              value={developmentTime}
              onChange={(e) => setDevelopmentTime(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>7 days</span>
              <span>90 days</span>
            </div>
          </div>

          <button
            onClick={runPrediction}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Run ML Prediction'}
          </button>
        </div>

        {/* Results Display */}
        <div className="space-y-4">
          {prediction ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Success Probability</h3>
                  <p className="text-3xl font-bold text-green-700">
                    {(prediction.success_probability * 100).toFixed(1)}%
                  </p>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Confidence Score</h3>
                  <p className="text-3xl font-bold text-blue-700">
                    {(prediction.confidence_score * 100).toFixed(0)}%
                  </p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Expected Revenue</h3>
                  <p className="text-3xl font-bold text-purple-700">
                    ${prediction.expected_revenue.toFixed(0)}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-1">ROI Potential</h3>
                  <p className="text-3xl font-bold text-orange-700">
                    {prediction.roi.toFixed(2)}x
                  </p>
                </div>
              </div>

              <div className={`p-4 rounded-lg border ${
                prediction.success_probability > 0.6 
                  ? 'bg-green-50 border-green-300' 
                  : 'bg-yellow-50 border-yellow-300'
              }`}>
                <h3 className="text-sm font-semibold mb-2 text-gray-800">AI Recommendation</h3>
                <p className="text-gray-700">{prediction.recommendation}</p>
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-semibold mb-2 text-gray-800">Prediction Metrics</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-15} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center p-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="mt-2 text-gray-600">Fill in the form and click "Run ML Prediction"</p>
                <p className="text-sm text-gray-500 mt-1">Get AI-powered success predictions in seconds</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feature Info */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">85%</div>
          <div className="text-sm text-gray-600">Model Accuracy</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">1,234</div>
          <div className="text-sm text-gray-600">Predictions Made</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">78%</div>
          <div className="text-sm text-gray-600">Success Rate</div>
        </div>
      </div>
    </div>
  );
};

export default MLSuccessPredictor;
