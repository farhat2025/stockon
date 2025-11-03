// @ts-nocheck
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ABTestResult {
  is_significant: boolean;
  winner: string;
  conversion_rate_a: number;
  conversion_rate_b: number;
  recommendation: string;
}

const ABTestingEngine: React.FC = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<ABTestResult | null>(null);
  
  // Form state
  const [testName, setTestName] = useState('Pricing Page Test');
  const [variantA, setVariantA] = useState({ price: 99, cta: 'Start Free Trial' });
  const [variantB, setVariantB] = useState({ price: 79, cta: 'Get Started Now' });
  const [testId, setTestId] = useState('');

  // Mock tests
  const [activeTests] = useState([
    { id: '1', name: 'Pricing Page Test', status: 'Running', visitors: 2345, conversions: 156, created: '2025-10-20' },
    { id: '2', name: 'CTA Button Color', status: 'Running', visitors: 1823, conversions: 98, created: '2025-10-22' },
    { id: '3', name: 'Landing Page Hero', status: 'Complete', visitors: 5234, conversions: 423, created: '2025-10-15' },
    { id: '4', name: 'Email Subject Lines', status: 'Running', visitors: 892, conversions: 45, created: '2025-10-25' }
  ]);

  const createTest = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ab-test-optimizer', {
        body: {
          action: 'create',
          test_name: testName,
          variant_a: variantA,
          variant_b: variantB
        }
      });

      if (error) throw error;
      setTestId(data.test_id);
      alert(`A/B test created successfully! Test ID: ${data.test_id}`);
    } catch (error) {
      console.error('Error creating test:', error);
      alert('Error creating test. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const analyzeTest = async (testIdToAnalyze: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ab-test-optimizer', {
        body: {
          action: 'analyze',
          test_id: testIdToAnalyze
        }
      });

      if (error) throw error;
      setTestResult(data);
    } catch (error) {
      console.error('Error analyzing test:', error);
      alert('Error analyzing test. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const chartData = testResult ? [
    { variant: 'Variant A', rate: testResult.conversion_rate_a * 100 },
    { variant: 'Variant B', rate: testResult.conversion_rate_b * 100 }
  ] : [];

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">A/B Testing Engine</h2>
        <p className="text-gray-600">Automated A/B testing with statistical significance analysis</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'create'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Create Test
        </button>
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'active'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Active Tests
        </button>
        <button
          onClick={() => setActiveTab('results')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'results'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Results
        </button>
      </div>

      {/* Create Test Tab */}
      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Test Name</label>
              <input
                type="text"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Pricing Page Test"
              />
            </div>

            <div className="border rounded-lg p-4 bg-blue-50">
              <h3 className="font-semibold text-gray-800 mb-3">Variant A (Control)</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input
                    type="number"
                    value={variantA.price}
                    onChange={(e) => setVariantA({ ...variantA, price: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Call to Action</label>
                  <input
                    type="text"
                    value={variantA.cta}
                    onChange={(e) => setVariantA({ ...variantA, cta: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-green-50">
              <h3 className="font-semibold text-gray-800 mb-3">Variant B (Test)</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input
                    type="number"
                    value={variantB.price}
                    onChange={(e) => setVariantB({ ...variantB, price: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Call to Action</label>
                  <input
                    type="text"
                    value={variantB.cta}
                    onChange={(e) => setVariantB({ ...variantB, cta: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={createTest}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition disabled:opacity-50"
            >
              {loading ? 'Creating Test...' : 'Create A/B Test'}
            </button>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Test Preview</h3>
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg border-2 border-blue-300">
                <div className="text-xs text-blue-600 font-medium mb-2">VARIANT A</div>
                <div className="text-3xl font-bold text-gray-800 mb-2">${variantA.price}/mo</div>
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded font-medium">
                  {variantA.cta}
                </button>
              </div>

              <div className="bg-white p-4 rounded-lg border-2 border-green-300">
                <div className="text-xs text-green-600 font-medium mb-2">VARIANT B</div>
                <div className="text-3xl font-bold text-gray-800 mb-2">${variantB.price}/mo</div>
                <button className="w-full bg-green-600 text-white py-2 px-4 rounded font-medium">
                  {variantB.cta}
                </button>
              </div>
            </div>

            {testId && (
              <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded">
                <p className="text-sm text-green-800">
                  <strong>Test Created!</strong> ID: {testId}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Tests Tab */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Active Tests</h3>
              <p className="text-3xl font-bold text-blue-700">
                {activeTests.filter(t => t.status === 'Running').length}
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Total Visitors</h3>
              <p className="text-3xl font-bold text-green-700">
                {activeTests.reduce((sum, t) => sum + t.visitors, 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Total Conversions</h3>
              <p className="text-3xl font-bold text-purple-700">
                {activeTests.reduce((sum, t) => sum + t.conversions, 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Avg Conv Rate</h3>
              <p className="text-3xl font-bold text-orange-700">
                {(activeTests.reduce((sum, t) => sum + (t.conversions / t.visitors), 0) / activeTests.length * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {activeTests.map(test => (
              <div key={test.id} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">{test.name}</h3>
                    <p className="text-sm text-gray-600">Created: {test.created}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    test.status === 'Running' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {test.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <div className="text-xs text-gray-600">Visitors</div>
                    <div className="text-lg font-bold text-gray-800">{test.visitors.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">Conversions</div>
                    <div className="text-lg font-bold text-gray-800">{test.conversions}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">Conv Rate</div>
                    <div className="text-lg font-bold text-gray-800">
                      {((test.conversions / test.visitors) * 100).toFixed(2)}%
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => analyzeTest(test.id)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-medium transition"
                >
                  Analyze Results
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results Tab */}
      {activeTab === 'results' && (
        <div className="space-y-6">
          {testResult ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Variant A Conversion</h3>
                  <p className="text-4xl font-bold text-blue-700">
                    {(testResult.conversion_rate_a * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Variant B Conversion</h3>
                  <p className="text-4xl font-bold text-green-700">
                    {(testResult.conversion_rate_b * 100).toFixed(2)}%
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Conversion Rate Comparison</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="variant" />
                    <YAxis label={{ value: 'Conversion Rate (%)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Bar dataKey="rate" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className={`p-6 rounded-lg border ${
                testResult.is_significant
                  ? 'bg-green-50 border-green-300'
                  : 'bg-yellow-50 border-yellow-300'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-800">Test Results</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    testResult.is_significant
                      ? 'bg-green-200 text-green-800'
                      : 'bg-yellow-200 text-yellow-800'
                  }`}>
                    {testResult.is_significant ? 'Statistically Significant' : 'Not Significant'}
                  </span>
                </div>
                
                {testResult.is_significant && (
                  <div className="mb-3 text-xl font-bold text-gray-800">
                    Winner: Variant {testResult.winner.toUpperCase()}
                  </div>
                )}
                
                <p className="text-gray-700">{testResult.recommendation}</p>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center">
                <p className="text-gray-600">Select a test from "Active Tests" to analyze results</p>
                <p className="text-sm text-gray-500 mt-1">Statistical significance testing with 95% confidence</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ABTestingEngine;
