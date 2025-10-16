const { ethers } = require("ethers");

async function main() {
  const scopeSeed = "my-webapp-v1";
  const hubV2Address = "0x16ECBA51e18a4a7e61fdC417f0d47AFEeDfbed74";
  const deployerAddress = "0x3d7178De2A7d863629d429635db30A687A0A2f65";
  
  const scope = ethers.keccak256(
    ethers.solidityPacked(
      ["string", "address", "address"],
      [scopeSeed, hubV2Address, deployerAddress]
    )
  );
  
  console.log("📋 Scope Calculation Details:");
  console.log("━".repeat(50));
  console.log("🌱 Scope Seed:", scopeSeed);
  console.log("🏛️  Hub Address:", hubV2Address);
  console.log("👤 Deployer:", deployerAddress);
  console.log("🔑 Your Scope:", scope);
}

main().catch(console.error);