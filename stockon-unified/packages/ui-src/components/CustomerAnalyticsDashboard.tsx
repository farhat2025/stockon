import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface CustomerAnalytics {
  customer_id: string;
  clv_score: number;
  churn_probability: number;
  customer_segment: string;
  total_revenue: number;
  behavior_score: number;
  engagement_score: number;
  risk_level: string;
}

const CustomerAnalyticsDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<CustomerAnalytics | null>(null);
  const [segmentSummary, setSegmentSummary] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState('');

  const fetchCustomerAnalytics = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-analytics', {
        body: { 
          action: 'get_customer_analytics',
          customer_id: customerId 
        }
      });
      
      if (error) throw error;
      setAnalytics(data.analytics);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const fetchSegmentSummary = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('customer-analytics', {
        body: { action: 'get_segment_summary' }
      });
      
      if (error) throw error;
      setSegmentSummary(data.segments);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchSegmentSummary();
  }, []);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'High': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">👥 Customer Analytics Dashboard</h3>
      <p className="text-gray-600 mb-4">Track customer lifetime value, churn prediction, and retention</p>
      
      <div className="space-y-4">
        <div className="border rounded p-4">
          <h4 className="font-semibold mb-2">Customer Lookup</h4>
          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="Customer ID"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="flex-1 p-2 border rounded"
            />
            <button
              onClick={fetchCustomerAnalytics}
              disabled={loading || !customerId}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Analyze'}
            </button>
          </div>
        </div>

        {analytics && (
          <div className="border rounded p-4">
            <h4 className="font-semibold mb-3">Customer Analytics</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">CLV Score</p>
                <p className="text-2xl font-bold">{analytics.clv_score.toFixed(1)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Churn Probability</p>
                <p className="text-2xl font-bold">{analytics.churn_probability.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Customer Segment</p>
                <p className="text-lg font-semibold">{analytics.customer_segment}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Risk Level</p>
                <span className={`px-2 py-1 rounded text-sm ${getRiskColor(analytics.risk_level)}`}>
                  {analytics.risk_level}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-xl font-bold">${analytics.total_revenue.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Behavior Score</p>
                <p className="text-xl font-bold">{analytics.behavior_score.toFixed(1)}</p>
              </div>
            </div>
          </div>
        )}

        <div className="border rounded p-4">
          <h4 className="font-semibold mb-3">Segment Summary</h4>
          <div className="space-y-2">
            {segmentSummary.map((segment, index) => (
              <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <div>
                  <span className="font-semibold">{segment.segment}</span>
                  <span className="text-gray-600 ml-2">({segment.count} customers)</span>
                </div>
                <div className="text-right">
                  <div className="text-sm">Avg CLV: ${segment.avg_clv?.toLocaleString() || 0}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerAnalyticsDashboard;
