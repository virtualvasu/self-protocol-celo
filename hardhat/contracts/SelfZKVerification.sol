// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {SelfVerificationRoot} from "@selfxyz/contracts/contracts/abstract/SelfVerificationRoot.sol";
import {ISelfVerificationRoot} from "@selfxyz/contracts/contracts/interfaces/ISelfVerificationRoot.sol";
import {SelfStructs} from "@selfxyz/contracts/contracts/libraries/SelfStructs.sol";
import {SelfUtils} from "@selfxyz/contracts/contracts/libraries/SelfUtils.sol";
import {IIdentityVerificationHubV2} from "@selfxyz/contracts/contracts/interfaces/IIdentityVerificationHubV2.sol";

/**
 * @title SelfZKVerification
 * @notice Simple contract for Self Protocol ZK verification
 * @dev Users scan QR code, get verified via Self app, and this contract validates the proof
 */
contract SelfZKVerification is SelfVerificationRoot {
    
    // Store verification config
    SelfStructs.VerificationConfigV2 public verificationConfig;
    bytes32 public verificationConfigId;
    
    // Track verified users
    mapping(address => bool) public isVerified;
    mapping(address => uint256) public verificationTimestamp;
    
    // Events
    event UserVerified(
        address indexed user,
        uint256 timestamp,
        uint256 nullifier
    );
    
    /**
     * @notice Constructor to initialize the contract
     * @param hubV2Address Address of the Identity Verification Hub V2
     * @param scopeSeed Unique identifier for your app (e.g., "my-dapp-v1")
     * @param _verificationConfig Configuration for what to verify (age, countries, etc.)
     */
    constructor(
        address hubV2Address,
        string memory scopeSeed,
        SelfUtils.UnformattedVerificationConfigV2 memory _verificationConfig
    ) SelfVerificationRoot(hubV2Address, scopeSeed) {
        // Format and register the verification config
        verificationConfig = SelfUtils.formatVerificationConfigV2(_verificationConfig);
        verificationConfigId = IIdentityVerificationHubV2(hubV2Address)
            .setVerificationConfigV2(verificationConfig);
    }
    
    /**
     * @notice Returns the config ID for verification
     * @dev Required override - tells hub which config to use
     */
    function getConfigId(
        bytes32 /* destinationChainId */,
        bytes32 /* userIdentifier */,
        bytes memory /* userDefinedData */
    ) public view override returns (bytes32) {
        return verificationConfigId;
    }
    
    /**
     * @notice Custom logic executed after successful verification
     * @dev This is called automatically by the hub after proof validation
     * @param output Verified attributes disclosed from the proof
     * @param userData Optional data passed from your webapp
     */
    function customVerificationHook(
        ISelfVerificationRoot.GenericDiscloseOutputV2 memory output,
        bytes memory userData
    ) internal override {
        // Extract user address from userData or use msg.sender
        address user = msg.sender;
        
        // Mark user as verified
        isVerified[user] = true;
        verificationTimestamp[user] = block.timestamp;
        
        // Emit event with verification details
        emit UserVerified(user, block.timestamp, output.nullifier);
        
        // Add your custom logic here:
        // - Mint an NFT
        // - Add to allowlist
        // - Grant access to features
        // - etc.
    }
    
    /**
     * @notice Check if a user is verified
     * @param user Address to check
     * @return bool True if user has been verified
     */
    function checkVerification(address user) external view returns (bool) {
        return isVerified[user];
    }
    
    /**
     * @notice Example gated function - only verified users can call
     */
    function gatedFunction() external view returns (string memory) {
        require(isVerified[msg.sender], "User not verified");
        return "Success! You are verified.";
    }
}