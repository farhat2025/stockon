# Frontend Integration Guide

## Overview
This guide shows how to integrate the STOCKON smart contracts with the React frontend using ethers.js.

## Installation

```bash
cd stockon-platform
pnpm add ethers@^6.15.0
```

## Contract Integration Setup

### 1. Contract Configuration

Create `/src/contracts/config.ts`:

```typescript
export const SEPOLIA_CHAIN_ID = 11155111;

export const CONTRACT_ADDRESSES = {
  InvestmentPool: '0x...', // Add after deployment
  PortfolioTracker: '0x...', // Add after deployment
  PredictionMarket: '0x...', // Add after deployment
  DeFiIntegration: '0x...', // Add after deployment
};

export const SEPOLIA_RPC = 'https://sepolia.infura.io/v3/YOUR_PROJECT_ID';
```

### 2. Contract ABIs

Copy ABIs from `/blockchain/deployments/sepolia/abis/` to `/stockon-platform/src/contracts/abis/`:
- `InvestmentPool.abi.json`
- `PortfolioTracker.abi.json`
- `PredictionMarket.abi.json`
- `DeFiIntegration.abi.json`

### 3. Web3 Provider Hook

Create `/src/hooks/useWeb3.ts`:

```typescript
import { useState, useEffect } from 'react';
import { BrowserProvider, JsonRpcSigner } from 'ethers';

export const useWeb3 = () => {
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [address, setAddress] = useState<string>('');
  const [chainId, setChainId] = useState<number>(0);
  const [isConnected, setIsConnected] = useState(false);

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask');
      return;
    }

    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send('eth_requestAccounts', []);
      const signer = await browserProvider.getSigner();
      const network = await browserProvider.getNetwork();

      setProvider(browserProvider);
      setSigner(signer);
      setAddress(accounts[0]);
      setChainId(Number(network.chainId));
      setIsConnected(true);

      // Check if on Sepolia
      if (Number(network.chainId) !== 11155111) {
        alert('Please switch to Sepolia testnet');
      }
    } catch (error) {
      console.error('Wallet connection error:', error);
    }
  };

  const disconnectWallet = () => {
    setProvider(null);
    setSigner(null);
    setAddress('');
    setChainId(0);
    setIsConnected(false);
  };

  const switchToSepolia = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }], // Sepolia chainId in hex
      });
    } catch (error: any) {
      if (error.code === 4902) {
        // Chain not added, add it
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0xaa36a7',
            chainName: 'Sepolia Testnet',
            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            rpcUrls: ['https://sepolia.infura.io/v3/'],
            blockExplorerUrls: ['https://sepolia.etherscan.io/'],
          }],
        });
      }
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setAddress(accounts[0]);
        } else {
          disconnectWallet();
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }
  }, []);

  return {
    provider,
    signer,
    address,
    chainId,
    isConnected,
    connectWallet,
    disconnectWallet,
    switchToSepolia,
  };
};
```

### 4. Contract Hooks

#### InvestmentPool Hook (`/src/hooks/useInvestmentPool.ts`):

```typescript
import { useState, useEffect } from 'react';
import { Contract, parseEther, formatEther } from 'ethers';
import { useWeb3 } from './useWeb3';
import { CONTRACT_ADDRESSES } from '../contracts/config';
import InvestmentPoolABI from '../contracts/abis/InvestmentPool.abi.json';

export const useInvestmentPool = () => {
  const { signer, isConnected } = useWeb3();
  const [contract, setContract] = useState<Contract | null>(null);

  useEffect(() => {
    if (signer && isConnected) {
      const poolContract = new Contract(
        CONTRACT_ADDRESSES.InvestmentPool,
        InvestmentPoolABI,
        signer
      );
      setContract(poolContract);
    }
  }, [signer, isConnected]);

  const deposit = async (poolId: number, amount: string) => {
    if (!contract) throw new Error('Contract not initialized');
    const tx = await contract.deposit(poolId, {
      value: parseEther(amount),
    });
    return await tx.wait();
  };

  const claimYield = async (poolId: number) => {
    if (!contract) throw new Error('Contract not initialized');
    const tx = await contract.claimYield(poolId);
    return await tx.wait();
  };

  const withdraw = async (poolId: number, amount: string) => {
    if (!contract) throw new Error('Contract not initialized');
    const tx = await contract.withdraw(poolId, parseEther(amount));
    return await tx.wait();
  };

  const getPoolInfo = async (poolId: number) => {
    if (!contract) throw new Error('Contract not initialized');
    const info = await contract.getPoolInfo(poolId);
    return {
      totalDeposits: formatEther(info[0]),
      totalYield: formatEther(info[1]),
      createdAt: Number(info[2]),
      isActive: info[3],
      strategy: info[4],
      investorCount: Number(info[5]),
    };
  };

  const getUserDeposit = async (address: string, poolId: number) => {
    if (!contract) throw new Error('Contract not initialized');
    const deposit = await contract.getUserDeposit(address, poolId);
    return {
      amount: formatEther(deposit[0]),
      depositedAt: Number(deposit[1]),
      lastClaimAt: Number(deposit[2]),
      pendingYield: formatEther(deposit[3]),
    };
  };

  return {
    deposit,
    claimYield,
    withdraw,
    getPoolInfo,
    getUserDeposit,
  };
};
```

#### PortfolioTracker Hook (`/src/hooks/usePortfolioTracker.ts`):

```typescript
import { useState, useEffect } from 'react';
import { Contract, parseEther, formatEther } from 'ethers';
import { useWeb3 } from './useWeb3';
import { CONTRACT_ADDRESSES } from '../contracts/config';
import PortfolioTrackerABI from '../contracts/abis/PortfolioTracker.abi.json';

export const usePortfolioTracker = () => {
  const { signer, isConnected } = useWeb3();
  const [contract, setContract] = useState<Contract | null>(null);

  useEffect(() => {
    if (signer && isConnected) {
      const trackerContract = new Contract(
        CONTRACT_ADDRESSES.PortfolioTracker,
        PortfolioTrackerABI,
        signer
      );
      setContract(trackerContract);
    }
  }, [signer, isConnected]);

  const createPortfolio = async (riskProfile: string, initialAmount: string) => {
    if (!contract) throw new Error('Contract not initialized');
    const tx = await contract.createPortfolio(riskProfile, {
      value: parseEther(initialAmount),
    });
    return await tx.wait();
  };

  const addAsset = async (symbol: string, amount: string, price: string) => {
    if (!contract) throw new Error('Contract not initialized');
    const tx = await contract.addAsset(
      symbol,
      parseEther(amount),
      parseEther(price)
    );
    return await tx.wait();
  };

  const getPortfolioSummary = async (address: string) => {
    if (!contract) throw new Error('Contract not initialized');
    const summary = await contract.getPortfolioSummary(address);
    return {
      totalValue: formatEther(summary[0]),
      initialInvestment: formatEther(summary[1]),
      totalReturn: formatEther(summary[2]),
      percentageReturn: Number(summary[3]),
      assetCount: Number(summary[4]),
      riskProfile: summary[5],
    };
  };

  const getPortfolioAssets = async (address: string) => {
    if (!contract) throw new Error('Contract not initialized');
    const assets = await contract.getPortfolioAssets(address);
    
    return assets[0].map((symbol: string, index: number) => ({
      symbol,
      amount: formatEther(assets[1][index]),
      averagePrice: formatEther(assets[2][index]),
      currentPrice: formatEther(assets[3][index]),
    }));
  };

  const rebalancePortfolio = async () => {
    if (!contract) throw new Error('Contract not initialized');
    const tx = await contract.rebalancePortfolio();
    return await tx.wait();
  };

  return {
    createPortfolio,
    addAsset,
    getPortfolioSummary,
    getPortfolioAssets,
    rebalancePortfolio,
  };
};
```

### 5. Example React Component

Create `/src/components/InvestmentDashboard.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { useWeb3 } from '../hooks/useWeb3';
import { useInvestmentPool } from '../hooks/useInvestmentPool';
import { usePortfolioTracker } from '../hooks/usePortfolioTracker';

export const InvestmentDashboard = () => {
  const { address, isConnected, connectWallet, chainId } = useWeb3();
  const investmentPool = useInvestmentPool();
  const portfolioTracker = usePortfolioTracker();

  const [poolInfo, setPoolInfo] = useState<any>(null);
  const [portfolioSummary, setPortfolioSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isConnected && address) {
      loadData();
    }
  }, [isConnected, address]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load pool info (poolId 0 as example)
      const pool = await investmentPool.getPoolInfo(0);
      setPoolInfo(pool);

      // Load portfolio summary
      const summary = await portfolioTracker.getPortfolioSummary(address);
      setPortfolioSummary(summary);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async () => {
    try {
      setLoading(true);
      await investmentPool.deposit(0, '0.01'); // Deposit 0.01 ETH to pool 0
      alert('Deposit successful!');
      await loadData();
    } catch (error) {
      console.error('Deposit error:', error);
      alert('Deposit failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <button
          onClick={connectWallet}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Connect Wallet
        </button>
      </div>
    );
  }

  if (chainId !== 11155111) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">Please switch to Sepolia testnet</p>
          <p className="text-sm text-gray-600">Current Chain ID: {chainId}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Investment Dashboard</h1>
        <p className="text-gray-600">Connected: {address.slice(0, 6)}...{address.slice(-4)}</p>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Investment Pool Card */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">Investment Pool</h2>
            {poolInfo && (
              <div className="space-y-2">
                <p>Total Deposits: {poolInfo.totalDeposits} ETH</p>
                <p>Total Yield: {poolInfo.totalYield} ETH</p>
                <p>Investors: {poolInfo.investorCount}</p>
                <p>Strategy: {poolInfo.strategy}</p>
                <button
                  onClick={handleDeposit}
                  className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full"
                >
                  Deposit 0.01 ETH
                </button>
              </div>
            )}
          </div>

          {/* Portfolio Card */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">Portfolio Tracker</h2>
            {portfolioSummary && (
              <div className="space-y-2">
                <p>Total Value: {portfolioSummary.totalValue} ETH</p>
                <p>Initial Investment: {portfolioSummary.initialInvestment} ETH</p>
                <p>Total Return: {portfolioSummary.totalReturn} ETH</p>
                <p>Return %: {portfolioSummary.percentageReturn}%</p>
                <p>Assets: {portfolioSummary.assetCount}</p>
                <p>Risk Profile: {portfolioSummary.riskProfile}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
```

## Integration Steps

1. **Install ethers.js**
   ```bash
   cd stockon-platform
   pnpm add ethers@^6.15.0
   ```

2. **Create contract configuration**
   - Add contract addresses to `config.ts` after deployment
   - Copy ABIs from blockchain project

3. **Add Web3 provider**
   - Implement `useWeb3` hook for wallet connection
   - Handle network switching

4. **Implement contract hooks**
   - Create hooks for each smart contract
   - Add transaction handling and state management

5. **Build UI components**
   - Investment pool interface
   - Portfolio tracker dashboard
   - Prediction market UI
   - DeFi integration panel

6. **Add to existing pages**
   - Integrate into `/investment` page
   - Add wallet connection to header
   - Create dedicated blockchain section

## Testing

1. **Connect MetaMask to Sepolia**
2. **Get test ETH** from https://sepoliafaucet.com/
3. **Test each function**:
   - Wallet connection
   - Pool deposits
   - Portfolio creation
   - Asset tracking
   - Yield claiming

## TypeScript Support

Add to `src/global.d.ts`:

```typescript
interface Window {
  ethereum?: {
    request: (args: any) => Promise<any>;
    on: (event: string, callback: (...args: any[]) => void) => void;
    removeListener: (event: string, callback: (...args: any[]) => void) => void;
  };
}
```

## Environment Variables

Add to `.env`:
```
VITE_SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
VITE_INVESTMENT_POOL_ADDRESS=0x...
VITE_PORTFOLIO_TRACKER_ADDRESS=0x...
VITE_PREDICTION_MARKET_ADDRESS=0x...
VITE_DEFI_INTEGRATION_ADDRESS=0x...
```

## Next Steps
1. Deploy contracts to Sepolia testnet
2. Update contract addresses in config
3. Test all integrations thoroughly
4. Add error handling and loading states
5. Implement transaction history tracking
6. Add event listeners for real-time updates
