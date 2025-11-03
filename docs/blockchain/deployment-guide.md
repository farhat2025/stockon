# STOCKON Blockchain Infrastructure Deployment Guide

## Quick Start

This guide walks you through deploying the STOCKON smart contracts to Sepolia testnet and integrating them with the React frontend.

## Prerequisites

### Required Tools
- Node.js 22+ (for Hardhat)
- pnpm package manager
- MetaMask wallet extension
- Git (for version control)

### Required Accounts
1. **Infura Account** (or Alchemy): https://infura.io
   - Create project
   - Get Sepolia RPC endpoint

2. **Etherscan Account**: https://etherscan.io
   - Get API key for contract verification

3. **Sepolia Test ETH**
   - Faucet 1: https://sepoliafaucet.com/
   - Faucet 2: https://www.alchemy.com/faucets/ethereum-sepolia
   - Need ~0.5 ETH for deployment

## Step 1: Environment Setup

### 1.1 Create Deployment Wallet
```bash
# In MetaMask, create new account for deployment
# Export private key (NEVER share or commit this)
# Save address for funding
```

### 1.2 Fund Deployment Wallet
```
- Visit https://sepoliafaucet.com/
- Enter your deployment wallet address
- Request test ETH (0.5 ETH recommended)
- Confirm receipt in MetaMask
```

### 1.3 Configure Environment Variables
```bash
cd /workspace/blockchain
cp .env.example .env
nano .env
```

Update `.env` file:
```bash
# Sepolia RPC URL from Infura/Alchemy
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID

# Private key from deployment wallet (0x... format)
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE

# Etherscan API key for verification
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY
```

## Step 2: Compile Contracts

```bash
cd /workspace/blockchain
pnpm install
pnpm compile
```

**Expected Output:**
```
Compiled 4 Solidity files successfully
- InvestmentPool
- PortfolioTracker
- PredictionMarket
- DeFiIntegration
```

## Step 3: Deploy to Sepolia

```bash
pnpm deploy:sepolia
```

**Expected Output:**
```
Starting STOCKON Smart Contract Deployment to Sepolia...

Deploying contracts with account: 0x...
Account balance: 500000000000000000

Deploying InvestmentPool...
InvestmentPool deployed to: 0x...

Deploying PortfolioTracker...
PortfolioTracker deployed to: 0x...

Deploying PredictionMarket...
PredictionMarket deployed to: 0x...

Deploying DeFiIntegration...
DeFiIntegration deployed to: 0x...

=== Deployment Summary ===
Network: Sepolia Testnet
Deployer: 0x...

Contract Addresses:
- InvestmentPool: 0x...
- PortfolioTracker: 0x...
- PredictionMarket: 0x...
- DeFiIntegration: 0x...

Deployment data saved to: deployments/sepolia/deployments.json
```

**Save These Addresses!** You'll need them for frontend integration.

## Step 4: Verify Contracts on Etherscan

Wait 1-2 minutes for Etherscan to index the contracts, then:

```bash
pnpm verify:sepolia
```

**Expected Output:**
```
Verifying contracts on Sepolia Etherscan...

Verifying InvestmentPool...
InvestmentPool verified successfully

Verifying PortfolioTracker...
PortfolioTracker verified successfully

Verifying PredictionMarket...
PredictionMarket verified successfully

Verifying DeFiIntegration...
DeFiIntegration verified successfully

=== Verification Complete ===
Check contract verification status on Etherscan:
- InvestmentPool: https://sepolia.etherscan.io/address/0x...#code
- PortfolioTracker: https://sepolia.etherscan.io/address/0x...#code
- PredictionMarket: https://sepolia.etherscan.io/address/0x...#code
- DeFiIntegration: https://sepolia.etherscan.io/address/0x...#code
```

## Step 5: Export Contract ABIs

```bash
pnpm export-abis
```

This creates ABI files in `deployments/sepolia/abis/` for frontend integration.

## Step 6: Frontend Integration

### 6.1 Install ethers.js in React Project
```bash
cd /workspace/stockon-platform
pnpm add ethers@^6.15.0
```

### 6.2 Copy Contract ABIs
```bash
mkdir -p src/contracts/abis
cp ../blockchain/deployments/sepolia/abis/*.abi.json src/contracts/abis/
```

### 6.3 Update Contract Configuration
Create `src/contracts/config.ts`:

```typescript
export const SEPOLIA_CHAIN_ID = 11155111;

export const CONTRACT_ADDRESSES = {
  InvestmentPool: '0x...', // From deployment output
  PortfolioTracker: '0x...', // From deployment output
  PredictionMarket: '0x...', // From deployment output
  DeFiIntegration: '0x...', // From deployment output
};
```

### 6.4 Implement Contract Hooks
Follow `/docs/blockchain/frontend-integration.md` to:
- Create `useWeb3` hook
- Create contract-specific hooks
- Build UI components

## Step 7: Initial Contract Setup

### 7.1 Create Investment Pool
Using Etherscan's Write Contract interface:
1. Visit InvestmentPool contract on Etherscan
2. Connect your wallet (deployment wallet)
3. Call `createPool("AI Prediction Strategy")`
4. Confirm transaction

### 7.2 Fund DeFi Integration
Send test ETH to DeFiIntegration contract for yield distribution:
```
Address: [DeFiIntegration contract address]
Amount: 0.1 ETH
```

### 7.3 Initialize Portfolio Tracker Prices
The contract comes with default prices for:
- BTC: $45,000
- ETH: $2,500
- AAPL: $175
- TSLA: $240
- GOOGL: $140

Update as needed using `updatePrice()` function.

## Step 8: Testing

### 8.1 Test in Hardhat Console
```bash
cd /workspace/blockchain
pnpm exec hardhat console --network sepolia
```

```javascript
const InvestmentPool = await ethers.getContractAt(
  "InvestmentPool",
  "0x..." // Your deployed address
);

// Test deposit
await InvestmentPool.deposit(0, { value: ethers.parseEther("0.01") });

// Check pool info
const info = await InvestmentPool.getPoolInfo(0);
console.log(info);
```

### 8.2 Test in Frontend
1. Start React dev server: `pnpm dev`
2. Connect MetaMask to Sepolia
3. Test wallet connection
4. Test contract interactions:
   - Deposit to pool
   - Create portfolio
   - Place prediction bet
   - Deposit to DeFi strategy

## Troubleshooting

### Issue: Deployment Fails
**Solution:**
- Check wallet has sufficient ETH (need ~0.3 ETH)
- Verify RPC URL is correct
- Check network connectivity

### Issue: Verification Fails
**Solution:**
- Wait 2-3 minutes after deployment
- Verify Etherscan API key is correct
- Check constructor arguments match deployment

### Issue: Frontend Can't Connect
**Solution:**
- Verify contract addresses in config.ts
- Check MetaMask is on Sepolia network
- Ensure ABIs are correctly copied

### Issue: Transaction Fails
**Solution:**
- Check gas settings
- Verify function parameters are correct
- Ensure wallet has sufficient ETH
- Check contract state (e.g., pool is active)

## Gas Costs (Approximate)

- InvestmentPool deployment: ~2,500,000 gas (~0.02 ETH)
- PortfolioTracker deployment: ~3,000,000 gas (~0.025 ETH)
- PredictionMarket deployment: ~2,800,000 gas (~0.023 ETH)
- DeFiIntegration deployment: ~3,200,000 gas (~0.027 ETH)

**Total deployment cost:** ~0.095 ETH on Sepolia

Transaction costs:
- Deposit: ~50,000 gas
- Claim yield: ~60,000 gas
- Create portfolio: ~150,000 gas
- Add asset: ~100,000 gas

## Monitoring & Maintenance

### View Transactions
```
Sepolia Etherscan: https://sepolia.etherscan.io/
Search by contract address or transaction hash
```

### Monitor Events
Use ethers.js event listeners:
```typescript
contract.on("Deposited", (user, poolId, amount) => {
  console.log(`User ${user} deposited ${amount} to pool ${poolId}`);
});
```

### Update Price Oracle (PortfolioTracker)
```bash
# Via Etherscan Write Contract
updatePrice("BTC", ethers.parseEther("46000"))
```

### Distribute Yield (InvestmentPool)
```bash
# Via Etherscan Write Contract
distributeYield(0, { value: ethers.parseEther("0.05") })
```

## Security Checklist

- [ ] Private keys stored securely (never in code)
- [ ] Environment variables not committed to git
- [ ] Contract addresses verified on Etherscan
- [ ] Owner functions restricted (onlyOwner modifier)
- [ ] Test all functions before mainnet deployment
- [ ] Consider professional audit for mainnet

## Next Steps

1. **Complete frontend integration**
   - Implement all contract hooks
   - Build comprehensive UI
   - Add transaction history

2. **Add advanced features**
   - Real-time price updates
   - Event-driven notifications
   - Transaction receipts

3. **Prepare for mainnet**
   - Security audit
   - Gas optimization review
   - Deployment checklist

## Support Resources

- **Hardhat Docs:** https://hardhat.org/docs
- **Ethers.js Docs:** https://docs.ethers.org/v6/
- **Sepolia Testnet:** https://sepolia.dev/
- **MetaMask Guide:** https://metamask.io/faqs/
- **Infura Docs:** https://docs.infura.io/

## Conclusion

Your STOCKON blockchain infrastructure is now deployed and ready for integration. The smart contracts provide:
- Investment pool management
- Portfolio tracking
- Prediction markets
- DeFi yield farming

All transparently on the Sepolia blockchain, validating your investment platform's capabilities to potential investors.
