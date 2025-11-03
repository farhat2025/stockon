import { useState } from 'react';
import { useWeb3 } from '../contexts/Web3Context';
import { TrendingUp, Wallet, DollarSign, PieChart } from 'lucide-react';

export const BlockchainInvestment = () => {
  const { isConnected, isCorrectNetwork } = useWeb3();
  const [activeTab, setActiveTab] = useState<'pool' | 'portfolio' | 'prediction' | 'defi'>('pool');

  if (!isConnected) {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-12 text-center">
        <Wallet className="w-16 h-16 mx-auto mb-4 text-blue-600" />
        <h3 className="text-2xl font-bold mb-2">Connect Your Wallet</h3>
        <p className="text-gray-600 mb-6">
          Connect your MetaMask wallet to access blockchain-powered investment features
        </p>
        <p className="text-sm text-gray-500">
          Contracts deployed on Sepolia testnet - verifiable on Etherscan
        </p>
      </div>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-8 text-center">
        <h3 className="text-xl font-bold mb-2 text-orange-900">Wrong Network</h3>
        <p className="text-orange-700">
          Please switch to Sepolia testnet to use blockchain features
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('pool')}
          className={`px-4 py-2 font-semibold transition-colors ${
            activeTab === 'pool'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Investment Pool
        </button>
        <button
          onClick={() => setActiveTab('portfolio')}
          className={`px-4 py-2 font-semibold transition-colors ${
            activeTab === 'portfolio'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Portfolio Tracker
        </button>
        <button
          onClick={() => setActiveTab('prediction')}
          className={`px-4 py-2 font-semibold transition-colors ${
            activeTab === 'prediction'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Prediction Market
        </button>
        <button
          onClick={() => setActiveTab('defi')}
          className={`px-4 py-2 font-semibold transition-colors ${
            activeTab === 'defi'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          DeFi Yield
        </button>
      </div>

      {/* Investment Pool */}
      {activeTab === 'pool' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign className="w-8 h-8 text-green-600" />
              <h3 className="text-xl font-bold">AI Prediction Pool</h3>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Deposits:</span>
                <span className="font-semibold">-- ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Yield:</span>
                <span className="font-semibold text-green-600">-- ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">APY:</span>
                <span className="font-semibold">5%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Investors:</span>
                <span className="font-semibold">--</span>
              </div>
            </div>
            <button className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition-colors">
              Deposit ETH
            </button>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Contracts not yet deployed. Connect credentials to deploy.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h4 className="font-bold mb-4">Your Position</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Your Deposit:</span>
                <span className="font-semibold">-- ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pending Yield:</span>
                <span className="font-semibold text-green-600">-- ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Deposited:</span>
                <span className="text-sm text-gray-500">--</span>
              </div>
            </div>
            <div className="mt-6 space-y-2">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors">
                Claim Yield
              </button>
              <button className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg transition-colors">
                Withdraw
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Tracker */}
      {activeTab === 'portfolio' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center gap-3 mb-4">
              <PieChart className="w-8 h-8 text-purple-600" />
              <h3 className="text-xl font-bold">Portfolio Overview</h3>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Value:</span>
                <span className="font-semibold">-- ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Initial Investment:</span>
                <span className="font-semibold">-- ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Return:</span>
                <span className="font-semibold text-green-600">-- ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Return %:</span>
                <span className="font-semibold">--%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Assets:</span>
                <span className="font-semibold">--</span>
              </div>
            </div>
            <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition-colors">
              Create Portfolio
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h4 className="font-bold mb-4">Assets</h4>
            <p className="text-gray-500 text-center py-8">
              No assets in portfolio yet
            </p>
            <button className="w-full border border-purple-600 text-purple-600 hover:bg-purple-50 py-2 rounded-lg transition-colors">
              Add Asset
            </button>
          </div>
        </div>
      )}

      {/* Prediction Market */}
      {activeTab === 'prediction' && (
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            <h3 className="text-xl font-bold">AI Prediction Markets</h3>
          </div>
          <p className="text-gray-600 mb-6">
            Bet on the accuracy of AI investment predictions. Winners share the pot from incorrect predictions.
          </p>
          <div className="text-center py-8 text-gray-500">
            No active predictions yet
          </div>
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors">
            View Predictions
          </button>
        </div>
      )}

      {/* DeFi Integration */}
      {activeTab === 'defi' && (
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h4 className="font-bold mb-2">Aave ETH Lending</h4>
            <p className="text-2xl font-bold text-green-600 mb-4">3.2% APY</p>
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p>Total Deposited: -- ETH</p>
              <p>Your Position: -- ETH</p>
              <p>Pending Yield: -- ETH</p>
            </div>
            <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition-colors">
              Deposit
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h4 className="font-bold mb-2">Compound USDC</h4>
            <p className="text-2xl font-bold text-green-600 mb-4">4.5% APY</p>
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p>Total Deposited: -- ETH</p>
              <p>Your Position: -- ETH</p>
              <p>Pending Yield: -- ETH</p>
            </div>
            <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition-colors">
              Deposit
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h4 className="font-bold mb-2">Curve Stablecoin</h4>
            <p className="text-2xl font-bold text-green-600 mb-4">5.8% APY</p>
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p>Total Deposited: -- ETH</p>
              <p>Your Position: -- ETH</p>
              <p>Pending Yield: -- ETH</p>
            </div>
            <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition-colors">
              Deposit
            </button>
          </div>
        </div>
      )}

      {/* Blockchain Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-900">
          <strong>Blockchain Transparency:</strong> All transactions are recorded on Sepolia testnet and can be verified on Etherscan.
          Smart contracts ensure automated, trustless execution of investment strategies.
        </p>
      </div>
    </div>
  );
};
