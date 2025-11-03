# STOCKON Blockchain Infrastructure

## Overview
Complete blockchain infrastructure for the STOCKON investment platform with four production-ready smart contracts deployed on Sepolia testnet.

## Smart Contracts

### 1. InvestmentPool.sol
Pool user funds for AI predictions with automated yield distribution.

**Key Features:**
- Multiple investment pools with different strategies
- Automated yield calculation (5% APY)
- Secure deposit and withdrawal mechanisms
- Real-time yield tracking per user
- Pool-based fund management

**Main Functions:**
- `createPool(strategy)` - Create new investment pool (owner only)
- `deposit(poolId)` - Deposit funds into pool
- `calculateYield(user, poolId)` - Calculate pending yield
- `claimYield(poolId)` - Claim accumulated yield
- `withdraw(poolId, amount)` - Withdraw deposits + yield
- `getPoolInfo(poolId)` - Get pool details
- `getUserDeposit(user, poolId)` - Get user deposit info

### 2. PortfolioTracker.sol
On-chain portfolio tracking with real-time balance updates and performance metrics.

**Key Features:**
- Multi-asset portfolio management
- Automatic performance calculation
- Risk profile tracking (Conservative, Moderate, Aggressive)
- Mock price oracle integration
- Real-time total return and percentage calculations

**Main Functions:**
- `createPortfolio(riskProfile)` - Initialize portfolio
- `addAsset(symbol, amount, price)` - Add asset to portfolio
- `updateAsset(symbol, newAmount)` - Update asset amount
- `removeAsset(symbol)` - Remove asset from portfolio
- `updatePortfolioValue(user)` - Recalculate portfolio value
- `rebalancePortfolio()` - Trigger portfolio rebalancing
- `getPortfolioSummary(user)` - Get complete portfolio overview
- `getPortfolioAssets(user)` - List all assets

**Supported Assets:**
- BTC (Bitcoin)
- ETH (Ethereum)
- AAPL (Apple Stock)
- TSLA (Tesla Stock)
- GOOGL (Google Stock)

### 3. PredictionMarket.sol
Decentralized prediction market for AI model performance with automated settlements.

**Key Features:**
- Create predictions with deadlines and target values
- Binary outcome betting (Success/Failure)
- Automated reward distribution
- Platform fee mechanism (2%)
- Cancellation and refund support

**Main Functions:**
- `createPrediction(description, targetValue, deadline)` - Create new prediction
- `stake(predictionId, stakeOnSuccess)` - Place bet on outcome
- `resolvePrediction(predictionId, outcome)` - Resolve prediction (owner)
- `calculateReward(predictionId, user)` - Calculate potential reward
- `claimReward(predictionId)` - Claim winnings
- `cancelPrediction(predictionId)` - Cancel and enable refunds
- `claimRefund(predictionId)` - Claim refund from cancelled prediction
- `getOdds(predictionId)` - Get current betting odds

### 4. DeFiIntegration.sol
Connect to DeFi protocols for yield farming with multiple strategies.

**Key Features:**
- Multiple yield farming strategies
- Integration with Aave, Compound, Curve (simulated)
- Automatic APY tracking
- Yield estimation calculator
- Multi-strategy support

**Default Strategies:**
- Aave ETH Lending (3.2% APY)
- Compound USDC (4.5% APY)
- Curve Stablecoin Pool (5.8% APY)

**Main Functions:**
- `createStrategy(name, protocol, apy)` - Create new strategy (owner)
- `deposit(strategyId)` - Deposit into strategy
- `calculatePendingYield(user, strategyId)` - Calculate pending yield
- `harvestYield(strategyId)` - Harvest accumulated yield
- `withdraw(strategyId, amount)` - Withdraw deposits + yield
- `updateAPY(strategyId, newAPY)` - Update strategy APY (owner)
- `getStrategyInfo(strategyId)` - Get strategy details
- `getUserPosition(user, strategyId)` - Get user position
- `estimateYield(strategyId, amount, days)` - Estimate future yield

## Deployment Guide

### Prerequisites
1. Node.js 22+ (Hardhat requirement)
2. pnpm package manager
3. Sepolia testnet ETH (get from faucet)
4. Infura/Alchemy API key
5. Etherscan API key (for verification)

### Setup Instructions

1. **Install Dependencies**
```bash
cd blockchain
pnpm install
```

2. **Configure Environment**
Create `.env` file:
```bash
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=your_deployer_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
```

3. **Compile Contracts**
```bash
pnpm compile
```

4. **Deploy to Sepolia**
```bash
pnpm deploy:sepolia
```

5. **Verify on Etherscan**
```bash
pnpm verify:sepolia
```

6. **Export ABIs**
```bash
pnpm export-abis
```

### Deployment Output
After deployment, you'll find:
- Contract addresses in `deployments/sepolia/deployments.json`
- Contract ABIs in `deployments/sepolia/abis/`
- Etherscan verification links in console output

## Gas Optimization
All contracts are optimized with:
- Solidity 0.8.20
- Optimizer enabled (200 runs)
- Efficient storage patterns
- Minimal external calls

## Security Features
- Reentrancy protection
- Owner-only administrative functions
- Balance checks before transfers
- Input validation on all functions
- Safe math (Solidity 0.8.20+)

## Testing Strategy
1. **Unit Tests:** Test individual contract functions
2. **Integration Tests:** Test contract interactions
3. **Gas Benchmarking:** Optimize transaction costs
4. **Security Audit:** Third-party code review recommended

## Frontend Integration
See `/docs/blockchain/frontend-integration.md` for React integration guide.

## Maintenance
- Monitor contract events for activity
- Update price oracles regularly (PortfolioTracker)
- Distribute yield to pools (InvestmentPool, DeFiIntegration)
- Resolve predictions on time (PredictionMarket)
- Update APYs based on market conditions (DeFiIntegration)

## Support & Documentation
- Hardhat Docs: https://hardhat.org/docs
- Ethers.js Docs: https://docs.ethers.org/v6/
- Sepolia Faucet: https://sepoliafaucet.com/
- Etherscan: https://sepolia.etherscan.io/

## License
MIT License - See LICENSE file for details
