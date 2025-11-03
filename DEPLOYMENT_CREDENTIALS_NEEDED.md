# STOCKON Blockchain Infrastructure - Deployment Instructions

## Overview
Complete smart contract infrastructure is ready for deployment to Sepolia testnet. This document provides the deployment procedure and credentials needed.

## What's Been Built

### Smart Contracts (4 contracts, 1,170 lines)
1. **InvestmentPool.sol** - Pool user funds with automated 5% APY yield distribution
2. **PortfolioTracker.sol** - Multi-asset portfolio tracking with performance metrics
3. **PredictionMarket.sol** - AI prediction accuracy betting with automated settlements
4. **DeFiIntegration.sol** - Yield farming strategies (Aave, Compound, Curve)

### Frontend Integration (Complete)
- Web3Context provider for wallet connection
- WalletConnect component (MetaMask integration)
- BlockchainInvestment component (4-tab interface)
- Contract configuration setup
- TypeScript declarations

### Infrastructure
- Hardhat 2.26.5 environment
- Deployment scripts (ES modules)
- Verification automation
- ABI export scripts

## Required Credentials

To deploy the smart contracts, I need the following from you:

### 1. Sepolia RPC URL
**Get from:** https://infura.io or https://www.alchemy.com

Steps:
1. Create free account at Infura or Alchemy
2. Create new project
3. Select "Ethereum" network
4. Copy the Sepolia RPC endpoint URL

**Format:** `https://sepolia.infura.io/v3/YOUR_PROJECT_ID`

### 2. Deployment Wallet Private Key
**Important:** Use a NEW wallet created specifically for deployment

Steps:
1. Open MetaMask
2. Create new account (Account menu > Create Account)
3. Export private key (Account menu > Account Details > Export Private Key)
4. Copy the private key (starts with `0x`)

**Format:** `0x...64 characters...`

### 3. Etherscan API Key
**Get from:** https://etherscan.io/apis

Steps:
1. Create free account at Etherscan
2. Navigate to API Keys section
3. Create new API key
4. Copy the API key

**Format:** `YOUR_ETHERSCAN_API_KEY`

### 4. Sepolia Test ETH
**Get from:** https://sepoliafaucet.com/

Steps:
1. Visit Sepolia faucet
2. Enter your deployment wallet address
3. Request test ETH (need ~0.5 ETH for deployment)
4. Wait for confirmation

## Deployment Process

Once you provide the credentials, I will:

### Step 1: Configure Environment
```bash
cd /workspace/blockchain
nano .env
```

Add:
```env
SEPOLIA_RPC_URL=<your_rpc_url>
PRIVATE_KEY=<your_private_key>
ETHERSCAN_API_KEY=<your_api_key>
```

### Step 2: Compile Contracts
```bash
pnpm compile
```

Expected: 4 contracts compiled successfully

### Step 3: Deploy to Sepolia
```bash
pnpm deploy:sepolia
```

This will:
- Deploy all 4 contracts
- Save addresses to `deployments/sepolia/deployments.json`
- Display deployment summary with contract addresses

### Step 4: Verify on Etherscan
```bash
# Wait 1-2 minutes, then:
pnpm verify:sepolia
```

This will:
- Verify all 4 contracts
- Make them viewable on Etherscan
- Enable "Read/Write Contract" interface

### Step 5: Export ABIs
```bash
pnpm export-abis
```

This will copy ABIs for frontend integration

### Step 6: Update Frontend Configuration
Update `/stockon-platform/src/contracts/config.ts` with deployed contract addresses:

```typescript
export const CONTRACT_ADDRESSES = {
  InvestmentPool: '0x...', // From deployment output
  PortfolioTracker: '0x...', // From deployment output
  PredictionMarket: '0x...', // From deployment output
  DeFiIntegration: '0x...', // From deployment output
};
```

### Step 7: Build & Deploy Frontend
```bash
cd /workspace/stockon-platform
pnpm build
# Deploy to your hosting (Vercel, Netlify, etc.)
```

## Expected Costs

### Deployment (One-time)
- InvestmentPool: ~0.02 ETH
- PortfolioTracker: ~0.025 ETH
- PredictionMarket: ~0.023 ETH
- DeFiIntegration: ~0.027 ETH
- **Total:** ~0.095 ETH (free test ETH on Sepolia)

### Transaction Costs (Per Use)
- Deposit to pool: ~$0.10
- Create portfolio: ~$0.30
- Place prediction bet: ~$0.20
- Claim yield: ~$0.12

(All costs in Sepolia test ETH - free for testing)

## What Happens After Deployment

### Immediate Benefits
1. **Live Smart Contracts**
   - Viewable on Sepolia Etherscan
   - Transparent, verifiable code
   - Real blockchain transactions

2. **Investor Validation**
   - Show contracts on Etherscan
   - Demonstrate real blockchain integration
   - Prove technical capabilities

3. **Functional Platform**
   - Users can connect MetaMask
   - Deposit funds into pools
   - Track portfolios on-chain
   - Place prediction bets
   - Farm yield from DeFi

### Frontend Integration
The React frontend will connect to your deployed contracts:
- Wallet connection via MetaMask
- Real-time blockchain data
- Transaction execution
- Event monitoring

## Next Steps After You Provide Credentials

1. **Deploy Contracts** (~30 minutes)
   - Compile contracts
   - Deploy to Sepolia
   - Verify on Etherscan
   - Export ABIs

2. **Initial Setup** (~15 minutes)
   - Create first investment pool
   - Fund DeFi integration contract
   - Set initial portfolio prices

3. **Frontend Integration** (~30 minutes)
   - Update contract addresses
   - Copy ABIs to frontend
   - Build and test
   - Deploy updated frontend

4. **Testing** (~1 hour)
   - Test all contract functions
   - Verify transactions on Etherscan
   - Check frontend integration
   - Document any issues

## Security Notes

### Credential Security
- **NEVER commit `.env` file** to git
- **Use separate wallet** for deployment (not your personal wallet)
- **Keep private keys secure** (treat like passwords)
- **Limit test ETH** (only what's needed for deployment)

### Contract Security
- All contracts have:
  - Reentrancy protection
  - Access control (owner-only functions)
  - Input validation
  - Balance checks before transfers

### Testnet vs Mainnet
- **Current:** Sepolia testnet (safe for testing, free ETH)
- **Future:** Ethereum mainnet (requires real ETH, security audit recommended)

## Troubleshooting

### If Deployment Fails
- Check wallet has sufficient ETH (~0.5 ETH)
- Verify RPC URL is correct and working
- Ensure private key format is correct (starts with 0x)
- Check network connectivity

### If Verification Fails
- Wait 2-3 minutes after deployment
- Verify Etherscan API key is correct
- Check constructor arguments match
- Retry verification command

### If Frontend Can't Connect
- Verify contract addresses are correct
- Check MetaMask is on Sepolia network
- Ensure ABIs are copied correctly
- Check browser console for errors

## Ready to Deploy?

Please provide the following in your response:

```
1. Sepolia RPC URL: https://sepolia.infura.io/v3/...
2. Deployment Wallet Private Key: 0x...
3. Deployment Wallet Address: 0x... (for faucet)
4. Etherscan API Key: ...
5. Test ETH Status: [ ] Requested / [ ] Received
```

Alternatively, if you prefer to deploy yourself:
1. Follow `/workspace/docs/blockchain/deployment-guide.md`
2. Use the credentials above
3. Run the commands in Step-by-step guide

---

**Note:** All credentials will be used ONLY for Sepolia testnet deployment. After deployment, you can rotate/revoke them if needed.

**Est. Time:** 1-2 hours from credentials to live contracts
**Output:** Fully deployed and verified smart contracts on Sepolia testnet
