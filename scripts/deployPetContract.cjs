const hre = require("hardhat");
const fs = require("fs");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying StreamaPetEcosystem with account:", deployer.address);

  const Factory = await hre.ethers.getContractFactory("StreamaPetEcosystem");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const networkName = hre.network.name;
  console.log(`StreamaPetEcosystem deployed to ${networkName}: ${address}`);

  const configContent = `export const STREAMA_PET_CONTRACT = {
  network: "${networkName}",
  address: "${address}",
} as const;\n`;

  fs.writeFileSync("client/src/lib/petContractConfig.ts", configContent);
  console.log("Saved contract address to client/src/lib/petContractConfig.ts");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
