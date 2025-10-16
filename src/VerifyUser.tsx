declare global {
  interface Window {
    ethereum?: any;
  }
}

import { useEffect, useState } from 'react'
import { ethers } from 'ethers'

// Contract ABI - just the functions we need
const CONTRACT_ABI = [
  "function isVerified(address user) external view returns (bool)",
  "function verificationTimestamp(address user) external view returns (uint256)",
  "function checkVerification(address user) external returns (bool verified, uint256 timestamp)",
  "function gatedFunction() external"
];

const CONTRACT_ADDRESS = "0x058c662e55E370Fd8Fa7c2d3DFfA4c4611996f4F";

export default function VerifyUser() {
  const [userAddress, setUserAddress] = useState<string | null>(null)
  const [isVerified, setIsVerified] = useState<boolean>(false)
  const [verificationTimestamp, setVerificationTimestamp] = useState<number>(0)
  const [contract, setContract] = useState<ethers.Contract | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [isCallingGated, setIsCallingGated] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [txHash, setTxHash] = useState<string | null>(null)

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError("Please install MetaMask");
      return;
    }

    setIsConnecting(true);
    setError(null);
    
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      await browserProvider.send("eth_requestAccounts", []);
      const signer = await browserProvider.getSigner();
      const address = await signer.getAddress();
      
      // Create contract instance
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      
      setUserAddress(address);
      setContract(contractInstance);
      console.log('Connected wallet:', address);
      
      // Auto-check verification status
      await checkVerificationStatus(contractInstance, address);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setError("Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const checkVerificationStatus = async (contractInstance?: ethers.Contract, address?: string) => {
    if (!contract && !contractInstance) return;
    if (!userAddress && !address) return;

    setIsChecking(true);
    setError(null);

    try {
      const contractToUse = contractInstance || contract!;
      const addressToUse = address || userAddress!;

      // Check verification status (view function - no gas cost)
      const verified = await contractToUse.isVerified(addressToUse);
      const timestamp = await contractToUse.verificationTimestamp(addressToUse);

      setIsVerified(verified);
      setVerificationTimestamp(Number(timestamp));

      console.log('Verification status:', { verified, timestamp: Number(timestamp) });
    } catch (error) {
      console.error('Error checking verification:', error);
      setError("Failed to check verification status");
    } finally {
      setIsChecking(false);
    }
  };

  const callGatedFunction = async () => {
    if (!contract || !userAddress) return;

    setIsCallingGated(true);
    setError(null);
    setTxHash(null);

    try {
      const tx = await contract.gatedFunction();
      setTxHash(tx.hash);
      console.log('Transaction sent:', tx.hash);
      
      // Wait for confirmation
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      setError(null);
    } catch (error: any) {
      console.error('Error calling gated function:', error);
      if (error.message.includes("User not verified")) {
        setError("You must complete verification first!");
      } else {
        setError("Failed to call gated function");
      }
    } finally {
      setIsCallingGated(false);
    }
  };

  const formatTimestamp = (timestamp: number) => {
    if (timestamp === 0) return "Never";
    return new Date(timestamp * 1000).toLocaleString();
  };

  const disconnectWallet = () => {
    setUserAddress(null);
    setContract(null);
    setIsVerified(false);
    setVerificationTimestamp(0);
    setError(null);
    setTxHash(null);
  };

  // No wallet connected
  if (!userAddress) {
    return (
      <div style={{ 
        padding: '20px', 
        background: '#f8f9fa', 
        border: '1px solid #dee2e6', 
        borderRadius: '8px',
        textAlign: 'center',
        maxWidth: '500px',
        margin: '20px auto'
      }}>
        <h3 style={{ color: '#495057', margin: '0 0 15px 0' }}>
          🔍 User Verification Checker
        </h3>
        <p style={{ color: '#6c757d', marginBottom: '20px' }}>
          Connect your wallet to check if you're verified with Self Protocol
        </p>
        <button 
          onClick={connectWallet}
          disabled={isConnecting}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '6px',
            cursor: isConnecting ? 'not-allowed' : 'pointer',
            opacity: isConnecting ? 0.6 : 1,
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      </div>
    );
  }

  // Wallet connected - show verification status
  return (
    <div style={{ 
      padding: '25px', 
      background: '#ffffff', 
      border: '1px solid #dee2e6', 
      borderRadius: '8px',
      maxWidth: '600px',
      margin: '20px auto',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ color: '#495057', margin: '0 0 20px 0', textAlign: 'center' }}>
        🔍 Verification Status
      </h3>

      {/* User Info */}
      <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '6px' }}>
        <p style={{ margin: '0 0 10px 0' }}>
          <strong>Address:</strong> <code>{userAddress}</code>
        </p>
        <p style={{ margin: '0 0 10px 0' }}>
          <strong>Contract:</strong> <code>{CONTRACT_ADDRESS}</code>
        </p>
      </div>

      {/* Verification Status */}
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        background: isVerified ? '#d4edda' : '#f8d7da', 
        borderRadius: '6px',
        border: `1px solid ${isVerified ? '#c3e6cb' : '#f5c6cb'}`
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <span style={{ fontSize: '24px' }}>{isVerified ? '✅' : '❌'}</span>
          <h4 style={{ margin: 0, color: isVerified ? '#155724' : '#721c24' }}>
            {isVerified ? 'Verified User' : 'Not Verified'}
          </h4>
        </div>
        <p style={{ margin: 0, color: isVerified ? '#155724' : '#721c24' }}>
          <strong>Verified At:</strong> {formatTimestamp(verificationTimestamp)}
        </p>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button 
          onClick={() => checkVerificationStatus()}
          disabled={isChecking}
          style={{
            background: '#17a2b8',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '5px',
            cursor: isChecking ? 'not-allowed' : 'pointer',
            opacity: isChecking ? 0.6 : 1
          }}
        >
          {isChecking ? 'Checking...' : 'Refresh Status'}
        </button>

        <button 
          onClick={callGatedFunction}
          disabled={isCallingGated || !isVerified}
          style={{
            background: isVerified ? '#28a745' : '#6c757d',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '5px',
            cursor: (isCallingGated || !isVerified) ? 'not-allowed' : 'pointer',
            opacity: (isCallingGated || !isVerified) ? 0.6 : 1
          }}
        >
          {isCallingGated ? 'Calling...' : 'Call Gated Function'}
        </button>

        <button 
          onClick={disconnectWallet}
          style={{
            background: '#6c757d',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Disconnect
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#f8d7da', 
          border: '1px solid #f5c6cb', 
          borderRadius: '5px',
          color: '#721c24'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Transaction Hash */}
      {txHash && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: '#d1ecf1', 
          border: '1px solid #bee5eb', 
          borderRadius: '5px',
          color: '#0c5460'
        }}>
          <strong>Transaction:</strong>{' '}
          <a 
            href={`https://celoscan.io/tx/${txHash}`} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#0c5460' }}
          >
            {txHash.substring(0, 10)}...{txHash.substring(txHash.length - 8)}
          </a>
        </div>
      )}

      {/* Help Text */}
      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        background: '#e9ecef', 
        borderRadius: '6px',
        fontSize: '14px',
        color: '#6c757d'
      }}>
        <p style={{ margin: '0 0 10px 0' }}>
          <strong>How it works:</strong>
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          <li>Use the QR component to complete Self Protocol verification first</li>
          <li>Once verified, you can call gated functions</li>
          <li>Verification status is stored on-chain permanently</li>
        </ul>
      </div>
    </div>
  );
}