// Contract addresses will be updated after deployment
export const SEPOLIA_CHAIN_ID = 11155111;

export const CONTRACT_ADDRESSES = {
  InvestmentPool: import.meta.env.VITE_INVESTMENT_POOL_ADDRESS || '',
  PortfolioTracker: import.meta.env.VITE_PORTFOLIO_TRACKER_ADDRESS || '',
  PredictionMarket: import.meta.env.VITE_PREDICTION_MARKET_ADDRESS || '',
  DeFiIntegration: import.meta.env.VITE_DEFI_INTEGRATION_ADDRESS || '',
};

export const SEPOLIA_RPC = 'https://sepolia.infura.io/v3/';

// Placeholder ABIs - will be populated after contract compilation
export const INVESTMENT_POOL_ABI = [];
export const PORTFOLIO_TRACKER_ABI = [];
export const PREDICTION_MARKET_ABI = [];
export const DEFI_INTEGRATION_ABI = [];
