import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, BarChart3, Activity, 
  Target, Clock, AlertTriangle, CheckCircle, Play, Pause,
  ArrowUpCircle, ArrowDownCircle, Zap, Eye, Settings
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface MarketData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  bid: number;
  ask: number;
  spread: number;
}

interface LiquidityPool {
  id: string;
  pair: string;
  totalValue: number;
  dailyVolume: number;
  apy: number;
  reserve0: number;
  reserve1: number;
}

interface TradePosition {
  id: string;
  type: 'long' | 'short';
  pair: string;
  size: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  timestamp: string;
}

interface OrderBook {
  bids: Array<{ price: number; size: number }>;
  asks: Array<{ price: number; size: number }>;
}

const MarketMakerDashboard: React.FC = () => {
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [liquidityPools, setLiquidityPools] = useState<LiquidityPool[]>([]);
  const [positions, setPositions] = useState<TradePosition[]>([]);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [totalPnL, setTotalPnL] = useState(0);
  const [selectedPair, setSelectedPair] = useState('BTC/USD');

  useEffect(() => {
    // Mock market data
    const mockMarketData: MarketData[] = [
      {
        symbol: 'BTC/USD',
        price: 67543.21,
        change: 1234.56,
        changePercent: 1.86,
        volume: 1234567890,
        bid: 67540.00,
        ask: 67545.00,
        spread: 5.00
      },
      {
        symbol: 'ETH/USD',
        price: 3245.67,
        change: -89.12,
        changePercent: -2.67,
        volume: 876543210,
        bid: 3244.50,
        ask: 3246.80,
        spread: 2.30
      },
      {
        symbol: 'SOL/USD',
        price: 156.78,
        change: 12.34,
        changePercent: 8.54,
        volume: 234567890,
        bid: 156.70,
        ask: 156.85,
        spread: 0.15
      }
    ];

    const mockLiquidityPools: LiquidityPool[] = [
      {
        id: '1',
        pair: 'BTC/ETH',
        totalValue: 2345678.90,
        dailyVolume: 456789.12,
        apy: 12.5,
        reserve0: 35.45,
        reserve1: 1234.56
      },
      {
        id: '2',
        pair: 'ETH/SOL',
        totalValue: 1234567.89,
        dailyVolume: 234567.89,
        apy: 15.2,
        reserve0: 456.78,
        reserve1: 6789.01
      }
    ];

    const mockPositions: TradePosition[] = [
      {
        id: '1',
        type: 'long',
        pair: 'BTC/USD',
        size: 2.5,
        entryPrice: 66400.00,
        currentPrice: 67543.21,
        pnl: 2857.25,
        pnlPercent: 1.72,
        timestamp: '2025-11-03T10:30:00Z'
      },
      {
        id: '2',
        type: 'short',
        pair: 'ETH/USD',
        size: 10.0,
        entryPrice: 3334.79,
        currentPrice: 3245.67,
        pnl: 891.20,
        pnlPercent: 2.67,
        timestamp: '2025-11-03T09:15:00Z'
      }
    ];

    const mockOrderBook: OrderBook = {
      bids: [
        { price: 67540.00, size: 2.5 },
        { price: 67535.00, size: 1.8 },
        { price: 67530.00, size: 3.2 }
      ],
      asks: [
        { price: 67545.00, size: 1.9 },
        { price: 67550.00, size: 2.7 },
        { price: 67555.00, size: 1.4 }
      ]
    };

    setMarketData(mockMarketData);
    setLiquidityPools(mockLiquidityPools);
    setPositions(mockPositions);
    setOrderBook(mockOrderBook);
    
    // Calculate total P&L
    const total = mockPositions.reduce((sum, pos) => sum + pos.pnl, 0);
    setTotalPnL(total);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatVolume = (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
    return value.toFixed(2);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Market Maker Dashboard</h1>
            <p className="text-gray-600 mt-2">Automated liquidity provision and trading</p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant={isActive ? "default" : "secondary"} className="flex items-center">
              <Activity className="w-3 h-3 mr-1" />
              {isActive ? 'Active' : 'Inactive'}
            </Badge>
            <Button
              onClick={() => setIsActive(!isActive)}
              variant={isActive ? "destructive" : "default"}
              className="flex items-center"
            >
              {isActive ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
              {isActive ? 'Stop' : 'Start'}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total P&L</p>
                <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(totalPnL)}
                </p>
              </div>
              <div className={`p-3 rounded-full ${totalPnL >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                {totalPnL >= 0 ? 
                  <TrendingUp className="w-6 h-6 text-green-600" /> :
                  <TrendingDown className="w-6 h-6 text-red-600" />
                }
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Positions</p>
                <p className="text-2xl font-bold text-blue-600">{positions.length}</p>
              </div>
              <div className="p-3 rounded-full bg-blue-100">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Liquidity</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(liquidityPools.reduce((sum, pool) => sum + pool.totalValue, 0))}
                </p>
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
                <p className="text-sm font-medium text-gray-600">Avg Spread</p>
                <p className="text-2xl font-bold text-orange-600">
                  {(marketData.reduce((sum, data) => sum + data.spread, 0) / marketData.length).toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-orange-100">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Market Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Market Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {marketData.map((data) => (
                <div key={data.symbol} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h3 className="font-semibold">{data.symbol}</h3>
                      <p className="text-sm text-gray-600">{formatCurrency(data.volume)} volume</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatCurrency(data.price)}</div>
                    <div className={`text-sm flex items-center ${data.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {data.changePercent >= 0 ? <ArrowUpCircle className="w-3 h-3 mr-1" /> : <ArrowDownCircle className="w-3 h-3 mr-1" />}
                      {data.changePercent.toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Positions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Active Positions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {positions.map((position) => (
                <div key={position.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Badge variant={position.type === 'long' ? 'default' : 'destructive'}>
                        {position.type.toUpperCase()}
                      </Badge>
                      <span className="font-semibold">{position.pair}</span>
                    </div>
                    <span className={`font-bold ${position.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(position.pnl)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Size:</span>
                      <span className="ml-2 font-medium">{position.size}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Entry:</span>
                      <span className="ml-2 font-medium">{formatCurrency(position.entryPrice)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Current:</span>
                      <span className="ml-2 font-medium">{formatCurrency(position.currentPrice)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">P&L:</span>
                      <span className={`ml-2 font-medium ${position.pnlPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {position.pnlPercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Book */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Order Book - {selectedPair}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {orderBook && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-red-600 mb-2">Asks</h4>
                  <div className="space-y-1">
                    {orderBook.asks.reverse().map((ask, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-red-600">{ask.price.toFixed(2)}</span>
                        <span className="text-gray-600">{ask.size}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border-t pt-2">
                  <div className="text-center font-bold">
                    {formatCurrency(marketData.find(d => d.symbol === selectedPair)?.price || 0)}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-green-600 mb-2">Bids</h4>
                  <div className="space-y-1">
                    {orderBook.bids.map((bid, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-green-600">{bid.price.toFixed(2)}</span>
                        <span className="text-gray-600">{bid.size}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Liquidity Pools */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Zap className="w-5 h-5 mr-2" />
              Liquidity Pools
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {liquidityPools.map((pool) => (
                <div key={pool.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{pool.pair}</h3>
                    <Badge variant="secondary">{pool.apy.toFixed(1)}% APY</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">TVL:</span>
                      <span className="ml-2 font-medium">{formatCurrency(pool.totalValue)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">24h Volume:</span>
                      <span className="ml-2 font-medium">{formatCurrency(pool.dailyVolume)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Reserve 0:</span>
                      <span className="ml-2 font-medium">{pool.reserve0}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Reserve 1:</span>
                      <span className="ml-2 font-medium">{pool.reserve1}</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Liquidity Utilization</span>
                      <span>75%</span>
                    </div>
                    <Progress value={75} className="h-2" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Market Making Controls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Position Size
              </label>
              <input
                type="number"
                defaultValue="10000"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="Enter amount"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Spread (%)
              </label>
              <input
                type="number"
                defaultValue="0.1"
                step="0.01"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="Enter spread"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Risk Threshold
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option>Low Risk</option>
                <option>Medium Risk</option>
                <option>High Risk</option>
              </select>
            </div>
          </div>
          <div className="flex space-x-4 mt-6">
            <Button>Update Settings</Button>
            <Button variant="outline">Reset to Defaults</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MarketMakerDashboard;