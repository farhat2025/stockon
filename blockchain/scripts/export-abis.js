const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Exporting Contract ABIs for Frontend Integration...\n");

  const contracts = [
    "InvestmentPool",
    "PortfolioTracker",
    "PredictionMarket",
    "DeFiIntegration"
  ];

  const abisDir = path.join(__dirname, "../deployments/sepolia/abis");
  if (!fs.existsSync(abisDir)) {
    fs.mkdirSync(abisDir, { recursive: true });
  }

  for (const contractName of contracts) {
    const artifactPath = path.join(
      __dirname,
      `../artifacts/contracts/${contractName}.sol/${contractName}.json`
    );

    if (fs.existsSync(artifactPath)) {
      const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
      
      // Save full artifact
      fs.writeFileSync(
        path.join(abisDir, `${contractName}.json`),
        JSON.stringify(artifact, null, 2)
      );

      // Save ABI only
      fs.writeFileSync(
        path.join(abisDir, `${contractName}.abi.json`),
        JSON.stringify(artifact.abi, null, 2)
      );

      console.log(`Exported ${contractName} ABI`);
    } else {
      console.log(`Warning: ${contractName} artifact not found`);
    }
  }

  console.log("\nABIs exported to:", abisDir);
  console.log("\nThese files can be used in the React frontend for contract interaction.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
