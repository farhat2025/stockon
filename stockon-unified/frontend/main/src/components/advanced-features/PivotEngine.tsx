// @ts-nocheck
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

interface DiagnosisResult {
  agent_id: string;
  diagnosis: {
    current_metrics: {
      customers: number;
      revenue: number;
      conversion_rate: number;
    };
    health_score: number;
    recommended_pivots: string[];
  };
  summary: string;
}

const PivotEngine: React.FC = () => {
  const [activeTab, setActiveTab] = useState('diagnose');
  const [loading, setLoading] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState('agent-1');
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null);

  const agents = [
    { id: 'agent-1', name: 'Customer Support Bot', status: 'struggling', health: 42 },
    { id: 'agent-2', name: 'Data Analyzer', status: 'healthy', health: 78 },
    { id: 'agent-3', name: 'Content Generator', status: 'at-risk', health: 55 },
    { id: 'agent-4', name: 'Email Automation', status: 'thriving', health: 89 }
  ];

  const diagnoseAgent = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('pivot-engine', {
        body: {
          action: 'diagnose_agent',
          agent_id: selectedAgent
        }
      });

      if (error) throw error;
      setDiagnosisResult(data);
    } catch (error) {
      console.error('Error diagnosing agent:', error);
      alert('Error diagnosing agent. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const pivotStrategies = [
    {
      type: 'pricing',
      title: 'Pricing Pivot',
      description: 'Adjust pricing model or tier structure',
      impact: 'High',
      difficulty: 'Low',
      timeframe: '1-2 weeks',
      successRate: 65
    },
    {
      type: 'market',
      title: 'Market Pivot',
      description: 'Target a different customer segment',
      impact: 'Very High',
      difficulty: 'High',
      timeframe: '4-6 weeks',
      successRate: 55
    },
    {
      type: 'feature',
      title: 'Feature Pivot',
      description: 'Add or remove key features',
      impact: 'Medium',
      difficulty: 'Medium',
      timeframe: '2-4 weeks',
      successRate: 70
    },
    {
      type: 'positioning',
      title: 'Positioning Pivot',
      description: 'Change marketing message and positioning',
      impact: 'Medium',
      difficulty: 'Low',
      timeframe: '1 week',
      successRate: 60
    }
  ];

  const healthMetrics = diagnosisResult ? [
    { metric: 'Revenue', score: Math.min((diagnosisResult.diagnosis.current_metrics.revenue / 1000) * 100, 100) },
    { metric: 'Customers', score: Math.min((diagnosisResult.diagnosis.current_metrics.customers / 10) * 100, 100) },
    { metric: 'Conversion', score: diagnosisResult.diagnosis.current_metrics.conversion_rate * 1000 },
    { metric: 'Health', score: diagnosisResult.diagnosis.health_score },
    { metric: 'Growth', score: Math.random() * 100 }
  ] : [];

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Pivot Engine</h2>
        <p className="text-gray-600">AI-powered agent diagnosis and pivot recommendations</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('diagnose')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'diagnose'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Diagnose
        </button>
        <button
          onClick={() => setActiveTab('strategies')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'strategies'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Pivot Strategies
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'history'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Pivot History
        </button>
      </div>

      {/* Diagnose Tab */}
      {activeTab === 'diagnose' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {['struggling', 'at-risk', 'healthy', 'thriving'].map(status => {
              const count = agents.filter(a => a.status === status).length;
              const colors: Record<string, string> = {
                struggling: 'red',
                'at-risk': 'yellow',
                healthy: 'blue',
                thriving: 'green'
              };
              const color = colors[status];
              
              return (
                <div key={status} className={`bg-gradient-to-br from-${color}-50 to-${color}-100 p-4 rounded-lg border border-${color}-200`}>
                  <h3 className="text-sm font-medium text-gray-700 mb-1 capitalize">{status}</h3>
                  <p className={`text-3xl font-bold text-${color}-700`}>{count}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Agent to Diagnose</label>
                <div className="space-y-2">
                  {agents.map(agent => (
                    <div
                      key={agent.id}
                      className={`p-4 border rounded-lg cursor-pointer transition ${
                        selectedAgent === agent.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedAgent(agent.id)}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-800">{agent.name}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          agent.status === 'struggling' ? 'bg-red-100 text-red-800' :
                          agent.status === 'at-risk' ? 'bg-yellow-100 text-yellow-800' :
                          agent.status === 'healthy' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {agent.status}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <div className="flex-1">
                          <div className="text-xs text-gray-600 mb-1">Health Score</div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                agent.health >= 70 ? 'bg-green-600' :
                                agent.health >= 50 ? 'bg-yellow-600' :
                                'bg-red-600'
                              }`}
                              style={{ width: `${agent.health}%` }}
                            />
                          </div>
                        </div>
                        <div className="ml-3 font-bold text-gray-800">{agent.health}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={diagnoseAgent}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition disabled:opacity-50"
              >
                {loading ? 'Diagnosing...' : 'Run AI Diagnosis'}
              </button>
            </div>

            <div>
              {diagnosisResult ? (
                <div className="space-y-4">
                  <div className={`p-6 rounded-lg border ${
                    diagnosisResult.diagnosis.health_score >= 70 ? 'bg-green-50 border-green-300' :
                    diagnosisResult.diagnosis.health_score >= 50 ? 'bg-yellow-50 border-yellow-300' :
                    'bg-red-50 border-red-300'
                  }`}>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">Diagnosis Summary</h3>
                      <div className={`text-3xl font-bold ${
                        diagnosisResult.diagnosis.health_score >= 70 ? 'text-green-700' :
                        diagnosisResult.diagnosis.health_score >= 50 ? 'text-yellow-700' :
                        'text-red-700'
                      }`}>
                        {diagnosisResult.diagnosis.health_score.toFixed(0)}
                      </div>
                    </div>
                    <p className="text-gray-700">{diagnosisResult.summary}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 border rounded-lg">
                      <div className="text-xs text-gray-600">Customers</div>
                      <div className="text-xl font-bold text-gray-800">
                        {diagnosisResult.diagnosis.current_metrics.customers}
                      </div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-xs text-gray-600">Revenue</div>
                      <div className="text-xl font-bold text-gray-800">
                        ${diagnosisResult.diagnosis.current_metrics.revenue}
                      </div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-xs text-gray-600">Conv Rate</div>
                      <div className="text-xl font-bold text-gray-800">
                        {(diagnosisResult.diagnosis.current_metrics.conversion_rate * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {diagnosisResult.diagnosis.recommended_pivots.length > 0 && (
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold text-gray-800 mb-2">Recommended Pivots</h4>
                      <div className="space-y-2">
                        {diagnosisResult.diagnosis.recommended_pivots.map((pivot, idx) => (
                          <div key={idx} className="flex items-center p-2 bg-blue-50 rounded">
                            <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                            <span className="text-sm text-gray-800 capitalize">{pivot} Pivot</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {healthMetrics.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2">Health Metrics Radar</h4>
                      <ResponsiveContainer width="100%" height={250}>
                        <RadarChart data={healthMetrics}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="metric" />
                          <PolarRadiusAxis angle={90} domain={[0, 100]} />
                          <Radar name="Score" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-gray-600">Select an agent and run diagnosis</p>
                    <p className="text-sm text-gray-500 mt-1">Get AI-powered health analysis</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pivot Strategies Tab */}
      {activeTab === 'strategies' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pivotStrategies.map(strategy => (
              <div key={strategy.type} className="border-2 rounded-lg p-6 hover:shadow-lg transition">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-bold text-gray-800">{strategy.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    strategy.impact === 'Very High' ? 'bg-red-100 text-red-800' :
                    strategy.impact === 'High' ? 'bg-orange-100 text-orange-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {strategy.impact} Impact
                  </span>
                </div>

                <p className="text-gray-600 mb-4">{strategy.description}</p>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="p-3 bg-gray-50 rounded">
                    <div className="text-xs text-gray-600">Difficulty</div>
                    <div className="font-medium text-gray-800">{strategy.difficulty}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <div className="text-xs text-gray-600">Timeframe</div>
                    <div className="font-medium text-gray-800">{strategy.timeframe}</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Success Rate</span>
                    <span className="font-medium">{strategy.successRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${strategy.successRate}%` }}
                    />
                  </div>
                </div>

                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-medium transition">
                  Apply This Pivot
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pivot History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Total Pivots</h3>
              <p className="text-3xl font-bold text-blue-700">23</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Successful</h3>
              <p className="text-3xl font-bold text-green-700">16</p>
              <p className="text-sm text-gray-600 mt-1">70% success rate</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Avg Recovery Time</h3>
              <p className="text-3xl font-bold text-purple-700">3.2</p>
              <p className="text-sm text-gray-600 mt-1">weeks</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { agent: 'Customer Support Bot', type: 'pricing', date: '2025-10-25', status: 'successful', improvement: '+45%' },
              { agent: 'Content Generator', type: 'market', date: '2025-10-20', status: 'in-progress', improvement: 'TBD' },
              { agent: 'Data Analyzer', type: 'feature', date: '2025-10-15', status: 'successful', improvement: '+32%' },
              { agent: 'Email Automation', type: 'positioning', date: '2025-10-10', status: 'successful', improvement: '+28%' }
            ].map((pivot, idx) => (
              <div key={idx} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-800">{pivot.agent}</h4>
                    <p className="text-sm text-gray-600">
                      {pivot.type.charAt(0).toUpperCase() + pivot.type.slice(1)} Pivot • {pivot.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      pivot.status === 'successful' ? 'bg-green-100 text-green-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {pivot.status}
                    </span>
                    {pivot.status === 'successful' && (
                      <div className="text-sm font-bold text-green-600 mt-1">{pivot.improvement}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PivotEngine;
