import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

/**
 * Hardhat Ignition module for deploying SelfZKVerification contract
 * 
 * Usage:
 * npx hardhat ignition deploy ignition/modules/SelfZKVerification.ts --network <network-name>
 */

const SelfZKVerificationModule = buildModule("SelfZKVerificationModule", (m) => {
  // Configuration parameters
  // Hub V2 Addresses:
  // - Celo Mainnet: Get from Self docs
  // - Celo Sepolia (testnet): Get from Self docs
  // - Base Mainnet: Get from Self docs
  const hubV2Address = m.getParameter(
    "hubV2Address",
    "0x16ECBA51e18a4a7e61fdC417f0d47AFEeDfbed74" 
  );

  // Your unique app identifier (keep it short, ≤31 ASCII bytes)
  const scopeSeed = m.getParameter(
    "scopeSeed",
    "test-scope-seed"
  );

  // Verification config parameters
  const olderThan = m.getParameter("olderThan", 18);
  const forbiddenCountries = m.getParameter("forbiddenCountries", []);
  const ofacEnabled = m.getParameter("ofacEnabled", false);

  // Create the verification config struct
  const verificationConfig = {
    olderThan,
    forbiddenCountries,
    ofacEnabled,
  };

  // Deploy the contract
  const selfZKVerification = m.contract("SelfZKVerification", [
    hubV2Address,
    scopeSeed,
    verificationConfig,
  ]);

  // Return the deployed contract for reference
  return { selfZKVerification };
});

export default SelfZKVerificationModule;