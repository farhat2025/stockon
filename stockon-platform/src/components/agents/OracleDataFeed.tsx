import React, { useState, useEffect } from 'react';
import { 
  Activity, Database, Globe, Zap, RefreshCw, AlertTriangle, 
  CheckCircle, XCircle, Clock, TrendingUp, TrendingDown,
  Eye, Settings, Download, Upload, Wifi, WifiOff
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DataFeed {
  id: string;
  name: string;
  type: 'price' | 'volume' | 'liquidity' | 'market_cap' | 'volume_change';
  symbol: string;
  source: string;
  lastUpdate: string;
  value: number;
  change24h: number;
  changePercent: number;
  status: 'active' | 'inactive' | 'error' | 'syncing';
  confidence: number; // 0-100
  updateFrequency: number; // seconds
  contractAddress?: string;
  decimals: number;
}

interface OracleNode {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'syncing' | 'error';
  location: string;
  responseTime: number; // ms
  uptime: number; // percentage
  lastHeartbeat: string;
  version: string;
  supportedFeeds: string[];
  stakeAmount: number;
  reputation: number;
}

interface NetworkStats {
  totalNodes: number;
  activeNodes: number;
  totalFeeds: number;
  activeFeeds: number;
  avgResponseTime: number;
  networkUptime: number;
  dataIntegrity: number;
  lastUpdate: string;
}

interface AggregatedData {
  symbol: string;
  oraclePrice: number;
  price24hAgo: number;
  priceChange: number;
  priceChangePercent: number;
  volume24h: number;
  volumeChange: number;
  marketCap: number;
  lastUpdate: string;
  confidence: number;
  nodeCount: number;
  dataSources: string[];
}

const OracleDataFeed: React.FC = () => {
  const [dataFeeds, setDataFeeds] = useState<DataFeed[]>([]);
  const [oracleNodes, setOracleNodes] = useState<OracleNode[]>([]);
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [aggregatedData, setAggregatedData] = useState<AggregatedData[]>([]);
  const [selectedTab, setSelectedTab] = useState('feeds');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const mockDataFeeds: DataFeed[] = [
      {
        id: '1',
        name: 'BTC/USD Price Feed',
        type: 'price',
        symbol: 'BTC/USD',
        source: 'Chainlink',
        lastUpdate: '2025-11-03T11:45:00Z',
        value: 67543.21,
        change24h: 1234.56,
        changePercent: 1.86,
        status: 'active',
        confidence: 98,
        updateFrequency: 30,
        contractAddress: '0x1234567890123456789012345678901234567890',
        decimals: 8
      },
      {
        id: '2',
        name: 'ETH/USD Price Feed',
        type: 'price',
        symbol: 'ETH/USD',
        source: 'Band Protocol',
        lastUpdate: '2025-11-03T11:45:00Z',
        value: 3245.67,
        change24h: -89.12,
        changePercent: -2.67,
        status: 'active',
        confidence: 96,
        updateFrequency: 30,
        contractAddress: '0x2345678901234567890123456789012345678901',
        decimals: 8
      },
      {
        id: '3',
        name: 'USDC/USD Price Feed',
        type: 'price',
        symbol: 'USDC/USD',
        source: 'Tellor',
        lastUpdate: '2025-11-03T11:44:30Z',
        value: 1.0001,
        change24h: 0.0001,
        changePercent: 0.01,
        status: 'active',
        confidence: 94,
        updateFrequency: 60,
        contractAddress: '0x3456789012345678901234567890123456789012',
        decimals: 6
      },
      {
        id: '4',
        name: 'BTC/ETH Liquidity',
        type: 'liquidity',
        symbol: 'BTC/ETH',
        source: 'Uniswap V3',
        lastUpdate: '2025-11-03T11:44:15Z',
        value: 20.85,
        change24h: 0.45,
        changePercent: 2.21,
        status: 'syncing',
        confidence: 89,
        updateFrequency: 120
      }
    ];

    const mockOracleNodes: OracleNode[] = [
      {
        id: '1',
        name: 'Oracle-Node-01',
        status: 'online',
        location: 'New York, USA',
        responseTime: 145,
        uptime: 99.8,
        lastHeartbeat: '2025-11-03T11:44:45Z',
        version: 'v2.1.3',
        supportedFeeds: ['BTC/USD', 'ETH/USD', 'USDC/USD'],
        stakeAmount: 100000,
        reputation: 95
      },
      {
        id: '2',
        name: 'Oracle-Node-02',
        status: 'online',
        location: 'London, UK',
        responseTime: 178,
        uptime: 99.5,
        lastHeartbeat: '2025-11-03T11:44:30Z',
        version: 'v2.1.3',
        supportedFeeds: ['BTC/USD', 'ETH/USD'],
        stakeAmount: 150000,
        reputation: 92
      },
      {
        id: '3',
        name: 'Oracle-Node-03',
        status: 'syncing',
        location: 'Tokyo, Japan',
        responseTime: 234,
        uptime: 97.2,
        lastHeartbeat: '2025-11-03T11:43:15Z',
        version: 'v2.1.2',
        supportedFeeds: ['ETH/USD', 'USDC/USD'],
        stakeAmount: 75000,
        reputation: 88
      }
    ];

    const mockNetworkStats: NetworkStats = {
      totalNodes: 127,
      activeNodes: 124,
      totalFeeds: 89,
      activeFeeds: 87,
      avgResponseTime: 167,
      networkUptime: 99.7,
      dataIntegrity: 99.9,
      lastUpdate: '2025-11-03T11:45:00Z'
    };

    const mockAggregatedData: AggregatedData[] = [
      {
        symbol: 'BTC/USD',
        oraclePrice: 67543.21,
        price24hAgo: 66308.65,
        priceChange: 1234.56,
        priceChangePercent: 1.86,
        volume24h: 12345678900,
        volumeChange: 8.5,
        marketCap: 1345678900000,
        lastUpdate: '2025-11-03T11:45:00Z',
        confidence: 98,
        nodeCount: 45,
        dataSources: ['Chainlink', 'Band Protocol', 'API3']
      },
      {
        symbol: 'ETH/USD',
        oraclePrice: 3245.67,
        price24hAgo: 3334.79,
        priceChange: -89.12,
        priceChangePercent: -2.67,
        volume24h: 8765432100,
        volumeChange: -3.2,
        marketCap: 390456789000,
        lastUpdate: '2025-11-03T11:45:00Z',
        confidence: 96,
        nodeCount: 42,
        dataSources: ['Band Protocol', 'Tellor', 'Uniswap']
      }
    ];

    setDataFeeds(mockDataFeeds);
    setOracleNodes(mockOracleNodes);
    setNetworkStats(mockNetworkStats);
    setAggregatedData(mockAggregatedData);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'online': case 'completed':
        return 'bg-green-100 text-green-800';
      case 'syncing': case 'inactive': case 'offline':
        return 'bg-yellow-100 text-yellow-800';
      case 'error': case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Oracle Data Feed</h1>
            <p className="text-gray-600 mt-2">Real-time data feeds and oracle network monitoring</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Auto-refresh:</span>
              <Button
                variant={autoRefresh ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
              >
                {autoRefresh ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              </Button>
            </div>
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing}
              variant="outline"
              className="flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button className="flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Configure
            </Button>
          </div>
        </div>
      </div>

      {/* Network Stats */}
      {networkStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Nodes</p>
                  <p className="text-2xl font-bold text-green-600">
                    {networkStats.activeNodes}/{networkStats.totalNodes}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-green-100">
                  <Database className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Feeds</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {networkStats.activeFeeds}/{networkStats.totalFeeds}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-blue-100">
                  <Activity className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Response</p>
                  <p className="text-2xl font-bold text-purple-600">{networkStats.avgResponseTime}ms</p>
                </div>
                <div className="p-3 rounded-full bg-purple-100">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Network Uptime</p>
                  <p className="text-2xl font-bold text-orange-600">{networkStats.networkUptime}%</p>
                </div>
                <div className="p-3 rounded-full bg-orange-100">
                  <Globe className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="feeds">Data Feeds</TabsTrigger>
          <TabsTrigger value="nodes">Oracle Nodes</TabsTrigger>
          <TabsTrigger value="aggregated">Aggregated Data</TabsTrigger>
          <TabsTrigger value="monitoring">Network Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="feeds" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Active Data Feeds
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {dataFeeds.map((feed) => (
                  <div key={feed.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <TrendingUp className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{feed.name}</h3>
                            <Badge className={getStatusColor(feed.status)}>
                              {feed.status.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{feed.source}</Badge>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                            <div>
                              <span className="text-sm text-gray-600">Current Value:</span>
                              <div className="text-xl font-bold">
                                {feed.type === 'price' && '$'}{formatNumber(feed.value)}
                              </div>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">24h Change:</span>
                              <div className={`text-xl font-bold flex items-center ${getChangeColor(feed.changePercent)}`}>
                                {feed.changePercent >= 0 ? 
                                  <TrendingUp className="w-4 h-4 mr-1" /> : 
                                  <TrendingDown className="w-4 h-4 mr-1" />
                                }
                                {Math.abs(feed.changePercent).toFixed(2)}%
                              </div>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">Confidence:</span>
                              <div className="text-xl font-bold text-green-600">{feed.confidence}%</div>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">Update Freq:</span>
                              <div className="text-xl font-bold">{feed.updateFrequency}s</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-6 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>Last update: {new Date(feed.lastUpdate).toLocaleTimeString()}</span>
                            </div>
                            {feed.contractAddress && (
                              <div>
                                <span>Contract: {feed.contractAddress.slice(0, 10)}...{feed.contractAddress.slice(-8)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-1" />
                          Export
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nodes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="w-5 h-5 mr-2" />
                Oracle Network Nodes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {oracleNodes.map((node) => (
                  <div key={node.id} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-lg ${
                          node.status === 'online' ? 'bg-green-100' :
                          node.status === 'syncing' ? 'bg-yellow-100' : 'bg-red-100'
                        }`}>
                          {node.status === 'online' ? 
                            <CheckCircle className="w-6 h-6 text-green-600" /> :
                            node.status === 'syncing' ?
                            <Clock className="w-6 h-6 text-yellow-600" /> :
                            <XCircle className="w-6 h-6 text-red-600" />
                          }
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{node.name}</h3>
                            <Badge className={getStatusColor(node.status)}>
                              {node.status.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{node.location}</Badge>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                            <div>
                              <span className="text-sm text-gray-600">Response Time:</span>
                              <div className="text-xl font-bold">{node.responseTime}ms</div>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">Uptime:</span>
                              <div className="text-xl font-bold text-green-600">{node.uptime}%</div>
                            </div>
                            <div>
                              <span className="text-sm text-gray-600">Reputation:</span>
                              <div className="text-xl font-bold text-blue-600">{node.reputation}</div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <span className="text-sm text-gray-600">Supported Feeds:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {node.supportedFeeds.map((feed, index) => (
                                  <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                    {feed}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center space-x-6 text-sm text-gray-600">
                              <span>Stake: {formatNumber(node.stakeAmount)} tokens</span>
                              <span>v{node.version}</span>
                              <span>Last heartbeat: {new Date(node.lastHeartbeat).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Monitor
                        </Button>
                        <Button variant="outline" size="sm">
                          <Settings className="w-4 h-4 mr-1" />
                          Config
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="aggregated" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="w-5 h-5 mr-2" />
                Aggregated Market Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {aggregatedData.map((data, index) => (
                  <div key={index} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-2xl">{data.symbol}</h3>
                        <p className="text-gray-600">Aggregated from {data.nodeCount} nodes</p>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold">
                          ${formatNumber(data.oraclePrice)}
                        </div>
                        <div className={`text-lg font-semibold flex items-center justify-end ${getChangeColor(data.priceChangePercent)}`}>
                          {data.priceChangePercent >= 0 ? 
                            <TrendingUp className="w-5 h-5 mr-1" /> : 
                            <TrendingDown className="w-5 h-5 mr-1" />
                          }
                          {Math.abs(data.priceChangePercent).toFixed(2)}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <span className="text-sm text-gray-600">24h Price Change:</span>
                        <div className={`text-xl font-bold ${getChangeColor(data.priceChange)}`}>
                          ${formatNumber(Math.abs(data.priceChange))}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">24h Volume:</span>
                        <div className="text-xl font-bold">{formatNumber(data.volume24h)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Market Cap:</span>
                        <div className="text-xl font-bold">{formatNumber(data.marketCap)}</div>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Confidence:</span>
                        <div className="text-xl font-bold text-green-600">{data.confidence}%</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span>Data Confidence</span>
                        <span>{data.confidence}%</span>
                      </div>
                      <Progress value={data.confidence} className="h-3" />
                      
                      <div className="flex items-center justify-between text-sm">
                        <span>Node Coverage</span>
                        <span>{data.nodeCount} nodes</span>
                      </div>
                      <Progress value={(data.nodeCount / 50) * 100} className="h-3" />
                    </div>

                    <div className="mt-4">
                      <span className="text-sm text-gray-600">Data Sources:</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {data.dataSources.map((source, index) => (
                          <Badge key={index} variant="outline">
                            {source}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
                      <span>Last updated: {new Date(data.lastUpdate).toLocaleString()}</span>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-1" />
                        Export Data
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Network Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Overall Uptime</span>
                      <span>{networkStats?.networkUptime}%</span>
                    </div>
                    <Progress value={networkStats?.networkUptime || 0} className="h-3" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Data Integrity</span>
                      <span>{networkStats?.dataIntegrity}%</span>
                    </div>
                    <Progress value={networkStats?.dataIntegrity || 0} className="h-3" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Node Participation</span>
                      <span>
                        {networkStats ? 
                          Math.round((networkStats.activeNodes / networkStats.totalNodes) * 100) 
                          : 0}%
                      </span>
                    </div>
                    <Progress 
                      value={networkStats ? (networkStats.activeNodes / networkStats.totalNodes) * 100 : 0} 
                      className="h-3" 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-yellow-800">High Response Time</div>
                      <div className="text-sm text-yellow-700">
                        Oracle-Node-03: 234ms (threshold: 200ms)
                      </div>
                      <div className="text-xs text-yellow-600">2 minutes ago</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-green-800">Data Feed Updated</div>
                      <div className="text-sm text-green-700">
                        BTC/USD price feed successfully updated
                      </div>
                      <div className="text-xs text-green-600">5 minutes ago</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Activity className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-blue-800">Node Sync Complete</div>
                      <div className="text-sm text-blue-700">
                        Oracle-Node-03 completed synchronization
                      </div>
                      <div className="text-xs text-blue-600">15 minutes ago</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {networkStats?.avgResponseTime}ms
                  </div>
                  <div className="text-sm text-gray-600">Average Response Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {networkStats?.activeNodes}
                  </div>
                  <div className="text-sm text-gray-600">Active Oracle Nodes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {networkStats?.activeFeeds}
                  </div>
                  <div className="text-sm text-gray-600">Active Data Feeds</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {networkStats?.dataIntegrity}%
                  </div>
                  <div className="text-sm text-gray-600">Data Integrity</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OracleDataFeed;