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
    event ContractInitialized(
        address indexed hubV2Address,
        string scopeSeed, // ✅ Changed back to string
        bytes32 indexed verificationConfigId
    );
    
    event VerificationConfigSet(
        bytes32 indexed configId,
        uint256 timestamp
    );
    
    event UserVerified(
        address indexed user,
        uint256 timestamp,
        uint256 nullifier
    );
    
    event VerificationAttempted(
        address indexed user,
        bool success,
        string reason
    );
    
    event UserDataProcessed(
        address indexed extractedUser,
        uint256 userDataLength,
        bytes32 indexed nullifier
    );
    
    event GatedFunctionAccessed(
        address indexed user,
        uint256 timestamp
    );
    
    event VerificationChecked(
        address indexed user,
        address indexed checker,
        bool isVerified,
        uint256 timestamp
    );

    /**
     * @notice Constructor to initialize the contract
     * @param hubV2Address Address of the Identity Verification Hub V2
     * @param scopeSeed Unique identifier for your app (e.g., "my-dapp-v1")
     * @param _verificationConfig Configuration for what to verify (age, countries, etc.)
     */
    constructor(
        address hubV2Address,
        string memory scopeSeed,  // ✅ Back to string
        SelfUtils.UnformattedVerificationConfigV2 memory _verificationConfig
    ) SelfVerificationRoot(hubV2Address, scopeSeed) {
        hubV2Address = hubV2Address;
        
        verificationConfig = SelfUtils.formatVerificationConfigV2(_verificationConfig);
        verificationConfigId = IIdentityVerificationHubV2(hubV2Address)
            .setVerificationConfigV2(verificationConfig);
        
        emit VerificationConfigSet(verificationConfigId, block.timestamp);
        emit ContractInitialized(hubV2Address, scopeSeed, verificationConfigId);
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
     * @param userData Optional data passed from your webapp (should contain user address)
     */
    function customVerificationHook(
        ISelfVerificationRoot.GenericDiscloseOutputV2 memory output,
        bytes memory userData
    ) internal override {
        // Validate userData length
        if (userData.length < 20) {
            emit VerificationAttempted(
                address(0), 
                false, 
                "Invalid userData: address required"
            );
            revert("Invalid userData: address required");
        }

        address user;
        try this.extractUserAddress(userData) returns (address extractedUser) {
            user = extractedUser;
            emit UserDataProcessed(user, userData.length, bytes32(output.nullifier));
        } catch {
            emit VerificationAttempted(
                address(0), 
                false, 
                "Failed to extract user address"
            );
            revert("Failed to extract user address");
        }

        if (user == address(0)) {
            emit VerificationAttempted(user, false, "Invalid user address: zero address");
            revert("Invalid user address");
        }

        // Mark user as verified
        isVerified[user] = true;
        verificationTimestamp[user] = block.timestamp;

        // Emit success events
        emit VerificationAttempted(user, true, "Verification successful");
        emit UserVerified(user, block.timestamp, output.nullifier);

        // Add your custom logic here:
        // - Mint an NFT
        // - Add to allowlist
        // - Grant access to features
        // - etc.
    }

    /**
     * @notice External function to extract user address (for try-catch in hook)
     * @param userData Bytes containing user address
     * @return user Extracted address
     */
    function extractUserAddress(bytes memory userData) external pure returns (address user) {
        if (userData.length == 20) {
            // If userData is exactly 20 bytes, treat as raw address
            assembly {
                user := mload(add(userData, 20))
            }
        } else {
            // If userData is longer, assume it's ABI-encoded
            user = abi.decode(userData, (address));
        }
    }

    /**
     * @notice Check if a user is verified
     * @param user Address to check
     * @return bool True if user has been verified
     */
    function checkVerification(address user) external returns (bool) {
        bool verified = isVerified[user];
        emit VerificationChecked(user, msg.sender, verified, block.timestamp);
        return verified;
    }

    /**
     * @notice Check if a user is verified (view function without events)
     * @param user Address to check
     * @return bool True if user has been verified
     */
    function checkVerificationView(address user) external view returns (bool) {
        return isVerified[user];
    }

    /**
     * @notice Example gated function - only verified users can call
     */
    function gatedFunction() external returns (string memory) {
        if (!isVerified[msg.sender]) {
            emit VerificationAttempted(msg.sender, false, "User not verified for gated function");
            revert("User not verified");
        }
        
        emit GatedFunctionAccessed(msg.sender, block.timestamp);
        return "Success! You are verified.";
    }

    /**
     * @notice Get verification details for a user
     * @param user Address to check
     * @return verified Whether user is verified
     * @return timestamp When user was verified (0 if not verified)
     */
    function getVerificationDetails(address user) external view returns (bool verified, uint256 timestamp) {
        return (isVerified[user], verificationTimestamp[user]);
    }
}
