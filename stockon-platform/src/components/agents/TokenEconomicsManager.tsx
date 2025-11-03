import React, { useState, useEffect } from 'react';
import { 
  Coins, TrendingUp, Users, PieChart, BarChart3, DollarSign, 
  Target, Clock, AlertCircle, Settings, Download, RefreshCw,
  Zap, Shield, Award, ArrowUp, ArrowDown, Calculator
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TokenomicsData {
  tokenSymbol: string;
  tokenName: string;
  totalSupply: number;
  circulatingSupply: number;
  maxSupply?: number;
  inflationRate: number;
  burnRate: number;
  stakingRate: number;
  currentPrice: number;
  marketCap: number;
  volume24h: number;
  priceChange24h: number;
}

interface Distribution {
  category: string;
  amount: number;
  percentage: number;
  vestingPeriod: string;
  cliffPeriod?: string;
  color: string;
  description: string;
}

interface Utility {
  id: string;
  name: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  category: 'governance' | 'utility' | 'rewards' | 'deflationary';
  adoption: number; // percentage of tokens utilized
}

interface VestingSchedule {
  id: string;
  category: string;
  totalAmount: number;
  unlockedAmount: number;
  nextUnlock: string;
  monthlyRelease: number;
  lockupPeriod: string;
}

const TokenEconomicsManager: React.FC = () => {
  const [tokenomics, setTokenomics] = useState<TokenomicsData | null>(null);
  const [distribution, setDistribution] = useState<Distribution[]>([]);
  const [utilities, setUtilities] = useState<Utility[]>([]);
  const [vestingSchedules, setVestingSchedules] = useState<VestingSchedule[]>([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const mockTokenomics: TokenomicsData = {
      tokenSymbol: 'STOCKON',
      tokenName: 'StockOn Token',
      totalSupply: 1000000000,
      circulatingSupply: 750000000,
      maxSupply: 1000000000,
      inflationRate: 2.5,
      burnRate: 1.2,
      stakingRate: 4.8,
      currentPrice: 0.45,
      marketCap: 337500000,
      volume24h: 12450000,
      priceChange24h: 5.2
    };

    const mockDistribution: Distribution[] = [
      {
        category: 'Public Sale',
        amount: 300000000,
        percentage: 30,
        vestingPeriod: 'Immediate',
        color: '#3B82F6',
        description: 'Tokens available for public purchase'
      },
      {
        category: 'Team & Advisors',
        amount: 150000000,
        percentage: 15,
        vestingPeriod: '4 years',
        cliffPeriod: '1 year',
        color: '#8B5CF6',
        description: 'Locked for team and advisor incentives'
      },
      {
        category: 'Ecosystem Development',
        amount: 200000000,
        percentage: 20,
        vestingPeriod: '5 years',
        color: '#10B981',
        description: 'Platform development and partnerships'
      },
      {
        category: 'Liquidity & Reserves',
        amount: 100000000,
        percentage: 10,
        vestingPeriod: '2 years',
        color: '#F59E0B',
        description: 'Exchange listings and emergency reserves'
      },
      {
        category: 'Community Rewards',
        amount: 150000000,
        percentage: 15,
        vestingPeriod: 'Ongoing',
        color: '#EF4444',
        description: 'User rewards and incentive programs'
      },
      {
        category: 'Strategic Partners',
        amount: 100000000,
        percentage: 10,
        vestingPeriod: '3 years',
        cliffPeriod: '6 months',
        color: '#6B7280',
        description: 'Strategic business partnerships'
      }
    ];

    const mockUtilities: Utility[] = [
      {
        id: '1',
        name: 'Governance Voting',
        description: 'Vote on platform decisions and parameter changes',
        impact: 'high',
        category: 'governance',
        adoption: 65
      },
      {
        id: '2',
        name: 'Staking Rewards',
        description: 'Stake tokens to earn passive income and platform fees',
        impact: 'high',
        category: 'rewards',
        adoption: 42
      },
      {
        id: '3',
        name: 'Transaction Fees',
        description: 'Use tokens to pay for premium features and services',
        impact: 'medium',
        category: 'utility',
        adoption: 28
      },
      {
        id: '4',
        name: 'Liquidity Mining',
        description: 'Provide liquidity to earn additional token rewards',
        impact: 'medium',
        category: 'rewards',
        adoption: 18
      },
      {
        id: '5',
        name: 'Token Burning',
        description: 'Tokens burned from transaction fees reduce supply',
        impact: 'high',
        category: 'deflationary',
        adoption: 100
      }
    ];

    const mockVestingSchedules: VestingSchedule[] = [
      {
        id: '1',
        category: 'Team & Advisors',
        totalAmount: 150000000,
        unlockedAmount: 37500000,
        nextUnlock: '2025-12-01T00:00:00Z',
        monthlyRelease: 9375000,
        lockupPeriod: '4 years (1 year cliff)'
      },
      {
        id: '2',
        category: 'Strategic Partners',
        totalAmount: 100000000,
        unlockedAmount: 10000000,
        nextUnlock: '2026-01-15T00:00:00Z',
        monthlyRelease: 4166667,
        lockupPeriod: '3 years (6 months cliff)'
      },
      {
        id: '3',
        category: 'Ecosystem Development',
        totalAmount: 200000000,
        unlockedAmount: 0,
        nextUnlock: '2026-06-01T00:00:00Z',
        monthlyRelease: 8333333,
        lockupPeriod: '5 years (6 months cliff)'
      }
    ];

    setTokenomics(mockTokenomics);
    setDistribution(mockDistribution);
    setUtilities(mockUtilities);
    setVestingSchedules(mockVestingSchedules);
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toString();
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(num);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  const getUtilityIcon = (category: string) => {
    switch (category) {
      case 'governance': return <Users className="w-5 h-5 text-blue-600" />;
      case 'utility': return <Zap className="w-5 h-5 text-yellow-600" />;
      case 'rewards': return <Award className="w-5 h-5 text-green-600" />;
      case 'deflationary': return <ArrowDown className="w-5 h-5 text-red-600" />;
      default: return <Coins className="w-5 h-5 text-gray-600" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  if (!tokenomics) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Token Economics Manager</h1>
            <p className="text-gray-600 mt-2">Design and optimize tokenomics for sustainable growth</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing}
              variant="outline"
              className="flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
            <Button className="flex items-center">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <Button variant="outline" className="flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Configure
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Market Cap</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(tokenomics.marketCap)}</p>
                <div className="flex items-center mt-1 text-sm">
                  <ArrowUp className="w-4 h-4 mr-1 text-green-600" />
                  <span className="text-green-600">{tokenomics.priceChange24h}%</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-blue-100">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Token Price</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(tokenomics.currentPrice)}</p>
                <div className="flex items-center mt-1 text-sm">
                  <TrendingUp className="w-4 h-4 mr-1 text-green-600" />
                  <span className="text-green-600">24h High</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-green-100">
                <Coins className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Supply</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatNumber(tokenomics.totalSupply)}
                </p>
                <div className="flex items-center mt-1 text-sm">
                  <span className="text-gray-600">Max: {formatNumber(tokenomics.maxSupply || 0)}</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-purple-100">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Staking Rate</p>
                <p className="text-2xl font-bold text-orange-600">{tokenomics.stakingRate}%</p>
                <div className="flex items-center mt-1 text-sm">
                  <Shield className="w-4 h-4 mr-1 text-orange-600" />
                  <span className="text-orange-600">Locked</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-orange-100">
                <Target className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="utilities">Utilities</TabsTrigger>
          <TabsTrigger value="vesting">Vesting</TabsTrigger>
          <TabsTrigger value="simulation">Simulation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Supply Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Supply Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Circulating Supply</span>
                    <span className="font-semibold">
                      {formatNumber(tokenomics.circulatingSupply)} ({((tokenomics.circulatingSupply / tokenomics.totalSupply) * 100).toFixed(1)}%)
                    </span>
                  </div>
                  <Progress 
                    value={(tokenomics.circulatingSupply / tokenomics.totalSupply) * 100} 
                    className="h-3" 
                  />
                  
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-gray-600">Locked/Staked</span>
                    <span className="font-semibold">
                      {formatNumber(tokenomics.circulatingSupply * (tokenomics.stakingRate / 100))} ({tokenomics.stakingRate}%)
                    </span>
                  </div>
                  <Progress 
                    value={tokenomics.stakingRate} 
                    className="h-3" 
                  />
                  
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-gray-600">Available for Trading</span>
                    <span className="font-semibold">
                      {formatNumber(tokenomics.circulatingSupply * (1 - tokenomics.stakingRate / 100))} ({(100 - tokenomics.stakingRate).toFixed(1)}%)
                    </span>
                  </div>
                  <Progress 
                    value={100 - tokenomics.stakingRate} 
                    className="h-3" 
                  />
                </div>
              </CardContent>
            </Card>

            {/* Economic Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Economic Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Inflation Rate</span>
                    <span className="font-semibold text-red-600">{tokenomics.inflationRate}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Burn Rate</span>
                    <span className="font-semibold text-green-600">{tokenomics.burnRate}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Net Inflation</span>
                    <span className={`font-semibold ${(tokenomics.inflationRate - tokenomics.burnRate) >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {(tokenomics.inflationRate - tokenomics.burnRate).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">24h Volume</span>
                    <span className="font-semibold">{formatCurrency(tokenomics.volume24h)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Market Cap / TVL Ratio</span>
                    <span className="font-semibold">2.4x</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Token Utilities Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="w-5 h-5 mr-2" />
                Token Utilities Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {utilities.slice(0, 4).map((utility) => (
                  <div key={utility.id} className="border rounded-lg p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      {getUtilityIcon(utility.category)}
                      <h3 className="font-semibold">{utility.name}</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{utility.description}</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Adoption</span>
                        <span className="font-medium">{utility.adoption}%</span>
                      </div>
                      <Progress value={utility.adoption} className="h-2" />
                      <div className="text-xs text-gray-500">
                        <span className={getImpactColor(utility.impact)}>• {utility.impact} impact</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Token Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Distribution Chart Representation */}
                <div className="flex h-8 rounded-lg overflow-hidden">
                  {distribution.map((item, index) => (
                    <div
                      key={index}
                      style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                      className="flex items-center justify-center"
                      title={`${item.category}: ${item.percentage}%`}
                    >
                      <span className="text-white text-xs font-medium">
                        {item.percentage}%
                      </span>
                    </div>
                  ))}
                </div>

                {/* Distribution Details */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {distribution.map((item, index) => (
                    <div key={index} className="border rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: item.color }}
                          />
                          <h3 className="font-semibold text-lg">{item.category}</h3>
                        </div>
                        <Badge variant="outline">{item.percentage}%</Badge>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Amount:</span>
                          <span className="font-medium">{formatNumber(item.amount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Vesting:</span>
                          <span className="font-medium">{item.vestingPeriod}</span>
                        </div>
                        {item.cliffPeriod && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Cliff:</span>
                            <span className="font-medium">{item.cliffPeriod}</span>
                          </div>
                        )}
                        <div className="pt-2 border-t">
                          <p className="text-sm text-gray-600">{item.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="utilities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="w-5 h-5 mr-2" />
                Token Utility Functions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {utilities.map((utility) => (
                  <div key={utility.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          {getUtilityIcon(utility.category)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{utility.name}</h3>
                            <Badge variant="outline">{utility.category}</Badge>
                            <Badge className={
                              utility.impact === 'high' ? 'bg-green-100 text-green-800' :
                              utility.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }>
                              {utility.impact.toUpperCase()} IMPACT
                            </Badge>
                          </div>
                          <p className="text-gray-700 mb-3">{utility.description}</p>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Current Adoption</span>
                              <span className="font-medium">{utility.adoption}%</span>
                            </div>
                            <Progress value={utility.adoption} className="h-2" />
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vesting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Vesting Schedules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {vestingSchedules.map((schedule) => (
                  <div key={schedule.id} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-lg">{schedule.category}</h3>
                      <Badge variant="outline">{schedule.lockupPeriod}</Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div>
                        <span className="text-sm text-gray-600">Total Amount</span>
                        <div className="font-semibold">{formatNumber(schedule.totalAmount)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Unlocked</span>
                        <div className="font-semibold text-green-600">{formatNumber(schedule.unlockedAmount)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Locked</span>
                        <div className="font-semibold text-red-600">
                          {formatNumber(schedule.totalAmount - schedule.unlockedAmount)}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Next Unlock</span>
                        <div className="font-semibold">{new Date(schedule.nextUnlock).toLocaleDateString()}</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Unlocking Progress</span>
                        <span>{((schedule.unlockedAmount / schedule.totalAmount) * 100).toFixed(1)}%</span>
                      </div>
                      <Progress 
                        value={(schedule.unlockedAmount / schedule.totalAmount) * 100} 
                        className="h-3" 
                      />
                      <div className="text-sm text-gray-600">
                        Monthly release: {formatNumber(schedule.monthlyRelease)} tokens
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="simulation" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calculator className="w-5 h-5 mr-2" />
                  Token Calculator
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Investment Amount (USD)
                    </label>
                    <input
                      type="number"
                      defaultValue="1000"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      placeholder="Enter amount"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expected Price (6 months)
                    </label>
                    <input
                      type="number"
                      defaultValue="0.75"
                      step="0.01"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      placeholder="Expected price"
                    />
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Tokens received:</span>
                        <span className="font-medium">2,222.22</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Potential value:</span>
                        <span className="font-medium">$1,666.67</span>
                      </div>
                      <div className="flex justify-between text-green-600 font-semibold">
                        <span>Potential gain:</span>
                        <span>66.67%</span>
                      </div>
                    </div>
                  </div>
                  <Button className="w-full">
                    Calculate Returns
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Economic Projections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">6 Month Projection</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Expected Price:</span>
                        <span className="font-medium">$0.75</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Projected Market Cap:</span>
                        <span className="font-medium">$562.5M</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Staking Rate:</span>
                        <span className="font-medium">6.2%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">12 Month Projection</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Expected Price:</span>
                        <span className="font-medium">$1.20</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Projected Market Cap:</span>
                        <span className="font-medium">$900M</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Staking Rate:</span>
                        <span className="font-medium">8.5%</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-600 mt-4">
                    <AlertCircle className="w-4 h-4 inline mr-1" />
                    Projections are based on current trends and market conditions. Actual results may vary.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TokenEconomicsManager;