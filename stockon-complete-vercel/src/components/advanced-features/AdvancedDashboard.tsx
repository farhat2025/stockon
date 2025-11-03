import React, { useState } from 'react';
import MLSuccessPredictor from './MLSuccessPredictor';
import PortfolioOptimizer from './PortfolioOptimizer';
import AutoMarketing from './AutoMarketing';
import WhiteLabelAutomator from './WhiteLabelAutomator';
import ABTestingEngine from './ABTestingEngine';
import AgentBundling from './AgentBundling';
import PivotEngine from './PivotEngine';
import CustomerAnalyticsDashboard from '../CustomerAnalyticsDashboard';
import CompetitorIntelligencePanel from '../CompetitorIntelligencePanel';
import RevenueOptimizationCenter from '../RevenueOptimizationCenter';
import AIIdeaValidator from '../AIIdeaValidator';
import AgentMarketplace from '../AgentMarketplace';
import MarketIntelligenceScanner from '../MarketIntelligenceScanner';
import PremiumIntelligenceTiers from '../PremiumIntelligenceTiers';
import InvestmentPods from '../InvestmentPods';
import AgentBuilderStudio from '../AgentBuilderStudio';
import DataMonetization from '../DataMonetization';
import PortfolioRebalancer from '../PortfolioRebalancer';
import AdminControlPanel from '../AdminControlPanel';
import TeamManagement from '../TeamManagement';
import InfluencerNetwork from '../InfluencerNetwork';
import FreelancerMarketplace from '../FreelancerMarketplace';
import MarketingAssets from '../MarketingAssets';
import PartnerPortal from '../PartnerPortal';

const AdvancedDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('control');

  const tabs = [
    { id: 'control', name: 'Control Panel', icon: '⚙️' },
    { id: 'marketing-assets', name: 'Marketing Assets', icon: '📱' },
    { id: 'partners', name: 'Partner Portal', icon: '🤝' },
    { id: 'teams', name: 'Teams', icon: '👥' },
    { id: 'influencers', name: 'Influencers', icon: '🌟' },
    { id: 'freelancers', name: 'Freelancers', icon: '💼' },
    { id: 'marketplace', name: 'Market', icon: '🛒' },
    { id: 'pods', name: 'Investors', icon: '🤝' },
    { id: 'validator', name: 'AI Validator', icon: '💡' },
    { id: 'predictor', name: 'ML Predictor', icon: '🤖' },
    { id: 'optimizer', name: 'Portfolio', icon: '📊' },
    { id: 'marketing', name: 'Marketing', icon: '🚀' },
    { id: 'whitelabel', name: 'White-Label', icon: '🏷️' },
    { id: 'abtesting', name: 'A/B Testing', icon: '🧪' },
    { id: 'bundling', name: 'Bundling', icon: '📦' },
    { id: 'pivot', name: 'Pivot Engine', icon: '🔄' },
    { id: 'premium', name: 'Premium Tiers', icon: '👑' },
    { id: 'builder', name: 'Agent Builder', icon: '🎨' },
    { id: 'marketintel', name: 'Market Intel', icon: '🔮' },
    { id: 'rebalancing', name: 'Rebalancing', icon: '⚖️' },
    { id: 'monetization', name: 'Data Monetization', icon: '💰' },
    { id: 'analytics', name: 'Analytics', icon: '👥' },
    { id: 'competitors', name: 'Competitors', icon: '🔍' },
    { id: 'revenue', name: 'Revenue', icon: '💵' }
  ];

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'control':
        return <AdminControlPanel />;
      case 'marketing-assets':
        return <MarketingAssets />;
      case 'partners':
        return <PartnerPortal />;
      case 'teams':
        return <TeamManagement />;
      case 'influencers':
        return <InfluencerNetwork />;
      case 'freelancers':
        return <FreelancerMarketplace />;
      case 'marketplace':
        return <AgentMarketplace />;
      case 'pods':
        return <InvestmentPods />;
      case 'validator':
        return <AIIdeaValidator />;
      case 'predictor':
        return <MLSuccessPredictor />;
      case 'optimizer':
        return <PortfolioOptimizer />;
      case 'marketing':
        return <AutoMarketing />;
      case 'whitelabel':
        return <WhiteLabelAutomator />;
      case 'abtesting':
        return <ABTestingEngine />;
      case 'bundling':
        return <AgentBundling />;
      case 'pivot':
        return <PivotEngine />;
      case 'premium':
        return <PremiumIntelligenceTiers />;
      case 'builder':
        return <AgentBuilderStudio />;
      case 'marketintel':
        return <MarketIntelligenceScanner />;
      case 'rebalancing':
        return <PortfolioRebalancer />;
      case 'monetization':
        return <DataMonetization />;
      case 'analytics':
        return <CustomerAnalyticsDashboard />;
      case 'competitors':
        return <CompetitorIntelligencePanel />;
      case 'revenue':
        return <RevenueOptimizationCenter />;
      default:
        return <AdminControlPanel />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white drop-shadow-lg">STOCKON Advanced Features</h1>
              <span className="ml-3 bg-white text-blue-600 text-sm font-bold px-4 py-1 rounded-full">
                23 AI-Powered Tools
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <nav className="flex space-x-2 overflow-x-auto pb-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg whitespace-nowrap text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg scale-105'
                    : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
                }`}
              >
                <span>{tab.icon}</span>
                <span className="hidden sm:inline">{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>
        
        <div className="grid grid-cols-1 gap-6">
          {renderActiveComponent()}
        </div>
      </div>
    </div>
  );
};

export default AdvancedDashboard;
