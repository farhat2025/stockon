// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface InvestmentAgent {
  id: number;
  agent_name: string;
  agent_type: string;
  token_price_usdt: number;
  tokens_available: number;
  min_investment_usdt: number;
  max_investment_usdt: number;
  total_tokens_issued: number;
}

interface InvestmentProject {
  id: number;
  project_name: string;
  project_description: string;
  agent_id: number;
  funding_goal_usdt: number;
  current_funding_usdt: number;
  token_allocation: number;
  tokens_sold: number;
  project_status: string;
  investment_agents?: { agent_name: string; agent_type: string; token_price_usdt: number };
  investment_users?: { full_name: string; email: string };
}

interface Investment {
  id: number;
  agent_id: number;
  project_id?: number;
  amount_usdt: number;
  tokens_received: number;
  transaction_hash: string;
  status: string;
  invested_at: string;
  block_number: number;
  investment_agents?: { agent_name: string; agent_type: string };
}

interface Wallet {
  balance_usdt: number;
  balance_platform_token: number;
  wallet_address: string;
}

const DEMO_USER_ID = '11111111-1111-1111-1111-111111111111';

const InvestmentDashboard: React.FC = () => {
  const [agents, setAgents] = useState<InvestmentAgent[]>([]);
  const [projects, setProjects] = useState<InvestmentProject[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<InvestmentAgent | null>(null);
  const [selectedProject, setSelectedProject] = useState<InvestmentProject | null>(null);
  const [investmentAmount, setInvestmentAmount] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [investmentMode, setInvestmentMode] = useState<'agent' | 'project'>('agent');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([loadAgents(), loadProjects(), loadInvestments(), loadWallet()]);
  };

  const loadAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('investment_agents')
        .select('*')
        .eq('is_active', true)
        .order('id', { ascending: true });
      
      if (error) throw error;
      setAgents(data || []);
    } catch (error) {
      console.error('Error loading agents:', error);
    }
  };

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('investment_projects')
        .select('*, investment_agents(agent_name, agent_type, token_price_usdt), investment_users(full_name, email)')
        .eq('project_status', 'ACTIVE')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadInvestments = async () => {
    try {
      const { data, error } = await supabase
        .from('investments')
        .select('*, investment_agents(agent_name, agent_type)')
        .eq('investor_user_id', DEMO_USER_ID)
        .order('invested_at', { ascending: false });
      
      if (error) throw error;
      setInvestments(data || []);
    } catch (error) {
      console.error('Error loading investments:', error);
    }
  };

  const loadWallet = async () => {
    try {
      const { data, error } = await supabase
        .from('investment_wallets')
        .select('*')
        .eq('user_id', DEMO_USER_ID)
        .single();
      
      if (error) throw error;
      setWallet(data);
    } catch (error) {
      console.error('Error loading wallet:', error);
    }
  };

  const handleInvestment = async () => {
    if (investmentMode === 'agent' && !selectedAgent) {
      setMessage({ type: 'error', text: 'Please select an agent' });
      return;
    }
    
    if (investmentMode === 'project' && !selectedProject) {
      setMessage({ type: 'error', text: 'Please select a project' });
      return;
    }
    
    if (!investmentAmount) {
      setMessage({ type: 'error', text: 'Please enter amount' });
      return;
    }
    
    const amount = parseFloat(investmentAmount);
    if (isNaN(amount) || amount <= 0) {
      setMessage({ type: 'error', text: 'Invalid amount' });
      return;
    }
    
    setLoading(true);
    setMessage(null);
    
    try {
      const requestBody: any = {
        investor_user_id: DEMO_USER_ID,
        amount_usdt: amount
      };
      
      if (investmentMode === 'agent' && selectedAgent) {
        requestBody.agent_id = selectedAgent.id;
      } else if (investmentMode === 'project' && selectedProject) {
        requestBody.agent_id = selectedProject.agent_id;
        requestBody.project_id = selectedProject.id;
      }
      
      const { data, error } = await supabase.functions.invoke('agent-2-smart-contract/invest', {
        body: requestBody
      });
      
      if (error) throw error;
      
      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: `Investment successful! TX: ${data.transaction_hash.substring(0, 20)}... | Tokens: ${data.tokens_received}` 
        });
        setInvestmentAmount('');
        setSelectedAgent(null);
        setSelectedProject(null);
        await loadData();
      } else {
        setMessage({ type: 'error', text: data.message });
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Investment failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const formatTxHash = (hash: string) => {
    if (!hash) return '';
    return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const calculateTokens = () => {
    if (!investmentAmount) return 0;
    const amount = parseFloat(investmentAmount);
    if (isNaN(amount)) return 0;
    
    let tokenPrice = 0;
    if (investmentMode === 'agent' && selectedAgent) {
      tokenPrice = selectedAgent.token_price_usdt;
    } else if (investmentMode === 'project' && selectedProject && selectedProject.investment_agents) {
      tokenPrice = selectedProject.investment_agents.token_price_usdt;
    }
    
    if (tokenPrice === 0) return 0;
    return (amount / tokenPrice).toFixed(2);
  };
  
  const getFundingProgress = (project: InvestmentProject) => {
    const progress = (project.current_funding_usdt / project.funding_goal_usdt) * 100;
    return Math.min(progress, 100).toFixed(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-yellow-400 to-pink-500 text-transparent bg-clip-text">
            Investment Dashboard
          </h1>
          <p className="text-xl text-gray-300">Blockchain-secured AI Agent Investments</p>
        </div>

        {/* Wallet Balance */}
        {wallet && (
          <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-6 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-green-100">Wallet Address</p>
                <p className="text-lg font-mono">{formatTxHash(wallet.wallet_address)}</p>
              </div>
              <div>
                <p className="text-sm text-green-100">USDT Balance</p>
                <p className="text-3xl font-bold">${wallet.balance_usdt.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-green-100">Platform Tokens</p>
                <p className="text-3xl font-bold">{wallet.balance_platform_token.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Message Display */}
        {message && (
          <div className={`p-4 rounded-lg shadow-lg ${message.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
            <p className="font-medium">{message.text}</p>
          </div>
        )}

        {/* Investment Form */}
        <div className="bg-gray-800 rounded-xl p-6 shadow-2xl border border-gray-700">
          <h2 className="text-3xl font-bold mb-6 flex items-center">
            <span className="text-4xl mr-3">💰</span>
            Make Investment
          </h2>
          
          {/* Investment Mode Toggle */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => {
                setInvestmentMode('agent');
                setSelectedProject(null);
              }}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                investmentMode === 'agent' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Direct Agent Investment
            </button>
            <button
              onClick={() => {
                setInvestmentMode('project');
                setSelectedAgent(null);
              }}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                investmentMode === 'project' 
                  ? 'bg-purple-600 text-white shadow-lg' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Project Investment
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {investmentMode === 'agent' ? (
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-300">Select Agent</label>
                <select 
                  value={selectedAgent?.id || ''} 
                  onChange={(e) => {
                    const agent = agents.find(a => a.id === parseInt(e.target.value));
                    setSelectedAgent(agent || null);
                  }}
                  className="w-full p-3 rounded-lg bg-gray-700 border-2 border-gray-600 focus:border-blue-500 transition-colors"
                >
                  <option value="">Choose an agent...</option>
                  {agents.map(agent => (
                    <option key={agent.id} value={agent.id}>
                      {agent.agent_name} (${agent.token_price_usdt}/token, {agent.tokens_available.toLocaleString()} available)
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-300">Select Project</label>
                <select 
                  value={selectedProject?.id || ''} 
                  onChange={(e) => {
                    const project = projects.find(p => p.id === parseInt(e.target.value));
                    setSelectedProject(project || null);
                  }}
                  className="w-full p-3 rounded-lg bg-gray-700 border-2 border-gray-600 focus:border-purple-500 transition-colors"
                >
                  <option value="">Choose a project...</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.project_name} ({getFundingProgress(project)}% funded)
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-300">Investment Amount (USDT)</label>
              <input
                type="number"
                value={investmentAmount}
                onChange={(e) => setInvestmentAmount(e.target.value)}
                placeholder="Enter amount..."
                min="0"
                step="0.01"
                className="w-full p-3 rounded-lg bg-gray-700 border-2 border-gray-600 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
          
          {investmentMode === 'project' && selectedProject && (
            <div className="bg-gradient-to-r from-purple-800 to-pink-800 p-5 rounded-lg mb-6 border border-purple-500">
              <h3 className="font-bold text-xl mb-2">{selectedProject.project_name}</h3>
              <p className="text-sm text-gray-200 mb-3">{selectedProject.project_description}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <p className="text-xs text-gray-300">Funding Goal</p>
                  <p className="text-lg font-bold">${selectedProject.funding_goal_usdt.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-300">Current Funding</p>
                  <p className="text-lg font-bold">${selectedProject.current_funding_usdt.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-300">Progress</p>
                  <p className="text-lg font-bold">{getFundingProgress(selectedProject)}%</p>
                </div>
                <div>
                  <p className="text-xs text-gray-300">Agent</p>
                  <p className="text-sm font-bold">{selectedProject.investment_agents?.agent_name}</p>
                </div>
              </div>
              <div className="mt-3">
                <div className="bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-green-400 to-blue-500 h-full transition-all duration-500"
                    style={{ width: `${getFundingProgress(selectedProject)}%` }}
                  />
                </div>
              </div>
            </div>
          )}
          
          {selectedAgent && investmentMode === 'agent' && (
            <div className="bg-gradient-to-r from-gray-700 to-gray-600 p-5 rounded-lg mb-6 border border-gray-500">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-300">Token Price</p>
                  <p className="text-lg font-bold">${selectedAgent.token_price_usdt}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-300">Tokens Available</p>
                  <p className="text-lg font-bold">{selectedAgent.tokens_available.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-300">Min Investment</p>
                  <p className="text-lg font-bold">${selectedAgent.min_investment_usdt}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-300">Max Investment</p>
                  <p className="text-lg font-bold">${selectedAgent.max_investment_usdt}</p>
                </div>
              </div>
              {investmentAmount && (
                <div className="pt-3 border-t border-gray-500">
                  <p className="text-green-400 text-lg font-bold">
                    You will receive: {calculateTokens()} tokens
                  </p>
                </div>
              )}
            </div>
          )}
          
          <button
            onClick={handleInvestment}
            disabled={!selectedAgent || !investmentAmount || loading || !wallet}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white font-bold py-4 px-8 rounded-lg hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg text-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing Investment...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <span className="text-2xl mr-2">🔒</span>
                Secure Investment
              </span>
            )}
          </button>
        </div>

        {/* Available Agents */}
        <div className="bg-gray-800 rounded-xl p-6 shadow-2xl border border-gray-700">
          <h2 className="text-3xl font-bold mb-6 flex items-center">
            <span className="text-4xl mr-3">🚀</span>
            Available Agents
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map(agent => (
              <div key={agent.id} className="bg-gradient-to-br from-gray-700 to-gray-800 p-5 rounded-lg border-2 border-gray-600 hover:border-blue-500 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{agent.agent_name}</h3>
                    <p className="text-sm text-blue-400">{agent.agent_type}</p>
                  </div>
                  <span className="text-2xl">🤖</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="flex justify-between">
                    <span className="text-gray-400">Token Price:</span>
                    <span className="font-bold text-green-400">${agent.token_price_usdt}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-400">Available:</span>
                    <span className="font-bold">{agent.tokens_available.toLocaleString()}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-400">Total Issued:</span>
                    <span className="font-bold">{agent.total_tokens_issued.toLocaleString()}</span>
                  </p>
                  <div className="pt-2 mt-2 border-t border-gray-600">
                    <p className="text-xs text-gray-500">
                      Min: ${agent.min_investment_usdt} | Max: ${agent.max_investment_usdt}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Investment History */}
        <div className="bg-gray-800 rounded-xl p-6 shadow-2xl border border-gray-700">
          <h2 className="text-3xl font-bold mb-6 flex items-center">
            <span className="text-4xl mr-3">📊</span>
            Investment History
          </h2>
          {investments.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-xl">No investments yet</p>
              <p className="text-sm mt-2">Start investing in AI agents to see your history here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-600">
                    <th className="text-left py-3 px-2">ID</th>
                    <th className="text-left py-3 px-2">Agent</th>
                    <th className="text-left py-3 px-2">Type</th>
                    <th className="text-left py-3 px-2">Amount</th>
                    <th className="text-left py-3 px-2">Tokens</th>
                    <th className="text-left py-3 px-2">TX Hash</th>
                    <th className="text-left py-3 px-2">Block</th>
                    <th className="text-left py-3 px-2">Status</th>
                    <th className="text-left py-3 px-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {investments.map(investment => (
                    <tr key={investment.id} className="border-b border-gray-700 hover:bg-gray-700 transition-colors">
                      <td className="py-3 px-2 font-bold">#{investment.id}</td>
                      <td className="py-3 px-2">{investment.investment_agents?.agent_name || `Agent #${investment.agent_id}`}</td>
                      <td className="py-3 px-2 text-blue-400 text-xs">{investment.investment_agents?.agent_type || '-'}</td>
                      <td className="py-3 px-2 font-bold text-green-400">${investment.amount_usdt}</td>
                      <td className="py-3 px-2">{parseFloat(investment.tokens_received).toFixed(2)}</td>
                      <td className="py-3 px-2 font-mono text-xs text-yellow-400">{formatTxHash(investment.transaction_hash)}</td>
                      <td className="py-3 px-2 text-xs">{investment.block_number?.toLocaleString()}</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          investment.status === 'CONFIRMED' ? 'bg-green-600' : 
                          investment.status === 'PENDING' ? 'bg-yellow-600' : 'bg-gray-600'
                        }`}>
                          {investment.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-xs">{formatDate(investment.invested_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvestmentDashboard;
