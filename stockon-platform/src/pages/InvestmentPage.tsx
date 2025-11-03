import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ArrowLeft, TrendingUp, BarChart3, Wallet } from 'lucide-react';
import Layout from '../components/shared/Layout';

// Extend the Window interface to include ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}

const InvestmentPage = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState<string>('');
  const [balance, setBalance] = useState<string>('0.00');

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Check if MetaMask is installed and connected
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0) {
            setIsConnected(true);
            setAccount(accounts[0]);
            getBalance(accounts[0]);
          }
        })
        .catch(console.error);

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setIsConnected(true);
          setAccount(accounts[0]);
          getBalance(accounts[0]);
        } else {
          setIsConnected(false);
          setAccount('');
        }
      });
    }
  }, []);

  const connectWallet = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        });
        setIsConnected(true);
        setAccount(accounts[0]);
        getBalance(accounts[0]);
      } catch (error) {
        console.error('Failed to connect wallet:', error);
      }
    } else {
      alert('MetaMask not found! Please install MetaMask to connect your wallet.');
    }
  };

  const getBalance = async (userAccount: string) => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const balanceWei = await window.ethereum.request({
          method: 'eth_getBalance',
          params: [userAccount, 'latest'],
        });
        const balanceEth = parseInt(balanceWei, 16) / Math.pow(10, 18);
        setBalance(balanceEth.toFixed(4));
      } catch (error) {
        console.error('Failed to get balance:', error);
        setBalance('0.0000');
      }
    }
  };

  // TypeScript declarations for MetaMask
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).ethereum?.request;
    }
  }, []);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-20 md:py-32 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Breadcrumb */}
          <div className="mb-8">
            <Link to="/" className="text-sm text-gray-600 hover:text-blue-600 flex items-center">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to all solutions
            </Link>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <span className="mr-2">📈</span>
                For Portfolio Managers & Investment Analysts
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Outperform the Market with <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">89% Prediction Accuracy</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8">
                Professional-grade AI investment tools used by firms managing $500M+ in assets—for 93% less than Bloomberg Terminal.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                {!isConnected ? (
                  <button 
                    onClick={connectWallet}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:shadow-xl transition flex items-center justify-center"
                  >
                    <Wallet className="w-5 h-5 mr-2" />
                    Connect MetaMask
                  </button>
                ) : (
                  <div className="bg-green-100 text-green-800 px-8 py-4 rounded-lg font-bold text-lg flex items-center justify-center">
                    <Wallet className="w-5 h-5 mr-2" />
                    Connected: {account.slice(0, 6)}...{account.slice(-4)} (Ξ {balance})
                  </div>
                )}
                <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:shadow-xl transition">
                  Start Free 14-Day Trial
                </button>
                <button 
                  onClick={() => scrollToSection('tools')}
                  className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-50 transition"
                >
                  See Live Predictions →
                </button>
              </div>
              
              {/* Trust indicators */}
              <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-blue-500 mr-2" />
                  $500M+ Assets Under Management
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-blue-500 mr-2" />
                  89% Prediction Accuracy
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-blue-500 mr-2" />
                  93% Cost Savings
                </div>
              </div>
            </div>
            
            {/* Hero Visual */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-6 border-4 border-blue-500">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900">ML Prediction Dashboard</h3>
                  <p className="text-sm text-gray-600">Real-time market analysis</p>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-blue-100 to-indigo-100 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-sm font-medium text-blue-800">Portfolio Performance</div>
                        <div className="text-2xl font-bold text-blue-900">+18.7%</div>
                      </div>
                      <TrendingUp className="w-8 h-8 text-blue-600" />
                    </div>
                    <div className="text-xs text-blue-700 mt-1">vs S&P 500: +12.3%</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-green-100 p-3 rounded-lg border-l-4 border-green-500">
                      <div className="text-xs text-green-700 mb-1">BUY Signal</div>
                      <div className="font-bold text-green-800">AAPL</div>
                      <div className="text-xs text-green-600">Confidence: 94%</div>
                    </div>
                    <div className="bg-red-100 p-3 rounded-lg border-l-4 border-red-500">
                      <div className="text-xs text-red-700 mb-1">SELL Signal</div>
                      <div className="font-bold text-red-800">TSLA</div>
                      <div className="text-xs text-red-600">Confidence: 87%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Crypto Tools Section */}
      <section className="py-20 bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              🪙 Cryptocurrency Investment Suite
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Connect your MetaMask wallet for personalized crypto investment insights and portfolio optimization.
            </p>
            {!isConnected && (
              <div className="mt-6">
                <button 
                  onClick={connectWallet}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition inline-flex items-center"
                >
                  <Wallet className="w-5 h-5 mr-2" />
                  Connect Wallet to Unlock Crypto Features
                </button>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Crypto Price Predictor */}
            <div className={`bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200 ${!isConnected ? 'opacity-75' : ''}`}>
              <div className="text-4xl mb-4">₿</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Crypto Price Predictor</h3>
              <p className="text-gray-600 mb-4">92% accuracy predicting Bitcoin & altcoin movements</p>
              <div className="bg-purple-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-purple-800 mb-2">Live Prediction</div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">BTC (30 days)</span>
                  <span className="text-green-600 font-bold">+$2,340 ↑</span>
                </div>
                <div className="text-xs text-gray-600 mt-1">Confidence: 92%</div>
              </div>
              <div className="text-xs text-gray-500 italic">Requires wallet connection</div>
            </div>

            {/* DeFi Yield Calculator */}
            <div className={`bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200 ${!isConnected ? 'opacity-75' : ''}`}>
              <div className="text-4xl mb-4">🌱</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">DeFi Yield Calculator</h3>
              <p className="text-gray-600 mb-4">Maximize returns across protocols</p>
              <div className="bg-green-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-green-800 mb-2">Best APY Opportunity</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Compound Finance:</span>
                    <span className="font-bold">8.4%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Aave V3:</span>
                    <span className="font-bold">6.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Your Current:</span>
                    <span className="font-bold text-blue-600">3.1%</span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-gray-500 italic">Save $47,000/year with optimization</div>
            </div>

            {/* Portfolio Tracker */}
            <div className={`bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200 ${!isConnected ? 'opacity-75' : ''}`}>
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">DeFi Portfolio Tracker</h3>
              <p className="text-gray-600 mb-4">Real-time tracking of your crypto investments</p>
              <div className="bg-indigo-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-indigo-800 mb-2">Your Portfolio</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Value:</span>
                    <span className="font-bold">{isConnected ? `$${(parseFloat(balance) * 2000).toFixed(2)}` : 'Connect Wallet'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>24h Change:</span>
                    <span className="font-bold text-green-600">+8.7%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Yield APY:</span>
                    <span className="font-bold">6.4%</span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-gray-500 italic">Auto-syncs with your wallet</div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section id="tools" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              7 AI-Powered Investment Tools
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Professional-grade intelligence designed for serious investors and portfolio managers.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Tool 1: ML Success Predictor */}
            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">ML Success Predictor</h3>
              <p className="text-gray-600 mb-4">89% accuracy predicting asset performance</p>
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-blue-800 mb-2">Live Prediction</div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">MSFT (30 days)</span>
                  <span className="text-green-600 font-bold">+12.3% ↑</span>
                </div>
                <div className="text-xs text-gray-600 mt-1">Confidence: 89%</div>
              </div>
              <div className="text-xs text-gray-500 italic">Used by 87% of portfolio managers</div>
            </div>

            {/* Tool 2: Portfolio Optimizer */}
            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">⚖️</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Portfolio Optimizer</h3>
              <p className="text-gray-600 mb-4">Automatically balance risk vs. return</p>
              <div className="bg-green-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-green-800 mb-2">Optimization Result</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Expected Return:</span>
                    <span className="font-bold">+15.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Risk Level:</span>
                    <span className="font-bold">Moderate</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sharpe Ratio:</span>
                    <span className="font-bold">2.1</span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-gray-500 italic">+23% portfolio efficiency in 30 days</div>
            </div>

            {/* Tool 3: Market Trend Analyzer */}
            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Market Trend Analyzer</h3>
              <p className="text-gray-600 mb-4">Real-time sentiment and momentum analysis</p>
              <div className="bg-indigo-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-indigo-800 mb-2">Current Market Sentiment</div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Tech Sector</span>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">Bullish</span>
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-xs text-gray-500 italic">Real-time data from 50+ sources</div>
            </div>

            {/* Tool 4: Risk Assessment Engine */}
            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">🛡️</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Risk Assessment Engine</h3>
              <p className="text-gray-600 mb-4">AI-powered risk scoring and预警系统</p>
              <div className="bg-yellow-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-yellow-800 mb-2">Portfolio Risk Score</div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Overall Risk</span>
                  <div className="flex items-center">
                    <span className="text-yellow-600 font-bold mr-2">6.2/10</span>
                    <BarChart3 className="w-4 h-4 text-yellow-600" />
                  </div>
                </div>
                <div className="text-xs text-gray-600 mt-1">Within acceptable range</div>
              </div>
              <div className="text-xs text-gray-500 italic">Dynamic risk monitoring 24/7</div>
            </div>

            {/* Tool 5: Asset Allocation Engine */}
            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Asset Allocation Engine</h3>
              <p className="text-gray-600 mb-4">Intelligent allocation based on market conditions</p>
              <div className="bg-purple-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-purple-800 mb-2">Recommended Allocation</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Stocks:</span>
                    <span className="font-bold">60%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bonds:</span>
                    <span className="font-bold">25%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Alternatives:</span>
                    <span className="font-bold">15%</span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-gray-500 italic">Rebalanced automatically</div>
            </div>

            {/* Tool 6: Performance Tracker */}
            <div className="bg-white p-8 rounded-xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-200">
              <div className="text-4xl mb-4">📈</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Performance Tracker</h3>
              <p className="text-gray-600 mb-4">Track and compare portfolio performance</p>
              <div className="bg-green-50 rounded-lg p-4 mb-4">
                <div className="text-sm font-medium text-green-800 mb-2">YTD Performance</div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Your Portfolio</span>
                  <span className="text-green-600 font-bold">+18.7%</span>
                </div>
                <div className="text-xs text-gray-600 mt-1">Benchmark: +12.3% (S&P 500)</div>
              </div>
              <div className="text-xs text-gray-500 italic">Outperforming by 6.4%</div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
              How STOCKON Stacks Up
            </h2>
            <p className="text-xl text-gray-600">
              Institutional-grade intelligence at a fraction of the cost
            </p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left">Feature</th>
                    <th className="px-6 py-4 text-center">
                      <div className="font-bold text-lg">STOCKON</div>
                      <div className="text-xs opacity-90">AI-Powered</div>
                    </th>
                    <th className="px-6 py-4 text-center">Bloomberg Terminal</th>
                    <th className="px-6 py-4 text-center">Refinitiv Eikon</th>
                    <th className="px-6 py-4 text-center">Manual Analysis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr className="hover:bg-blue-50 transition">
                    <td className="px-6 py-4 font-medium">ML Predictions</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      <div className="text-xs text-gray-600 mt-1">89% accuracy</div>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr className="hover:bg-blue-50 transition">
                    <td className="px-6 py-4 font-medium">Portfolio Optimization</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      <div className="text-xs text-gray-600 mt-1">Auto</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="w-6 h-6 bg-yellow-500 rounded-full text-white text-sm flex items-center justify-center mx-auto">~</div>
                      <div className="text-xs text-gray-600 mt-1">Manual</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="w-6 h-6 bg-yellow-500 rounded-full text-white text-sm flex items-center justify-center mx-auto">~</div>
                      <div className="text-xs text-gray-600 mt-1">Manual</div>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr className="hover:bg-blue-50 transition">
                    <td className="px-6 py-4 font-medium">Real-Time Signals</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      <div className="text-xs text-gray-600 mt-1">Instant</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr className="hover:bg-blue-50 transition">
                    <td className="px-6 py-4 font-medium">Risk Assessment</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      <div className="text-xs text-gray-600 mt-1">AI-powered</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="w-6 h-6 bg-yellow-500 rounded-full text-white text-sm flex items-center justify-center mx-auto">~</div>
                      <div className="text-xs text-gray-600 mt-1">Basic</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="w-6 h-6 bg-yellow-500 rounded-full text-white text-sm flex items-center justify-center mx-auto">~</div>
                      <div className="text-xs text-gray-600 mt-1">Basic</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-xs text-gray-600">Manual</div>
                    </td>
                  </tr>
                  <tr className="hover:bg-purple-50 transition bg-purple-25">
                    <td className="px-6 py-4 font-medium">MetaMask Integration</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      <div className="text-xs text-purple-600 mt-1">Direct wallet connect</div>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr className="hover:bg-purple-50 transition bg-purple-25">
                    <td className="px-6 py-4 font-medium">Crypto Predictions</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      <div className="text-xs text-purple-600 mt-1">92% accuracy</div>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr className="hover:bg-purple-50 transition bg-purple-25">
                    <td className="px-6 py-4 font-medium">DeFi Yield Optimization</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      <div className="text-xs text-purple-600 mt-1">Auto-optimize</div>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                    <td className="px-6 py-4 text-center text-gray-400">✗</td>
                  </tr>
                  <tr className="hover:bg-blue-50 transition">
                    <td className="px-6 py-4 font-medium">Setup Time</td>
                    <td className="px-6 py-4 text-center">
                      <div className="font-bold text-green-600">5 minutes</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="font-bold text-gray-600">Days</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="font-bold text-gray-600">Days</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="font-bold text-gray-600">N/A</div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Outperform the Market?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join portfolio managers managing $500M+ in assets using STOCKON's AI-powered investment tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition">
              Start Free 14-Day Trial
            </button>
            <Link 
              to="/saas"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-600 transition"
            >
              Explore SaaS Pricing Tools →
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default InvestmentPage;