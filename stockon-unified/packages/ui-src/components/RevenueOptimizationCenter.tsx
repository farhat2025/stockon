import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Optimization {
  optimization_id: string;
  strategy_type: string;
  current_price: number;
  optimized_price: number;
  revenue_impact: number;
  success_probability: number;
  created_at: string;
}

const RevenueOptimizationCenter: React.FC = () => {
  const [optimizations, setOptimizations] = useState<Optimization[]>([]);
  const [currentPrice, setCurrentPrice] = useState(99);
  const [upsellOpportunities, setUpsellOpportunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pricing');

  const fetchOptimizations = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('revenue-optimization', {
        body: { action: 'get_optimizations' }
      });
      
      if (error) throw error;
      setOptimizations(data.optimizations || []);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const optimizePricing = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('revenue-optimization', {
        body: { 
          action: 'optimize_pricing',
          current_price: currentPrice,
          market_data: {}
        }
      });
      
      if (error) throw error;
      alert(`Optimal price: $${data.recommendation.optimized_price} (Impact: $${data.recommendation.revenue_impact})`);
      fetchOptimizations();
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const fetchUpsellOpportunities = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('revenue-optimization', {
        body: { action: 'identify_upsells' }
      });
      
      if (error) throw error;
      setUpsellOpportunities(data.upsell_opportunities || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchABTestRecommendations = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('revenue-optimization', {
        body: { action: 'get_ab_test_recommendations' }
      });
      
      if (error) throw error;
      console.log('A/B Test Recommendations:', data.test_recommendations);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchOptimizations();
    fetchUpsellOpportunities();
  }, []);

  const getStrategyColor = (strategy: string) => {
    switch (strategy) {
      case 'dynamic_pricing': return 'bg-blue-100 text-blue-800';
      case 'upselling': return 'bg-green-100 text-green-800';
      case 'cross_selling': return 'bg-purple-100 text-purple-800';
      case 'revenue_diversification': return 'bg-orange-100 text-orange-800';
      case 'ab_testing': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStrategyName = (strategy: string) => {
    return strategy.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">💰 Revenue Optimization Center</h3>
      <p className="text-gray-600 mb-4">Optimize pricing, identify upsells, and maximize revenue</p>
      
      <div className="space-y-4">
        {/* Tab Navigation */}
        <div className="flex space-x-2 border-b">
          {[
            { id: 'pricing', name: 'Dynamic Pricing', icon: '💲' },
            { id: 'upsells', name: 'Upsells', icon: '📈' },
            { id: 'optimizations', name: 'History', icon: '📊' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 border-b-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Pricing Tab */}
        {activeTab === 'pricing' && (
          <div className="space-y-4">
            <div className="border rounded p-4">
              <h4 className="font-semibold mb-3">Price Optimization</h4>
              <div className="flex space-x-2 mb-4">
                <input
                  type="number"
                  placeholder="Current Price"
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(Number(e.target.value))}
                  className="flex-1 p-2 border rounded"
                />
                <button
                  onClick={optimizePricing}
                  disabled={loading}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? 'Optimizing...' : 'Optimize Price'}
                </button>
              </div>
              <p className="text-sm text-gray-600">
                Our AI analyzes market data, competitor pricing, and elasticity to suggest optimal pricing.
              </p>
            </div>
          </div>
        )}

        {/* Upsells Tab */}
        {activeTab === 'upsells' && (
          <div className="space-y-4">
            <div className="border rounded p-4">
              <h4 className="font-semibold mb-3">Upsell Opportunities</h4>
              <div className="space-y-3">
                {upsellOpportunities.map((opportunity, index) => (
                  <div key={index} className="p-3 bg-green-50 border border-green-200 rounded">
                    <div className="flex justify-between items-start">
                      <div>
                        <h5 className="font-semibold text-green-800">{opportunity.product}</h5>
                        <p className="text-sm text-gray-600">
                          Conversion Probability: {(opportunity.conversion_probability * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-gray-600">
                          Time to Trigger: {opportunity.time_to_trigger}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          +${opportunity.estimated_ltv_increase?.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">LTV Increase</p>
                      </div>
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Trigger Score</span>
                        <span>{(opportunity.trigger_score * 100).toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${opportunity.trigger_score * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-sm text-blue-800">
                  <strong>Total Potential Increase:</strong> $
                  {upsellOpportunities.reduce((sum, opp) => sum + (opp.estimated_ltv_increase || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Optimizations History Tab */}
        {activeTab === 'optimizations' && (
          <div className="space-y-4">
            <div className="border rounded p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold">Optimization History</h4>
                <button
                  onClick={fetchOptimizations}
                  disabled={loading}
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
              
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {optimizations.map((opt) => (
                  <div key={opt.optimization_id} className="p-3 bg-gray-50 rounded">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`px-2 py-1 rounded text-xs ${getStrategyColor(opt.strategy_type)}`}>
                          {formatStrategyName(opt.strategy_type)}
                        </span>
                        <p className="text-sm text-gray-600 mt-1">
                          {new Date(opt.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">
                          {opt.current_price ? `$${opt.current_price}` : 'N/A'} → 
                          {opt.optimized_price ? `$${opt.optimized_price}` : 'N/A'}
                        </p>
                        <p className={`text-sm font-semibold ${
                          opt.revenue_impact > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {opt.revenue_impact > 0 ? '+' : ''}${opt.revenue_impact?.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(opt.success_probability * 100).toFixed(0)}% confidence
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RevenueOptimizationCenter;
