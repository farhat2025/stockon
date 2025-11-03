const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting contract verification on Etherscan...\n");

  const deploymentsPath = path.join(__dirname, "../deployments/sepolia/deployments.json");
  
  if (!fs.existsSync(deploymentsPath)) {
    console.error("Error: Deployment data not found. Please deploy contracts first.");
    process.exit(1);
  }

  const deploymentData = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
  const contracts = deploymentData.contracts;

  console.log("Verifying contracts on Sepolia Etherscan...\n");

  // Verify InvestmentPool
  try {
    console.log("Verifying InvestmentPool...");
    await hre.run("verify:verify", {
      address: contracts.InvestmentPool,
      constructorArguments: [],
    });
    console.log("InvestmentPool verified successfully\n");
  } catch (error) {
    console.log("InvestmentPool verification error:", error.message, "\n");
  }

  // Verify PortfolioTracker
  try {
    console.log("Verifying PortfolioTracker...");
    await hre.run("verify:verify", {
      address: contracts.PortfolioTracker,
      constructorArguments: [],
    });
    console.log("PortfolioTracker verified successfully\n");
  } catch (error) {
    console.log("PortfolioTracker verification error:", error.message, "\n");
  }

  // Verify PredictionMarket
  try {
    console.log("Verifying PredictionMarket...");
    await hre.run("verify:verify", {
      address: contracts.PredictionMarket,
      constructorArguments: [],
    });
    console.log("PredictionMarket verified successfully\n");
  } catch (error) {
    console.log("PredictionMarket verification error:", error.message, "\n");
  }

  // Verify DeFiIntegration
  try {
    console.log("Verifying DeFiIntegration...");
    await hre.run("verify:verify", {
      address: contracts.DeFiIntegration,
      constructorArguments: [],
    });
    console.log("DeFiIntegration verified successfully\n");
  } catch (error) {
    console.log("DeFiIntegration verification error:", error.message, "\n");
  }

  console.log("\n=== Verification Complete ===");
  console.log("Check contract verification status on Etherscan:");
  console.log("- InvestmentPool:", `https://sepolia.etherscan.io/address/${contracts.InvestmentPool}#code`);
  console.log("- PortfolioTracker:", `https://sepolia.etherscan.io/address/${contracts.PortfolioTracker}#code`);
  console.log("- PredictionMarket:", `https://sepolia.etherscan.io/address/${contracts.PredictionMarket}#code`);
  console.log("- DeFiIntegration:", `https://sepolia.etherscan.io/address/${contracts.DeFiIntegration}#code`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
