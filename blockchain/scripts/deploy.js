const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting STOCKON Smart Contract Deployment to Sepolia...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString(), "\n");

  const deployments = {};

  // 1. Deploy InvestmentPool
  console.log("Deploying InvestmentPool...");
  const InvestmentPool = await hre.ethers.getContractFactory("InvestmentPool");
  const investmentPool = await InvestmentPool.deploy();
  await investmentPool.waitForDeployment();
  const investmentPoolAddress = await investmentPool.getAddress();
  console.log("InvestmentPool deployed to:", investmentPoolAddress);
  deployments.InvestmentPool = investmentPoolAddress;

  // 2. Deploy PortfolioTracker
  console.log("\nDeploying PortfolioTracker...");
  const PortfolioTracker = await hre.ethers.getContractFactory("PortfolioTracker");
  const portfolioTracker = await PortfolioTracker.deploy();
  await portfolioTracker.waitForDeployment();
  const portfolioTrackerAddress = await portfolioTracker.getAddress();
  console.log("PortfolioTracker deployed to:", portfolioTrackerAddress);
  deployments.PortfolioTracker = portfolioTrackerAddress;

  // 3. Deploy PredictionMarket
  console.log("\nDeploying PredictionMarket...");
  const PredictionMarket = await hre.ethers.getContractFactory("PredictionMarket");
  const predictionMarket = await PredictionMarket.deploy();
  await predictionMarket.waitForDeployment();
  const predictionMarketAddress = await predictionMarket.getAddress();
  console.log("PredictionMarket deployed to:", predictionMarketAddress);
  deployments.PredictionMarket = predictionMarketAddress;

  // 4. Deploy DeFiIntegration
  console.log("\nDeploying DeFiIntegration...");
  const DeFiIntegration = await hre.ethers.getContractFactory("DeFiIntegration");
  const defiIntegration = await DeFiIntegration.deploy();
  await defiIntegration.waitForDeployment();
  const defiIntegrationAddress = await defiIntegration.getAddress();
  console.log("DeFiIntegration deployed to:", defiIntegrationAddress);
  deployments.DeFiIntegration = defiIntegrationAddress;

  // Save deployment addresses
  const deploymentsDir = path.join(__dirname, "../deployments/sepolia");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const deploymentData = {
    network: "sepolia",
    chainId: 11155111,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    contracts: deployments
  };

  fs.writeFileSync(
    path.join(deploymentsDir, "deployments.json"),
    JSON.stringify(deploymentData, null, 2)
  );

  console.log("\n=== Deployment Summary ===");
  console.log("Network: Sepolia Testnet");
  console.log("Deployer:", deployer.address);
  console.log("\nContract Addresses:");
  console.log("- InvestmentPool:", deployments.InvestmentPool);
  console.log("- PortfolioTracker:", deployments.PortfolioTracker);
  console.log("- PredictionMarket:", deployments.PredictionMarket);
  console.log("- DeFiIntegration:", deployments.DeFiIntegration);

  console.log("\nDeployment data saved to:", path.join(deploymentsDir, "deployments.json"));

  console.log("\n=== Next Steps ===");
  console.log("1. Wait 1-2 minutes for Etherscan to index the contracts");
  console.log("2. Run verification: pnpm run verify:sepolia");
  console.log("3. Fund DeFiIntegration contract for yield distribution");
  console.log("4. Create initial investment pools and strategies");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
