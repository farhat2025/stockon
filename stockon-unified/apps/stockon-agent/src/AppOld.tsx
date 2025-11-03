import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from './lib/supabase';
import AdvancedDashboard from './components/advanced-features/AdvancedDashboard';
import LanguageSwitcher from './components/LanguageSwitcher';

function App() {
  const { t } = useTranslation();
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
            <h3 className="text-lg font-semibold">{t('platform.totalAgents')}</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold">{t('platform.activeAgents')}</h3>
            <p className="text-3xl font-bold text-green-600">{stats.active}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold">{t('platform.totalRevenue')}</h3>
            <p className="text-3xl font-bold text-purple-600">${stats.revenue.toFixed(0)}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold">{t('platform.avgRevenue')}</h3>
            <p className="text-3xl font-bold text-orange-600">${stats.avgRevenue.toFixed(0)}</p>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">{t('platform.platformImprovements')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800">{t('platform.totalImprovements')}</h4>
                <p className="text-sm text-blue-600">{t('platform.improvementsDescription')}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-800">{t('platform.edgeFunctions')}</h4>
                <p className="text-sm text-green-600">{t('platform.edgeFunctionsDescription')}</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-800">{t('platform.databaseTables')}</h4>
                <p className="text-sm text-purple-600">{t('platform.databaseTablesDescription')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Agents List */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">{t('platform.recentAgents')}</h3>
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
    { id: 'dashboard', name: t('navigation.dashboard'), icon: '📊' },
    { id: 'advanced', name: t('navigation.advanced'), icon: '⚡' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold">{t('platform.platformName')}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{t('platform.version')}</span>
              <LanguageSwitcher />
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
        {activeView === 'advanced' && <AdvancedDashboard />}
      </div>
    </div>
  );
}

export default App;
