// @ts-nocheck
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Campaign {
  date: string;
  platform: string;
  content_type: string;
  estimated_reach: number;
}

interface CACResult {
  estimated_customers: number;
  cac: number;
  roi_projection: number;
  recommendation: string;
}

const AutoMarketing: React.FC = () => {
  const [activeTab, setActiveTab] = useState('campaigns');
  const [loading, setLoading] = useState(false);
  const [contentCalendar, setContentCalendar] = useState<Campaign[]>([]);
  const [cacResult, setCACResult] = useState<CACResult | null>(null);
  const [budget, setBudget] = useState(5000);
  const [campaignType, setCampaignType] = useState('content_marketing');

  const generateContentCalendar = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('auto-marketing', {
        body: {
          action: 'create_content_calendar',
          campaign_type: campaignType,
          budget: budget
        }
      });

      if (error) throw error;
      setContentCalendar(data.content_calendar || []);
    } catch (error) {
      console.error('Error generating calendar:', error);
      alert('Error generating content calendar. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateCAC = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('auto-marketing', {
        body: {
          action: 'calculate_cac',
          campaign_type: campaignType,
          budget: budget
        }
      });

      if (error) throw error;
      setCACResult(data);
    } catch (error) {
      console.error('Error calculating CAC:', error);
      alert('Error calculating CAC. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const platformData = contentCalendar.reduce((acc: any[], item) => {
    const existing = acc.find(x => x.platform === item.platform);
    if (existing) {
      existing.posts += 1;
      existing.reach += item.estimated_reach;
    } else {
      acc.push({
        platform: item.platform,
        posts: 1,
        reach: item.estimated_reach
      });
    }
    return acc;
  }, []);

  const timelineData = contentCalendar.slice(0, 10).map(item => ({
    date: item.date,
    reach: item.estimated_reach
  }));

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Auto Marketing Engine</h2>
        <p className="text-gray-600">Automated marketing campaigns and lead generation</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('campaigns')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'campaigns'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Active Campaigns
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'calendar'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Content Calendar
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'analytics'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Analytics
        </button>
        <button
          onClick={() => setActiveTab('cac')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'cac'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          CAC Calculator
        </button>
      </div>

      {/* Active Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Active Campaigns</h3>
              <p className="text-3xl font-bold text-blue-700">12</p>
              <p className="text-sm text-gray-600 mt-1">3 new this week</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Conversion Rate</h3>
              <p className="text-3xl font-bold text-green-700">4.7%</p>
              <p className="text-sm text-gray-600 mt-1">↑ 0.3% from last month</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Leads Generated</h3>
              <p className="text-3xl font-bold text-purple-700">2,845</p>
              <p className="text-sm text-gray-600 mt-1">This quarter</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Cost per Lead</h3>
              <p className="text-3xl font-bold text-orange-700">$23.50</p>
              <p className="text-sm text-gray-600 mt-1">↓ $2.10 improvement</p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Recent Campaigns</h3>
            <div className="space-y-3">
              {[
                { name: 'LinkedIn B2B Campaign', status: 'Active', leads: 156, budget: 2500, platform: 'LinkedIn' },
                { name: 'Content Marketing - Blog Series', status: 'Active', leads: 423, budget: 1800, platform: 'Medium' },
                { name: 'Twitter Engagement Push', status: 'Active', leads: 89, budget: 800, platform: 'Twitter' },
                { name: 'Email Nurture Sequence', status: 'Active', leads: 234, budget: 1200, platform: 'Email' }
              ].map((campaign, idx) => (
                <div key={idx} className="p-4 border rounded-lg hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-gray-800">{campaign.name}</h4>
                      <p className="text-sm text-gray-600">{campaign.platform}</p>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full font-medium">
                      {campaign.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Leads:</span>
                      <span className="font-medium ml-2">{campaign.leads}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Budget:</span>
                      <span className="font-medium ml-2">${campaign.budget}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">CPL:</span>
                      <span className="font-medium ml-2">${(campaign.budget / campaign.leads).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Content Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Type</label>
              <select
                value={campaignType}
                onChange={(e) => setCampaignType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              >
                <option value="content_marketing">Content Marketing</option>
                <option value="social_media">Social Media</option>
                <option value="email">Email Campaign</option>
                <option value="ppc">PPC Advertising</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Budget: ${budget}</label>
              <input
                type="range"
                min="1000"
                max="20000"
                step="500"
                value={budget}
                onChange={(e) => setBudget(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={generateContentCalendar}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-md transition disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate Calendar'}
              </button>
            </div>
          </div>

          {contentCalendar.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Platform Distribution</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={platformData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="platform" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="posts" fill="#3B82F6" name="Posts" />
                      <Bar dataKey="reach" fill="#10B981" name="Est. Reach" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Estimated Reach Timeline</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={timelineData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="reach" stroke="#8B5CF6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">30-Day Content Schedule</h3>
                <div className="max-h-96 overflow-y-auto border rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Platform</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Content Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Est. Reach</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {contentCalendar.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">{item.date}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{item.platform}</td>
                          <td className="px-4 py-3 text-sm text-gray-700 capitalize">{item.content_type.replace('_', ' ')}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 font-medium">{item.estimated_reach.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center">
                <p className="text-gray-600">Configure your campaign and click "Generate Calendar"</p>
                <p className="text-sm text-gray-500 mt-1">Get AI-generated 30-day content schedule</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 border rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Channel Performance</h3>
              <div className="space-y-3">
                {[
                  { channel: 'Email', roi: 4.2, color: 'blue' },
                  { channel: 'Content', roi: 3.8, color: 'green' },
                  { channel: 'Social', roi: 2.5, color: 'purple' },
                  { channel: 'PPC', roi: 1.9, color: 'orange' }
                ].map(item => (
                  <div key={item.channel}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{item.channel}</span>
                      <span className="font-medium">{item.roi}x ROI</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`bg-${item.color}-600 h-2 rounded-full`}
                        style={{ width: `${(item.roi / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Funnel Conversion</h3>
              <div className="space-y-4">
                {[
                  { stage: 'Visitors', count: 10000, pct: 100 },
                  { stage: 'Leads', count: 4700, pct: 47 },
                  { stage: 'MQLs', count: 1880, pct: 18.8 },
                  { stage: 'Customers', count: 470, pct: 4.7 }
                ].map(stage => (
                  <div key={stage.stage}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{stage.stage}</span>
                      <span className="font-medium">{stage.count.toLocaleString()} ({stage.pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded h-3">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded"
                        style={{ width: `${stage.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Top Performers</h3>
              <div className="space-y-3">
                {[
                  { name: 'AI Guide eBook', leads: 423, cpl: 4.25 },
                  { name: 'Product Demo Video', leads: 387, cpl: 5.50 },
                  { name: 'Case Study Series', leads: 312, cpl: 5.77 },
                  { name: 'Webinar Series', leads: 289, cpl: 7.23 }
                ].map((content, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                    <div>
                      <div className="text-sm font-medium text-gray-800">{content.name}</div>
                      <div className="text-xs text-gray-600">{content.leads} leads</div>
                    </div>
                    <div className="text-sm font-bold text-blue-600">${content.cpl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CAC Calculator Tab */}
      {activeTab === 'cac' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Budget</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter budget..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Type</label>
                <select
                  value={campaignType}
                  onChange={(e) => setCampaignType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="content_marketing">Content Marketing</option>
                  <option value="social_media">Social Media</option>
                  <option value="email">Email Campaign</option>
                  <option value="ppc">PPC Advertising</option>
                </select>
              </div>

              <button
                onClick={calculateCAC}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition disabled:opacity-50"
              >
                {loading ? 'Calculating...' : 'Calculate CAC & ROI'}
              </button>
            </div>

            <div>
              {cacResult ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                      <h3 className="text-sm font-medium text-gray-700 mb-1">Est. Customers</h3>
                      <p className="text-3xl font-bold text-green-700">{cacResult.estimated_customers}</p>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                      <h3 className="text-sm font-medium text-gray-700 mb-1">CAC</h3>
                      <p className="text-3xl font-bold text-blue-700">${cacResult.cac}</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                    <h3 className="text-sm font-medium text-gray-700 mb-1">ROI Projection</h3>
                    <p className="text-3xl font-bold text-purple-700">${cacResult.roi_projection}</p>
                  </div>

                  <div className={`p-4 rounded-lg border ${
                    cacResult.roi_projection > budget 
                      ? 'bg-green-50 border-green-300' 
                      : 'bg-yellow-50 border-yellow-300'
                  }`}>
                    <h3 className="text-sm font-semibold mb-2 text-gray-800">Recommendation</h3>
                    <p className="text-gray-700">{cacResult.recommendation}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <p className="text-gray-600">Enter budget and calculate CAC</p>
                    <p className="text-sm text-gray-500 mt-1">Get customer acquisition cost estimates</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutoMarketing;
