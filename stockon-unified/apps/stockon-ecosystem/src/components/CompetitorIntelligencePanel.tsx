import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Competitor {
  competitor_id: string;
  competitor_name: string;
  market_position: string;
  threat_level: string;
  market_share_percent: number;
  current_pricing: number;
}

const CompetitorIntelligencePanel: React.FC = () => {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [marketAnalysis, setMarketAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchCompetitors = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('competitor-intelligence', {
        body: { action: 'get_competitors' }
      });
      
      if (error) throw error;
      setCompetitors(data.competitors || []);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const fetchMarketAnalysis = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('competitor-intelligence', {
        body: { action: 'analyze_market' }
      });
      
      if (error) throw error;
      setMarketAnalysis(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchCompetitors();
    fetchMarketAnalysis();
  }, []);

  const getThreatColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPositionIcon = (position: string) => {
    switch (position) {
      case 'market_leader': return '👑';
      case 'challenger': return '⚔️';
      case 'follower': return '👥';
      case 'niche_player': return '🎯';
      case 'emerging': return '🚀';
      default: return '📊';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">🔍 Competitor Intelligence Panel</h3>
      <p className="text-gray-600 mb-4">Track competitors, analyze market position, and identify threats</p>
      
      <div className="space-y-4">
        {marketAnalysis && (
          <div className="border rounded p-4">
            <h4 className="font-semibold mb-3">Market Overview</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Market Leaders</p>
                <p className="text-2xl font-bold">{marketAnalysis.market_leaders}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Challengers</p>
                <p className="text-2xl font-bold">{marketAnalysis.challengers}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Market Share</p>
                <p className="text-2xl font-bold">{marketAnalysis.avg_market_share}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Competitors</p>
                <p className="text-2xl font-bold">
                  {marketAnalysis.market_leaders + marketAnalysis.challengers + 
                   marketAnalysis.followers + marketAnalysis.niche_players}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="border rounded p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-semibold">Competitors ({competitors.length})</h4>
            <button
              onClick={fetchCompetitors}
              disabled={loading}
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {competitors.map((competitor) => (
              <div key={competitor.competitor_id} className="p-3 bg-gray-50 rounded">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getPositionIcon(competitor.market_position)}</span>
                    <div>
                      <h5 className="font-semibold">{competitor.competitor_name}</h5>
                      <p className="text-sm text-gray-600 capitalize">
                        {competitor.market_position.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded text-xs ${getThreatColor(competitor.threat_level)}`}>
                      {competitor.threat_level.toUpperCase()}
                    </span>
                    <p className="text-sm font-semibold mt-1">
                      {competitor.market_share_percent?.toFixed(1)}% share
                    </p>
                    {competitor.current_pricing && (
                      <p className="text-xs text-gray-600">
                        ${competitor.current_pricing}/mo
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {marketAnalysis?.competitive_gaps && (
          <div className="border rounded p-4">
            <h4 className="font-semibold mb-3">Competitive Gaps</h4>
            <ul className="space-y-1">
              {marketAnalysis.competitive_gaps.map((gap: string, index: number) => (
                <li key={index} className="text-sm text-gray-700 flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  {gap}
                </li>
              ))}
            </ul>
          </div>
        )}

        {marketAnalysis?.opportunities && (
          <div className="border rounded p-4">
            <h4 className="font-semibold mb-3">Market Opportunities</h4>
            <ul className="space-y-1">
              {marketAnalysis.opportunities.map((opportunity: string, index: number) => (
                <li key={index} className="text-sm text-gray-700 flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  {opportunity}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompetitorIntelligencePanel;
