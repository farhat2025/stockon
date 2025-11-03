import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from './lib/supabase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthPage } from './pages/AuthPage';
import { AuthCallback } from './pages/AuthCallback';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { LandingPage } from './pages/LandingPage';
import { SaasLandingPage } from './pages/SaasLandingPage';
import { InvestmentLandingPage } from './pages/InvestmentLandingPage';
import { WhitelabelLandingPage } from './pages/WhitelabelLandingPage';
import { UserProfile } from './components/UserProfile';
import AdvancedDashboard from './components/advanced-features/AdvancedDashboard';
import FounderJourneyValidator from './components/FounderJourneyValidator';
import InvestmentDashboard from './components/InvestmentDashboard';
import MarketplaceBrowser from './components/MarketplaceBrowser';
import AgentOrchestrationDashboard from './components/AgentOrchestrationDashboard';
import FounderJourney from './components/journeys/FounderJourney';
import DeveloperJourney from './components/journeys/DeveloperJourney';
import InvestorJourney from './components/journeys/InvestorJourney';
import ExplorerJourney from './components/journeys/ExplorerJourney';
import JourneySelection from './components/JourneySelection';
import LanguageSwitcher from './components/LanguageSwitcher';
import FinancialAnalyzer from './components/FinancialAnalyzer';
import { 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard,
  ShoppingCart,
  Rocket,
  DollarSign,
  Zap,
  Activity,
  Map,
  TrendingUp
} from 'lucide-react';

function Dashboard() {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedJourney, setSelectedJourney] = useState<string | null>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    fetchAgents();
  }, []);

  useEffect(() => {
    // Reset journey selection when changing views
    if (activeView !== 'journeys') {
      setSelectedJourney(null);
    }
  }, [activeView]);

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
    { id: 'dashboard', name: t('navigation.dashboard'), Icon: LayoutDashboard },
    { id: 'journeys', name: 'My Journey', Icon: Map },
    { id: 'agents', name: 'Agent Control', Icon: Activity },
    { id: 'marketplace', name: 'Marketplace', Icon: ShoppingCart },
    { id: 'validate', name: 'Validate Project', Icon: Rocket },
    { id: 'invest', name: 'Invest', Icon: DollarSign },
    { id: 'financial', name: 'Financial Analyzer', Icon: TrendingUp },
    { id: 'advanced', name: t('navigation.advanced'), Icon: Zap },
    { id: 'profile', name: 'Profile', Icon: UserIcon },
  ];

  const handleSignOut = async () => {
    await signOut();
  };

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
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <UserIcon className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {user?.email?.split('@')[0] || 'User'}
                  </span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-10">
                    <button
                      onClick={() => {
                        setActiveView('profile');
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Profile Settings
                    </button>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <div className="bg-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {navigation.map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm ${
                    activeView === item.id
                      ? 'border-blue-400 text-blue-400'
                      : 'border-transparent text-gray-300 hover:text-white hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
      
      {/* Main Content */}
      <div className={activeView === 'agents' || activeView === 'journeys' || selectedJourney || activeView === 'financial' ? '' : 'max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8'}>
        {activeView === 'dashboard' && renderDashboard()}
        {activeView === 'journeys' && !selectedJourney && (
          <JourneySelection onSelectJourney={(journey) => {
            setSelectedJourney(journey);
          }} />
        )}
        {activeView === 'journeys' && selectedJourney === 'founder' && <FounderJourney />}
        {activeView === 'journeys' && selectedJourney === 'developer' && <DeveloperJourney />}
        {activeView === 'journeys' && selectedJourney === 'investor' && <InvestorJourney />}
        {activeView === 'journeys' && selectedJourney === 'explorer' && <ExplorerJourney />}
        {activeView === 'agents' && <AgentOrchestrationDashboard />}
        {activeView === 'marketplace' && <MarketplaceBrowser />}
        {activeView === 'validate' && <FounderJourneyValidator />}
        {activeView === 'invest' && <InvestmentDashboard />}
        {activeView === 'financial' && <FinancialAnalyzer />}
        {activeView === 'advanced' && <AdvancedDashboard />}
        {activeView === 'profile' && <UserProfile />}
      </div>
    </div>
  );
}

// Public routes that don't require authentication
function PublicRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/saas" element={<SaasLandingPage />} />
      <Route path="/investment" element={<InvestmentLandingPage />} />
      <Route path="/whitelabel" element={<WhitelabelLandingPage />} />
      <Route path="/dashboard" element={<Navigate to="/auth" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Protected routes that require authentication
function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <Routes>
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/auth" element={<Navigate to="/dashboard" replace />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <PublicRoutes />
      <AuthProvider>
        <ProtectedRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
