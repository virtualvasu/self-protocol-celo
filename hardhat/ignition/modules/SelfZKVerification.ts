import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const SelfZKVerificationModule = buildModule("SelfZKVerificationModule", (m) => {
  const hubV2Address = m.getParameter(
    "hubV2Address",
    "0x16ECBA51e18a4a7e61fdC417f0d47AFEeDfbed74"
  );

  // Keep as string - SelfVerificationRoot will handle the conversion internally
  const scopeSeed = m.getParameter(
    "scopeSeed", 
    "my-dapp-celo-v1" // ✅ Keep as string
  );

  const olderThan = m.getParameter("olderThan", 18);
  const forbiddenCountries = m.getParameter("forbiddenCountries", []);
  const ofacEnabled = m.getParameter("ofacEnabled", true);

  const verificationConfig = {
    olderThan,
    forbiddenCountries,
    ofacEnabled,
  };

  const selfZKVerification = m.contract("SelfZKVerification", [
    hubV2Address,
    scopeSeed,  // ✅ Now string again
    verificationConfig,
  ]);

  return { selfZKVerification };
});

export default SelfZKVerificationModule;