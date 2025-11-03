import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import AdvancedDashboard from './components/advanced-features/AdvancedDashboard';
import InfluencerNetwork from './components/InfluencerNetwork';
import AgentMarketplace from './components/AgentMarketplace';
import FreelancerMarketplace from './components/FreelancerMarketplace';
import CustomerAnalyticsDashboard from './components/CustomerAnalyticsDashboard';
import PerformanceAnalyticsDashboard from './components/PerformanceAnalyticsDashboard';
import MarketIntelligenceScanner from './components/MarketIntelligenceScanner';
import CompetitorIntelligencePanel from './components/CompetitorIntelligencePanel';
import RevenueOptimizationCenter from './components/RevenueOptimizationCenter';
import PremiumIntelligenceTiers from './components/PremiumIntelligenceTiers';
import DataMonetization from './components/DataMonetization';
import TeamManagement from './components/TeamManagement';
import InvestmentPods from './components/InvestmentPods';
import AIIdeaValidator from './components/AIIdeaValidator';
import SmartMVPBuilder from './components/SmartMVPBuilder';
import AdminControlPanel from './components/AdminControlPanel';
import CommunityValidation from './components/CommunityValidation';
import PerformanceAnalyticsDashboard from './components/PerformanceAnalyticsDashboard';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setAgents(data || []);
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  const renderDashboard = () => {
    const stats = {
      total: agents.length,
      active: agents.filter(a => a.status === 'active').length,
      revenue: agents.reduce((sum, a) => sum + (a.revenue || 0), 0),
      avgRevenue: agents.length > 0 ? agents.reduce((sum, a) => sum + (a.revenue || 0), 0) / agents.length : 0
    };

    return (
      <div className="space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold">Total Agents</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold">Active Agents</h3>
            <p className="text-3xl font-bold text-green-600">{stats.active}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold">Total Revenue</h3>
            <p className="text-3xl font-bold text-purple-600">${stats.revenue.toFixed(0)}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold">Avg Revenue</h3>
            <p className="text-3xl font-bold text-orange-600">${stats.avgRevenue.toFixed(0)}</p>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">🚀 Platform Improvements v2.0</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800">13 Total Improvements</h4>
                <p className="text-sm text-blue-600">All advanced features deployed and operational</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-800">16 Edge Functions</h4>
                <p className="text-sm text-green-600">Including market intelligence scanner</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-800">35 Database Tables</h4>
                <p className="text-sm text-purple-600">Enhanced market intelligence data</p>
              </div>
            </div>
          </div>
        </div>

        {/* Agents List */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Agents</h3>
            <div className="space-y-3">
              {agents.slice(0, 5).map((agent) => (
                <div key={agent.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <h4 className="font-semibold">{agent.name}</h4>
                    <p className="text-sm text-gray-600">{agent.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${agent.revenue || 0}/mo</p>
                    <span className={`text-xs px-2 py-1 rounded ${agent.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {agent.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'influencers', name: 'Influencers', icon: '🌟' },
    { id: 'marketplace', name: 'Marketplace', icon: '🛒' },
    { id: 'freelancers', name: 'Freelancers', icon: '👥' },
    { id: 'analytics', name: 'Customer Analytics', icon: '📈' },
    { id: 'performance', name: 'Performance Analytics', icon: '📊' },
    { id: 'intelligence', name: 'Intelligence', icon: '🔍' },
    { id: 'revenue', name: 'Revenue Center', icon: '💰' },
    { id: 'premium', name: 'Premium', icon: '👑' },
    { id: 'data-monetization', name: 'Data Market', icon: '💎' },
    { id: 'teams', name: 'Teams', icon: '👥' },
    { id: 'pods', name: 'Investment Pods', icon: '🎯' },
    { id: 'validator', name: 'AI Validator', icon: '🤖' },
    { id: 'builder', name: 'Venture Builder', icon: '🚀' },
    { id: 'admin', name: 'Admin Panel', icon: '⚙️' },
    { id: 'community', name: 'Community', icon: '💬' },
    { id: 'advanced', name: 'Advanced Features', icon: '⚡' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold">STOCKON AI Agent Investment Platform</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">v2.0 - 13 Improvements Deployed</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <div className="bg-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {navigation.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm ${
                  activeView === item.id
                    ? 'border-blue-400 text-blue-400'
                    : 'border-transparent text-gray-300 hover:text-white hover:border-gray-300'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {activeView === 'dashboard' && renderDashboard()}
        {activeView === 'influencers' && <InfluencerNetwork />}
        {activeView === 'marketplace' && <AgentMarketplace />}
        {activeView === 'freelancers' && <FreelancerMarketplace />}
        {activeView === 'analytics' && <CustomerAnalyticsDashboard />}
        {activeView === 'performance' && <PerformanceAnalyticsDashboard />}
        {activeView === 'intelligence' && <MarketIntelligenceScanner />}
        {activeView === 'revenue' && <RevenueOptimizationCenter />}
        {activeView === 'premium' && <PremiumIntelligenceTiers />}
        {activeView === 'data-monetization' && <DataMonetization />}
        {activeView === 'teams' && <TeamManagement />}
        {activeView === 'pods' && <InvestmentPods />}
        {activeView === 'validator' && <AIIdeaValidator />}
        {activeView === 'builder' && <SmartMVPBuilder />}
        {activeView === 'admin' && <AdminControlPanel />}
        {activeView === 'community' && <CommunityValidation />}
        {activeView === 'advanced' && <AdvancedDashboard />}
      </div>
    </div>
  );
}

export default App;
