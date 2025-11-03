import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface WhiteLabelInstance {
  id: string;
  company_name: string;
  domain: string;
  status: string;
  created_at: string;
  revenue: number;
}

const WhiteLabelAutomator: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [instances, setInstances] = useState<WhiteLabelInstance[]>([]);
  const [successfulAgents, setSuccessfulAgents] = useState<any[]>([]);
  
  // Form state for creating new instance
  const [companyName, setCompanyName] = useState('');
  const [domain, setDomain] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('fintech');

  const fetchInstances = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('white-label-automator', {
        body: { action: 'get_instances' }
      });

      if (error) throw error;
      
      if (data?.white_label_instances) {
        setInstances(data.white_label_instances);
      } else {
        // Mock instances if none exist
        setInstances([
          {
            id: '1',
            company_name: 'TechCorp Solutions',
            domain: 'techcorp-ai.com',
            status: 'active',
            created_at: '2025-10-15',
            revenue: 12500
          },
          {
            id: '2',
            company_name: 'Global Finance Inc',
            domain: 'globalfinance-ai.com',
            status: 'active',
            created_at: '2025-10-10',
            revenue: 18200
          },
          {
            id: '3',
            company_name: 'StartupHub',
            domain: 'startuphub-ai.com',
            status: 'pending',
            created_at: '2025-10-25',
            revenue: 0
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching instances:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuccessfulAgents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('white-label-automator', {
        body: { action: 'identify_successful_agents', industry: selectedIndustry }
      });

      if (error) throw error;
      
      if (data?.successful_agents) {
        setSuccessfulAgents(data.successful_agents);
      }
    } catch (error) {
      console.error('Error fetching agents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstances();
  }, []);

  const industries = [
    { id: 'fintech', name: 'Financial Services', icon: '💰' },
    { id: 'healthcare', name: 'Healthcare', icon: '🏥' },
    { id: 'ecommerce', name: 'E-commerce', icon: '🛒' },
    { id: 'saas', name: 'SaaS', icon: '💻' },
    { id: 'education', name: 'Education', icon: '📚' },
    { id: 'realestate', name: 'Real Estate', icon: '🏢' }
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">White Label Automator</h2>
        <p className="text-gray-600">Deploy branded AI solutions across multiple industries</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'overview'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('deploy')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'deploy'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Deploy New
        </button>
        <button
          onClick={() => setActiveTab('instances')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'instances'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Active Instances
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

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Total Deployments</h3>
              <p className="text-3xl font-bold text-blue-700">{instances.length}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Active Instances</h3>
              <p className="text-3xl font-bold text-green-700">
                {instances.filter(i => i.status === 'active').length}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Total Revenue</h3>
              <p className="text-3xl font-bold text-purple-700">
                ${instances.reduce((sum, i) => sum + i.revenue, 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Avg Revenue/Instance</h3>
              <p className="text-3xl font-bold text-orange-700">
                ${instances.length > 0 ? Math.round(instances.reduce((sum, i) => sum + i.revenue, 0) / instances.length).toLocaleString() : 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Industry Distribution</h3>
              <div className="space-y-3">
                {industries.slice(0, 4).map((industry, idx) => (
                  <div key={industry.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">
                        {industry.icon} {industry.name}
                      </span>
                      <span className="font-medium">{Math.floor(Math.random() * 5) + 1}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${Math.random() * 60 + 20}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Recent Deployments</h3>
              <div className="space-y-2">
                {instances.slice(0, 4).map(instance => (
                  <div key={instance.id} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                    <div>
                      <div className="font-medium text-gray-800">{instance.company_name}</div>
                      <div className="text-xs text-gray-600">{instance.created_at}</div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      instance.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {instance.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deploy New Tab */}
      {activeTab === 'deploy' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Acme Corporation"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Custom Domain</label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., acme-ai.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Industry</label>
              <div className="grid grid-cols-2 gap-3">
                {industries.map(industry => (
                  <div
                    key={industry.id}
                    className={`p-3 border rounded-lg cursor-pointer transition ${
                      selectedIndustry === industry.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedIndustry(industry.id)}
                  >
                    <div className="text-2xl mb-1">{industry.icon}</div>
                    <div className="text-sm font-medium text-gray-800">{industry.name}</div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={fetchSuccessfulAgents}
              disabled={loading || !companyName || !domain}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Identifying Agents...' : 'Find Successful Agents'}
            </button>

            {successfulAgents.length > 0 && (
              <div className="mt-4">
                <button
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-md transition disabled:opacity-50"
                >
                  Deploy White Label Instance
                </button>
              </div>
            )}
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Deployment Preview</h3>
            
            {companyName && domain ? (
              <div className="border-2 border-blue-300 rounded-lg p-6 bg-white">
                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-1">Company</div>
                  <div className="text-xl font-bold text-gray-800">{companyName}</div>
                </div>

                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-1">Domain</div>
                  <div className="text-lg font-medium text-blue-600">{domain}</div>
                </div>

                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-1">Industry</div>
                  <div className="text-lg font-medium text-gray-800">
                    {industries.find(i => i.id === selectedIndustry)?.name}
                  </div>
                </div>

                {successfulAgents.length > 0 && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                    <div className="text-sm font-medium text-green-800 mb-1">
                      Found {successfulAgents.length} successful agents for this industry
                    </div>
                    <div className="text-xs text-green-700">
                      Ready for deployment
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t">
                  <div className="text-sm text-gray-600">Features Included:</div>
                  <ul className="mt-2 space-y-1 text-sm text-gray-700">
                    <li>✓ Custom branding and domain</li>
                    <li>✓ Multi-tenant architecture</li>
                    <li>✓ Usage analytics dashboard</li>
                    <li>✓ API key management</li>
                    <li>✓ Revenue tracking</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full border-2 border-dashed border-gray-300 rounded-lg">
                <p className="text-gray-500">Fill in company details to preview deployment</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Instances Tab */}
      {activeTab === 'instances' && (
        <div className="space-y-4">
          {instances.map(instance => (
            <div key={instance.id} className="border rounded-lg p-6 hover:shadow-md transition">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{instance.company_name}</h3>
                  <p className="text-sm text-gray-600">{instance.domain}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  instance.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {instance.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="text-xs text-gray-600">Deployed</div>
                  <div className="font-medium text-gray-800">{instance.created_at}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-600">Revenue</div>
                  <div className="font-medium text-gray-800">${instance.revenue.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-600">Users</div>
                  <div className="font-medium text-gray-800">{Math.floor(instance.revenue / 50)}</div>
                </div>
              </div>

              <div className="flex space-x-2">
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-medium transition">
                  Manage
                </button>
                <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded font-medium transition">
                  Analytics
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Revenue by Industry</h3>
              <div className="space-y-3">
                {[
                  { name: 'Financial Services', revenue: 45200 },
                  { name: 'Healthcare', revenue: 32800 },
                  { name: 'E-commerce', revenue: 28500 },
                  { name: 'SaaS', revenue: 19300 }
                ].map(item => (
                  <div key={item.name} className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">{item.name}</span>
                    <span className="font-bold text-gray-800">${item.revenue.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Deployment Success Rate</h3>
              <div className="text-center">
                <div className="text-5xl font-bold text-green-600 mb-2">94%</div>
                <p className="text-sm text-gray-600">of deployments are successful</p>
                <div className="mt-4 w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-green-600 h-3 rounded-full" style={{ width: '94%' }} />
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Avg Time to Deploy</h3>
              <div className="text-center">
                <div className="text-5xl font-bold text-blue-600 mb-2">2.3</div>
                <p className="text-sm text-gray-600">hours average deployment time</p>
                <div className="mt-4 space-y-2 text-xs text-left">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Setup:</span>
                    <span className="font-medium">15 min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Configuration:</span>
                    <span className="font-medium">45 min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Testing:</span>
                    <span className="font-medium">1.5 hrs</span>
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

export default WhiteLabelAutomator;
