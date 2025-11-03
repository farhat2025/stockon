import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Star, TrendingUp, Users, DollarSign, Shield, 
  CheckCircle, AlertTriangle, Award, Clock, Globe, Lock,
  ThumbsUp, ThumbsDown, ChevronRight, ExternalLink,
  Zap, Target, BarChart3, PieChart, Calendar,
  MessageSquare, Book, Video, HelpCircle, Mail
} from 'lucide-react';

// Investment-focused Agent Detail Page Component
interface AgentDetailPageProps {
  agentId?: number;
  onBack?: () => void;
}

interface AgentData {
  id: number;
  name: string;
  category: string;
  status: 'live' | 'beta' | 'development';
  launchDate: string;
  version: string;
  rating: number;
  reviewCount: number;
  activeUsers: number;
  description: string;
  features: string[];
  techStack: string[];
  metrics: {
    monthlyRevenue: number;
    revenueChange: number;
    activeUsers: number;
    userGrowth: number;
    tokenPrice: number;
    priceChange: number;
    marketCap: number;
    performanceScore: number;
  };
  risk: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
  };
  tokenomics: {
    totalSupply: number;
    circulatingSupply: number;
    distribution: {
      founders: { amount: number; percentage: number; vesting: string };
      investors: { amount: number; percentage: number; status: string };
      developers: { amount: number; percentage: number; vesting: string };
      platform: { amount: number; percentage: number; status: string };
    };
    profitSplit: {
      founders: number;
      investors: number;
      developers: number;
      platform: number;
    };
  };
  team: {
    founder: {
      username: string;
      verified: boolean;
      previousExperience: string;
      linkedin: string;
      rating: number;
      completedProjects: number;
    };
    leadDeveloper: {
      username: string;
      verified: boolean;
      experience: string;
      successRate: number;
      specialization: string;
    };
  };
  development: {
    milestones: Array<{
      id: number;
      title: string;
      status: 'completed' | 'in-progress' | 'pending';
      week: string;
      completed: boolean;
    }>;
  };
  governance: {
    activeProposals: Array<{
      id: string;
      title: string;
      description: string;
      votes: { yes: number; no: number; abstain: number };
      endsIn: string;
      userVote?: 'yes' | 'no' | 'abstain';
    }>;
    pastDecisions: Array<{
      date: string;
      decision: string;
      status: 'implemented';
    }>;
  };
  security: {
    auditReport: {
      auditor: string;
      date: string;
      status: 'passed';
      vulnerabilities: 'none' | 'minor' | 'critical';
    };
    compliance: {
      sec: boolean;
      aml: boolean;
      gdpr: boolean;
      soc2: boolean;
    };
    insurance: {
      coverage: string;
      provider: string;
    };
  };
}

const AgentDetailPage: React.FC<AgentDetailPageProps> = ({ agentId = 107, onBack }) => {
  const [agent, setAgent] = useState<AgentData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [investmentAmount, setInvestmentAmount] = useState(1000);
  const [showInvestModal, setShowInvestModal] = useState(false);

  // Mock data for Crypto Trading Agent
  useEffect(() => {
    const mockAgentData: AgentData = {
      id: 107,
      name: "Crypto Trading Agent",
      category: "Finance & Fintech",
      status: "live",
      launchDate: "Aug 2024",
      version: "2.1.3",
      rating: 4.8,
      reviewCount: 1247,
      activeUsers: 1247,
      description: "Automated cryptocurrency trading bot that uses AI to analyze market trends and execute trades 24/7 with advanced risk management.",
      features: [
        "Analyze market trends across 50+ trading pairs",
        "Execute trades 24/7 with sub-second execution",
        "Manage risk with dynamic stop-loss orders",
        "Auto-rebalance portfolio based on market conditions",
        "Generate detailed performance reports"
      ],
      techStack: ["Python", "TensorFlow", "Binance API", "Web3", "PostgreSQL"],
      metrics: {
        monthlyRevenue: 12450,
        revenueChange: 15,
        activeUsers: 1247,
        userGrowth: 8,
        tokenPrice: 2.45,
        priceChange: 12,
        marketCap: 2450000,
        performanceScore: 90
      },
      risk: {
        level: "medium",
        factors: ["Market volatility", "Regulatory changes", "Technology dependencies"]
      },
      tokenomics: {
        totalSupply: 1000000,
        circulatingSupply: 750000,
        distribution: {
          founders: { amount: 500000, percentage: 50, vesting: "2 years (25% released, 75% locked)" },
          investors: { amount: 300000, percentage: 30, status: "Fully tradeable" },
          developers: { amount: 150000, percentage: 15, vesting: "1 year (50% released, 50% locked)" },
          platform: { amount: 50000, percentage: 5, status: "Locked in treasury" }
        },
        profitSplit: {
          founders: 50,
          investors: 30,
          developers: 15,
          platform: 5
        }
      },
      team: {
        founder: {
          username: "@cryptofounder",
          verified: true,
          previousExperience: "Founded CryptoAnalytics (acquired 2022)",
          linkedin: "linkedin.com/in/cryptofounder",
          rating: 4.9,
          completedProjects: 8
        },
        leadDeveloper: {
          username: "@blockchain_marcus",
          verified: true,
          experience: "9 completed bounties on STOCKON",
          successRate: 94,
          specialization: "Python, ML, Trading Algorithms"
        }
      },
      development: {
        milestones: [
          { id: 1, title: "Core Trading Engine", status: "completed", week: "Weeks 1-4", completed: true },
          { id: 2, title: "Risk Management", status: "completed", week: "Weeks 5-6", completed: true },
          { id: 3, title: "User Dashboard", status: "completed", week: "Weeks 7-8", completed: true },
          { id: 4, title: "Multi-Exchange Support", status: "completed", week: "Weeks 9-10", completed: true },
          { id: 5, title: "Final QA & Launch", status: "completed", week: "Week 11-12", completed: true }
        ]
      },
      governance: {
        activeProposals: [
          {
            id: "prop-001",
            title: "Add DeFi staking feature?",
            description: "Integrate staking functionality to allow users to earn additional rewards",
            votes: { yes: 72, no: 28, abstain: 0 },
            endsIn: "2 days 14 hours"
          }
        ],
        pastDecisions: [
          { date: "Dec 2024", decision: "Reduced trading fees from 2% to 1.5%", status: "implemented" },
          { date: "Nov 2024", decision: "Added support for Ethereum trading", status: "implemented" },
          { date: "Oct 2024", decision: "Increased stop-loss threshold to 5%", status: "implemented" }
        ]
      },
      security: {
        auditReport: {
          auditor: "OpenZeppelin",
          date: "Dec 2024",
          status: "passed",
          vulnerabilities: "none"
        },
        compliance: {
          sec: true,
          aml: true,
          gdpr: true,
          soc2: true
        },
        insurance: {
          coverage: "$1M",
          provider: "Nexus Mutual"
        }
      }
    };
    
    setAgent(mockAgentData);
  }, [agentId]);

  if (!agent) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  const calculateInvestmentReturns = (amount: number) => {
    const tokens = amount / agent.metrics.tokenPrice;
    const ownershipPercent = (tokens / agent.tokenomics.totalSupply) * 100;
    const monthlyIncome = (agent.metrics.monthlyRevenue * agent.tokenomics.profitSplit.investors / 100) * (ownershipPercent / 100);
    const annualYield = (monthlyIncome * 12 / amount) * 100;
    const paybackPeriod = amount / monthlyIncome;
    
    return {
      tokens: Math.round(tokens),
      ownershipPercent: ownershipPercent.toFixed(3),
      monthlyIncome: monthlyIncome.toFixed(2),
      annualYield: annualYield.toFixed(1),
      paybackPeriod: paybackPeriod.toFixed(1)
    };
  };

  const returns = calculateInvestmentReturns(investmentAmount);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm sticky top-0 z-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button 
                onClick={onBack || (() => window.history.back())} 
                className="flex items-center text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Main Page
              </button>
            </div>
            <div className="flex items-center space-x-4">
              <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all">
                Connect Wallet
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Agent Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-lg flex items-center justify-center">
                  <Zap className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold">{agent.name} (#{agent.id})</h1>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-sm font-medium">
                      Status: 🟢 {agent.status.toUpperCase()}
                    </span>
                    <span className="text-blue-100">
                      {agent.category} | Launched: {agent.launchDate} | Version: {agent.version}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 text-lg">
                <div className="flex items-center">
                  <Star className="w-5 h-5 text-yellow-400 mr-1" />
                  <span>{agent.rating}/5 ({agent.reviewCount.toLocaleString()} reviews)</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-1" />
                  <span>{agent.activeUsers.toLocaleString()} active users</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {['overview', 'performance', 'team', 'tokenomics', 'governance', 'docs'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {activeTab === 'overview' && (
              <>
                {/* What This Agent Does */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-xl font-bold mb-4">💡 What This Agent Does</h3>
                  <p className="text-gray-700 mb-6">{agent.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {agent.features.map((feature, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 pt-6 border-t">
                    <h4 className="font-medium text-gray-900 mb-2">Built with:</h4>
                    <div className="flex flex-wrap gap-2">
                      {agent.techStack.map((tech, index) => (
                        <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Performance Dashboard */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-xl font-bold mb-6">📊 Live Performance Dashboard</h3>
                  
                  {/* Mock Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Revenue Trend (Last 90 Days)</h4>
                      <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-500 rounded flex items-end justify-center">
                        <div className="text-white text-center">
                          <div className="text-2xl font-bold">${agent.metrics.monthlyRevenue.toLocaleString()}</div>
                          <div className="text-sm">▲ +{agent.metrics.revenueChange}%</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">User Growth</h4>
                      <div className="h-32 bg-gradient-to-r from-green-500 to-blue-500 rounded flex items-end justify-center">
                        <div className="text-white text-center">
                          <div className="text-2xl font-bold">{agent.activeUsers.toLocaleString()}</div>
                          <div className="text-sm">▲ +{agent.metrics.userGrowth}%</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Performance Breakdown */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {(99.9).toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Uptime</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {(agent.metrics.performanceScore || 90)}/100
                      </div>
                      <div className="text-sm text-gray-600">Performance Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">245ms</div>
                      <div className="text-sm text-gray-600">Avg Response</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">4.8/5</div>
                      <div className="text-sm text-gray-600">User Rating</div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'performance' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold mb-6">📈 Detailed Performance Metrics</h3>
                <div className="text-center text-gray-500 py-12">
                  Detailed performance analytics coming soon...
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold mb-6">👥 Team & Development</h3>
                
                {/* Team Members */}
                <div className="space-y-6">
                  <div className="border rounded-lg p-6">
                    <h4 className="font-bold text-lg mb-4">Founder</h4>
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{agent.team.founder.username}</span>
                          {agent.team.founder.verified && (
                            <CheckCircle className="w-5 h-5 text-blue-500" />
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mt-1">
                          Previous: {agent.team.founder.previousExperience}
                        </p>
                        <p className="text-gray-600 text-sm">
                          LinkedIn: {agent.team.founder.linkedin}
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className="text-sm">Rating: {agent.team.founder.rating}/5</span>
                          <span className="text-sm">Projects: {agent.team.founder.completedProjects}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-6">
                    <h4 className="font-bold text-lg mb-4">Lead Developer</h4>
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <Award className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{agent.team.leadDeveloper.username}</span>
                          {agent.team.leadDeveloper.verified && (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mt-1">
                          Experience: {agent.team.leadDeveloper.experience}
                        </p>
                        <p className="text-gray-600 text-sm">
                          Specialization: {agent.team.leadDeveloper.specialization}
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className="text-sm">Success Rate: {agent.team.leadDeveloper.successRate}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Development Timeline */}
                <div className="mt-8">
                  <h4 className="font-bold text-lg mb-4">Development Timeline</h4>
                  <div className="space-y-3">
                    {agent.development.milestones.map((milestone) => (
                      <div key={milestone.id} className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${
                          milestone.completed ? 'bg-green-500' : 'bg-gray-300'
                        }`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{milestone.title}</span>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm text-gray-600">{milestone.week}</span>
                              {milestone.completed && (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'tokenomics' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold mb-6">🪙 Tokenomics (Powered by Agent #17)</h3>
                
                {/* Basic Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8 p-6 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {agent.tokenomics.totalSupply.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Total Supply</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {agent.tokenomics.circulatingSupply.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Circulating Supply</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      ${agent.metrics.marketCap.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Market Cap</div>
                  </div>
                </div>

                {/* Token Distribution */}
                <div className="mb-8">
                  <h4 className="font-bold text-lg mb-4">Token Distribution</h4>
                  <div className="space-y-4">
                    {Object.entries(agent.tokenomics.distribution).map(([key, data]) => (
                      <div key={key} className="flex items-center space-x-4">
                        <div className="w-32 text-sm font-medium">
                          {key.charAt(0).toUpperCase() + key.slice(1)}:
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-4">
                              <div 
                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-4 rounded-full"
                                style={{ width: `${data.percentage}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">
                              {data.amount.toLocaleString()} ({data.percentage}%)
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 mt-1">
                            {'vesting' in data ? data.vesting : data.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Profit Distribution */}
                <div className="mb-8">
                  <h4 className="font-bold text-lg mb-4">
                    Profit Distribution (Per $1,000 monthly revenue)
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(agent.tokenomics.profitSplit).map(([key, percentage]) => (
                      <div key={key} className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-lg font-bold">${percentage * 10}</div>
                        <div className="text-sm text-gray-600">
                          {key.charAt(0).toUpperCase() + key.slice(1)} ({percentage}%)
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Investment Calculator */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                  <h4 className="font-bold text-lg mb-4">💰 Investment Calculator</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Investment Amount (USD)
                      </label>
                      <input
                        type="number"
                        value={investmentAmount}
                        onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        placeholder="Enter amount"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm">
                        <span className="font-medium">You will receive:</span>
                      </div>
                      <div className="text-lg font-bold">{returns.tokens} tokens</div>
                      <div className="text-sm text-gray-600">
                        {returns.ownershipPercent}% ownership
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t">
                    <h5 className="font-medium mb-3">Estimated Returns:</h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">
                          ${returns.monthlyIncome}
                        </div>
                        <div className="text-sm text-gray-600">Monthly Income</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">
                          {returns.annualYield}%
                        </div>
                        <div className="text-sm text-gray-600">Annual Yield</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">
                          ~{returns.paybackPeriod} months
                        </div>
                        <div className="text-sm text-gray-600">Payback Period</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Disclaimer: Estimates based on current performance. Past performance is not indicative of future results.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'governance' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold mb-6">⚖️ Governance (DAO Decision Engine #4)</h3>
                
                <div className="mb-8">
                  <h4 className="font-medium text-gray-900 mb-4">
                    Token holders can vote on:
                  </h4>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Trading strategy adjustments</li>
                    <li>• Fee structure changes</li>
                    <li>• Supported exchanges/trading pairs</li>
                    <li>• Development roadmap priorities</li>
                  </ul>
                </div>

                {/* Active Proposals */}
                <div className="mb-8">
                  <h4 className="font-bold text-lg mb-4">🗳️ Active Vote</h4>
                  {agent.governance.activeProposals.map((proposal) => (
                    <div key={proposal.id} className="border rounded-lg p-6">
                      <h5 className="font-bold text-lg mb-2">
                        Proposal: {proposal.title}
                      </h5>
                      <p className="text-gray-600 mb-4">{proposal.description}</p>
                      
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <span>Yes: {proposal.votes.yes}%</span>
                          <span>No: {proposal.votes.no}%</span>
                          <span>Abstain: {proposal.votes.abstain}%</span>
                        </div>
                        <div className="flex h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-green-500"
                            style={{ width: `${proposal.votes.yes}%` }}
                          />
                          <div 
                            className="bg-red-500"
                            style={{ width: `${proposal.votes.no}%` }}
                          />
                          <div 
                            className="bg-gray-400"
                            style={{ width: `${proposal.votes.abstain}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          Ends in: {proposal.endsIn}
                        </span>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                          Cast Your Vote
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Past Decisions */}
                <div>
                  <h4 className="font-bold text-lg mb-4">Past Decisions</h4>
                  <div className="space-y-3">
                    {agent.governance.pastDecisions.map((decision, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                          <span className="font-medium">{decision.date}:</span>
                          <span className="ml-2">{decision.decision}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span className="text-sm text-green-600">✅ Implemented</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'docs' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold mb-6">📚 Documentation & Support</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <Book className="w-5 h-5" />
                    <span>User Guide</span>
                  </button>
                  <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <Globe className="w-5 h-5" />
                    <span>API Documentation</span>
                  </button>
                  <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <MessageSquare className="w-5 h-5" />
                    <span>Discord Community</span>
                  </button>
                  <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <Video className="w-5 h-5" />
                    <span>Tutorial Videos</span>
                  </button>
                  <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <HelpCircle className="w-5 h-5" />
                    <span>FAQ</span>
                  </button>
                  <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <Mail className="w-5 h-5" />
                    <span>Contact Support</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold mb-4">Key Metrics (Last 30 Days)</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Monthly Revenue</span>
                  <div className="text-right">
                    <div className="font-bold">${agent.metrics.monthlyRevenue.toLocaleString()}</div>
                    <div className="text-sm text-green-600">▲ +{agent.metrics.revenueChange}%</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Active Users</span>
                  <div className="text-right">
                    <div className="font-bold">{agent.activeUsers.toLocaleString()}</div>
                    <div className="text-sm text-green-600">▲ +{agent.metrics.userGrowth}%</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Token Price</span>
                  <div className="text-right">
                    <div className="font-bold">${agent.metrics.tokenPrice}</div>
                    <div className="text-sm text-green-600">▲ +{agent.metrics.priceChange}%</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Market Cap</span>
                  <div className="text-right">
                    <div className="font-bold">${agent.metrics.marketCap.toLocaleString()}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Risk Level</span>
                  <div className="text-right">
                    <div className="font-bold">
                      🟡 {agent.risk.level.toUpperCase()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Performance Score</span>
                  <div className="text-right">
                    <div className="font-bold">
                      {agent.metrics.performanceScore}/100
                    </div>
                    <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                        style={{ width: `${agent.metrics.performanceScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Investment Panel */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold mb-4">💰 Investment</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min: 100 tokens (${(100 * agent.metrics.tokenPrice).toFixed(0)} USD)
                  </label>
                  <input
                    type="number"
                    value={investmentAmount}
                    onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Enter amount"
                  />
                </div>
                <button 
                  onClick={() => setShowInvestModal(true)}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
                >
                  Buy Tokens
                </button>
                <button className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-medium">
                  Try Demo
                </button>
              </div>
            </div>

            {/* Security & Compliance */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold mb-4">🔒 Security & Compliance</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Smart Contract Audit</span>
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Passed</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">SEC Compliance</span>
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Approved</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Insurance Coverage</span>
                  <span className="text-sm font-medium">{agent.security.insurance.coverage}</span>
                </div>
              </div>
            </div>

            {/* User Reviews */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold mb-4">⭐ User Reviews ({agent.reviewCount})</h3>
              <div className="space-y-4">
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-sm font-medium">@trader_john</span>
                    <span className="text-xs text-gray-500">Jan 12, 2025</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">
                    "Made 15% returns in my first month. The AI is impressive at identifying trends. Only wish it supported more exchanges."
                  </p>
                  <div className="flex items-center space-x-4">
                    <button className="flex items-center space-x-1 text-xs text-gray-500">
                      <ThumbsUp className="w-3 h-3" />
                      <span>Helpful (24)</span>
                    </button>
                    <button className="flex items-center space-x-1 text-xs text-gray-500">
                      <ThumbsDown className="w-3 h-3" />
                      <span>(2)</span>
                    </button>
                  </div>
                </div>
                
                <div className="border-b pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(4)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                      <Star className="w-4 h-4 text-gray-300" />
                    </div>
                    <span className="text-sm font-medium">@crypto_sarah</span>
                    <span className="text-xs text-gray-500">Jan 10, 2025</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">
                    "Great bot overall. UI could be more intuitive for beginners but the results speak for themselves."
                  </p>
                  <div className="flex items-center space-x-4">
                    <button className="flex items-center space-x-1 text-xs text-gray-500">
                      <ThumbsUp className="w-3 h-3" />
                      <span>Helpful (18)</span>
                    </button>
                    <button className="flex items-center space-x-1 text-xs text-gray-500">
                      <ThumbsDown className="w-3 h-3" />
                      <span>(1)</span>
                    </button>
                  </div>
                </div>
              </div>
              
              <button className="w-full mt-4 text-blue-600 text-sm font-medium hover:text-blue-700">
                Load More Reviews...
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Investment Confirmation Modal */}
      {showInvestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Confirm Investment</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">You are about to invest in:</p>
                <p className="font-medium">🤖 {agent.name} (#{agent.id})</p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>Investment Amount:</span>
                  <span className="font-medium">${investmentAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tokens:</span>
                  <span className="font-medium">{returns.tokens} STOCKON</span>
                </div>
                <div className="flex justify-between">
                  <span>Ownership:</span>
                  <span className="font-medium">{returns.ownershipPercent}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Est. Monthly Income:</span>
                  <span className="font-medium">${returns.monthlyIncome}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transaction Fee:</span>
                  <span className="font-medium">$2.50 (0.25%)</span>
                </div>
                <div className="flex justify-between font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>${(investmentAmount + 2.50).toFixed(2)}</span>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                <p className="text-sm text-yellow-800">
                  ⚠️ RISK DISCLOSURE: Cryptocurrency investments carry risk. This agent has been rated as MEDIUM RISK. You could lose some or all of your investment.
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowInvestModal(false)}
                  className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                  Confirm Investment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDetailPage;