# How to Create a Deployment Private Key

## Method 1: Create New MetaMask Account (Recommended)

### Step 1: Install MetaMask
- Go to https://metamask.io/
- Install the browser extension
- Create a new wallet or import existing one

### Step 2: Create New Account for Deployment
1. Open MetaMask extension
2. Click your account avatar (top right)
3. Select "Create Account"
4. Name it "STOCKON Deployment" or similar
5. Click "Create Account"

### Step 3: Export Private Key
1. Click the three dots (...) next to your new account
2. Select "Account details"
3. Click "Export private key"
4. Enter your password
5. Copy the private key (starts with `0x`, followed by 64 characters)
6. **IMPORTANT**: Never share this private key publicly!

### Step 4: Get Test ETH
1. Go to https://sepoliafaucet.com/
2. Enter your wallet address (0x...)
3. Request ~0.5 ETH testnet tokens
4. Wait 1-2 minutes for confirmation

## Method 2: Generate via MetaMask (Alternative)

If you already have a MetaMask account:
1. Go to "My Accounts" 
2. Select the account you want to use
3. Click the three dots (...)
4. Select "Export private key"
5. Follow the same steps as above

## Security Notes
- ✅ Use a separate account for deployment only
- ✅ Keep private key secure and never commit to Git
- ✅ Deploy to testnet first (Sepolia) before mainnet
- ✅ Consider using a hardware wallet for production

## What You'll Get
- **Private Key**: `0x[64-character hex string]` (this is your DEPLOYMENT_PRIVATE_KEY)
- **Wallet Address**: `0x[40-character address]` (this is your testnet wallet)
- **Test ETH**: ~0.5 Sepolia ETH for gas fees