import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface Bundle {
  id: string;
  name: string;
  description: string;
  agents: string[];
  price: number;
  discount: number;
  is_active: boolean;
}

const AgentBundling: React.FC = () => {
  const [activeTab, setActiveTab] = useState('bundles');
  const [loading, setLoading] = useState(false);
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [bundleName, setBundleName] = useState('');
  const [bundleDescription, setBundleDescription] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [bundlePrice, setBundlePrice] = useState(199);
  const [bundleDiscount, setBundleDiscount] = useState(20);

  const availableAgents = [
    { id: '1', name: 'Customer Support Bot', price: 99 },
    { id: '2', name: 'Data Analyzer', price: 79 },
    { id: '3', name: 'Content Generator', price: 89 },
    { id: '4', name: 'Email Automation', price: 69 },
    { id: '5', name: 'Social Media Manager', price: 79 },
    { id: '6', name: 'SEO Optimizer', price: 89 }
  ];

  const fetchBundles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('bundling-engine', {
        body: { action: 'get_bundles' }
      });

      if (error) throw error;
      
      if (data?.bundles) {
        setBundles(data.bundles);
      } else {
        // Mock bundles if none exist
        setBundles([
          {
            id: '1',
            name: 'Starter Pack',
            description: 'Perfect for small businesses getting started with AI',
            agents: ['1', '4'],
            price: 149,
            discount: 15,
            is_active: true
          },
          {
            id: '2',
            name: 'Growth Suite',
            description: 'Comprehensive solution for growing companies',
            agents: ['1', '2', '3', '5'],
            price: 299,
            discount: 25,
            is_active: true
          },
          {
            id: '3',
            name: 'Enterprise Package',
            description: 'Full-featured suite for large organizations',
            agents: ['1', '2', '3', '4', '5', '6'],
            price: 449,
            discount: 35,
            is_active: true
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching bundles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBundles();
  }, []);

  const toggleAgentSelection = (agentId: string) => {
    if (selectedAgents.includes(agentId)) {
      setSelectedAgents(selectedAgents.filter(id => id !== agentId));
    } else {
      setSelectedAgents([...selectedAgents, agentId]);
    }
  };

  const calculateTotalPrice = () => {
    return selectedAgents.reduce((total, agentId) => {
      const agent = availableAgents.find(a => a.id === agentId);
      return total + (agent?.price || 0);
    }, 0);
  };

  const calculateSavings = () => {
    const totalPrice = calculateTotalPrice();
    return totalPrice - bundlePrice;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Agent Bundling</h2>
        <p className="text-gray-600">Create and manage agent bundles for increased revenue</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('bundles')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'bundles'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Active Bundles
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'create'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Create Bundle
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
      </div>

      {/* Active Bundles Tab */}
      {activeTab === 'bundles' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Active Bundles</h3>
              <p className="text-3xl font-bold text-blue-700">{bundles.filter(b => b.is_active).length}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Avg Bundle Size</h3>
              <p className="text-3xl font-bold text-green-700">
                {bundles.length > 0 ? Math.round(bundles.reduce((sum, b) => sum + b.agents.length, 0) / bundles.length) : 0} agents
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Avg Discount</h3>
              <p className="text-3xl font-bold text-purple-700">
                {bundles.length > 0 ? Math.round(bundles.reduce((sum, b) => sum + b.discount, 0) / bundles.length) : 0}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bundles.map(bundle => {
              const bundleAgents = availableAgents.filter(a => bundle.agents.includes(a.id));
              const originalPrice = bundleAgents.reduce((sum, a) => sum + a.price, 0);
              
              return (
                <div key={bundle.id} className="border-2 rounded-lg p-6 hover:shadow-lg transition">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{bundle.name}</h3>
                    <p className="text-sm text-gray-600">{bundle.description}</p>
                  </div>

                  <div className="mb-4">
                    <div className="text-sm text-gray-600 mb-2">Includes {bundle.agents.length} agents:</div>
                    <div className="space-y-1">
                      {bundleAgents.map(agent => (
                        <div key={agent.id} className="flex justify-between text-sm">
                          <span className="text-gray-700">{agent.name}</span>
                          <span className="text-gray-500">${agent.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-sm text-gray-600">Original Price:</span>
                      <span className="text-lg text-gray-500 line-through">${originalPrice}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm font-medium text-gray-800">Bundle Price:</span>
                      <span className="text-2xl font-bold text-blue-600">${bundle.price}</span>
                    </div>
                  </div>

                  <div className="bg-green-100 text-green-800 px-3 py-2 rounded-lg text-center font-medium mb-4">
                    Save {bundle.discount}% (${originalPrice - bundle.price})
                  </div>

                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-medium transition">
                    View Details
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Bundle Tab */}
      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bundle Name</label>
              <input
                type="text"
                value={bundleName}
                onChange={(e) => setBundleName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Starter Pack"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={bundleDescription}
                onChange={(e) => setBundleDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Describe the bundle..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Agents</label>
              <div className="space-y-2">
                {availableAgents.map(agent => (
                  <div
                    key={agent.id}
                    className={`p-3 border rounded-lg cursor-pointer transition ${
                      selectedAgents.includes(agent.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => toggleAgentSelection(agent.id)}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedAgents.includes(agent.id)}
                          onChange={() => {}}
                          className="mr-3"
                        />
                        <span className="font-medium text-gray-800">{agent.name}</span>
                      </div>
                      <span className="text-gray-600">${agent.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bundle Price: ${bundlePrice}
                </label>
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="10"
                  value={bundlePrice}
                  onChange={(e) => setBundlePrice(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discount: {bundleDiscount}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="5"
                  value={bundleDiscount}
                  onChange={(e) => setBundleDiscount(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <button
              disabled={selectedAgents.length === 0 || !bundleName}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Bundle
            </button>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Bundle Preview</h3>
            
            {selectedAgents.length > 0 ? (
              <div className="border-2 border-blue-300 rounded-lg p-6 bg-white">
                <h4 className="text-xl font-bold text-gray-800 mb-2">
                  {bundleName || 'Your Bundle Name'}
                </h4>
                <p className="text-sm text-gray-600 mb-4">
                  {bundleDescription || 'Your bundle description will appear here...'}
                </p>

                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">
                    Includes {selectedAgents.length} agents:
                  </div>
                  <div className="space-y-1">
                    {selectedAgents.map(agentId => {
                      const agent = availableAgents.find(a => a.id === agentId);
                      return agent ? (
                        <div key={agent.id} className="flex justify-between text-sm">
                          <span className="text-gray-700">{agent.name}</span>
                          <span className="text-gray-500">${agent.price}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>

                <div className="border-t pt-4 mb-4">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-sm text-gray-600">Original Price:</span>
                    <span className="text-lg text-gray-500 line-through">
                      ${calculateTotalPrice()}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-sm font-medium text-gray-800">Bundle Price:</span>
                    <span className="text-2xl font-bold text-blue-600">${bundlePrice}</span>
                  </div>
                </div>

                <div className="bg-green-100 text-green-800 px-3 py-2 rounded-lg text-center font-medium">
                  Save {bundleDiscount}% (${calculateSavings()})
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full border-2 border-dashed border-gray-300 rounded-lg">
                <p className="text-gray-500">Select agents to preview bundle</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Bundle Revenue</h3>
              <p className="text-3xl font-bold text-blue-700">$42,350</p>
              <p className="text-sm text-gray-600 mt-1">This month</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Bundle Sales</h3>
              <p className="text-3xl font-bold text-green-700">187</p>
              <p className="text-sm text-gray-600 mt-1">↑ 24% from last month</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Avg Bundle Value</h3>
              <p className="text-3xl font-bold text-purple-700">$226</p>
              <p className="text-sm text-gray-600 mt-1">Per sale</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Revenue Uplift</h3>
              <p className="text-3xl font-bold text-orange-700">+35%</p>
              <p className="text-sm text-gray-600 mt-1">vs individual sales</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Top Performing Bundles</h3>
              <div className="space-y-3">
                {[
                  { name: 'Growth Suite', sales: 67, revenue: 20033 },
                  { name: 'Enterprise Package', sales: 34, revenue: 15266 },
                  { name: 'Starter Pack', sales: 86, revenue: 12814 }
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <div>
                      <div className="font-medium text-gray-800">{item.name}</div>
                      <div className="text-sm text-gray-600">{item.sales} sales</div>
                    </div>
                    <div className="text-lg font-bold text-blue-600">
                      ${item.revenue.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Bundle vs Individual Sales</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Bundle Sales</span>
                    <span className="font-medium">65%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className="bg-blue-600 h-3 rounded-full" style={{ width: '65%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Individual Sales</span>
                    <span className="font-medium">35%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className="bg-green-600 h-3 rounded-full" style={{ width: '35%' }} />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="text-sm text-green-800">
                      <strong>Impact:</strong> Bundling increased average transaction value by 35% and reduced customer acquisition cost by 23%.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentBundling;
