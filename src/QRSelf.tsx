declare global {
  interface Window {
    ethereum?: any;
  }
}

import { useEffect, useState } from 'react'
import { countries, SelfQRcodeWrapper, SelfAppBuilder } from '@selfxyz/qrcode'
import type { SelfApp } from '@selfxyz/qrcode'
import { ethers } from 'ethers'

export default function QRSelf() {
  const [selfApp, setSelfApp] = useState<SelfApp | null>(null)
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [verificationData, setVerificationData] = useState<{
    sessionId?: string;
    endpoint?: string;
  } | null>(null)
  const [userAddress, setUserAddress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError("Please install MetaMask");
      return;
    }

    setIsConnecting(true);
    setError(null);
    
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      const signer = await browserProvider.getSigner();
      const address = await signer.getAddress();
      
      setUserAddress(address);
      console.log('Connected wallet:', address);
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setError("Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    // Auto-connect if wallet is already connected
    const checkConnection = async () => {
      if (!window.ethereum) return;

      try {
        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await browserProvider.send("eth_accounts", []);
        
        if (accounts.length > 0) {
          const signer = await browserProvider.getSigner();
          const address = await signer.getAddress();
          setUserAddress(address);
        }
      } catch (error) {
        console.error('Error checking wallet connection:', error);
      }
    };

    checkConnection();
  }, []);

  useEffect(() => {
    if (!userAddress) return

    try {
      const userDataBytes = ethers.AbiCoder.defaultAbiCoder().encode(['address'], [userAddress])
      
      // Debug logging
      console.log('User Address:', userAddress)
      console.log('Encoded userData:', userDataBytes)
      
      const app = new SelfAppBuilder({
        version: 2,
        appName: 'Self Protocol Celo',
        scope: 'my-dapp-celo-v1',
        endpoint: '0x058c662e55E370Fd8Fa7c2d3DFfA4c4611996f4F', // ✅ Updated contract address
        logoBase64: 'https://i.postimg.cc/mrmVf9hm/self.png',
        userId: userAddress,
        endpointType: 'celo',
        userIdType: 'hex',
        userDefinedData: userDataBytes,
        disclosures: {
          minimumAge: 18,
          excludedCountries: [countries.CUBA, countries.IRAN, countries.NORTH_KOREA, countries.RUSSIA],
          nationality: true,
          gender: true,
        },
      }).build()

      setSelfApp(app)
      setError(null)
    } catch (err) {
      console.error('Error creating SelfApp:', err)
      setError('Failed to create verification QR code.')
    }
  }, [userAddress])

  const handleSuccessfulVerification = () => {
    console.log('Verification successful!')
    console.log('Session ID:', selfApp?.sessionId)
    console.log('Endpoint:', selfApp?.endpoint)
    
    setVerificationData({
      sessionId: selfApp?.sessionId,
      endpoint: selfApp?.endpoint,
    })
    setVerificationComplete(true)
  }

  const handleVerificationError = () => {
    console.error('Verification failed')
    setError('Verification failed. Please try again.')
  }

  const resetVerification = () => {
    setVerificationComplete(false)
    setVerificationData(null)
    setError(null)
  }

  const disconnectWallet = () => {
    setUserAddress(null)
    setSelfApp(null)
    setError(null)
    setVerificationComplete(false)
    setVerificationData(null)
  }

  // Error state
  if (error && !userAddress) {
    return (
      <div style={{ 
        padding: '20px', 
        background: '#f8d7da', 
        border: '1px solid #f5c6cb', 
        borderRadius: '5px',
        textAlign: 'center'
      }}>
        <h3 style={{ color: '#721c24', margin: '0 0 15px 0' }}>
          ❌ Error
        </h3>
        <p style={{ color: '#721c24', marginBottom: '15px' }}>{error}</p>
        <button 
          onClick={connectWallet}
          disabled={isConnecting}
          style={{
            background: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '5px',
            cursor: isConnecting ? 'not-allowed' : 'pointer',
            opacity: isConnecting ? 0.6 : 1
          }}
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      </div>
    )
  }

  // No wallet connected state
  if (!userAddress) {
    return (
      <div style={{ 
        padding: '20px', 
        background: '#e2e3e5', 
        border: '1px solid #d6d8db', 
        borderRadius: '5px',
        textAlign: 'center'
      }}>
        <h3 style={{ color: '#383d41', margin: '0 0 15px 0' }}>
          🔗 Connect Your Wallet
        </h3>
        <p style={{ color: '#383d41', marginBottom: '15px' }}>
          Please connect your wallet to generate a verification QR code
        </p>
        <button 
          onClick={connectWallet}
          disabled={isConnecting}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '5px',
            cursor: isConnecting ? 'not-allowed' : 'pointer',
            opacity: isConnecting ? 0.6 : 1,
            fontSize: '16px'
          }}
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      </div>
    )
  }

  // Success state
  if (verificationComplete) {
    return (
      <div style={{ 
        padding: '20px', 
        background: '#d4edda', 
        border: '1px solid #c3e6cb', 
        borderRadius: '5px',
        textAlign: 'center'
      }}>
        <h3 style={{ color: '#155724', margin: '0 0 15px 0' }}>
          ✅ Verification Successful!
        </h3>
        <div style={{ marginBottom: '15px' }}>
          <p><strong>User Address:</strong> {userAddress}</p>
          <p><strong>Session ID:</strong> {verificationData?.sessionId}</p>
          <p><strong>Endpoint:</strong> {verificationData?.endpoint}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button 
            onClick={resetVerification}
            style={{
              background: '#28a745',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Verify Again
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
      </div>
    )
  }

  // QR Code state
  if (selfApp && userAddress) {
    return (
      <div>
        <div style={{ marginBottom: '15px', textAlign: 'center' }}>
          <p><strong>Connected Wallet:</strong> {userAddress}</p>
          <p>Scan the QR code below with your Self app to verify your identity</p>
          <button 
            onClick={disconnectWallet}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '3px',
              cursor: 'pointer',
              fontSize: '12px',
              marginTop: '10px'
            }}
          >
            Disconnect Wallet
          </button>
        </div>
        <SelfQRcodeWrapper
          selfApp={selfApp}
          onSuccess={handleSuccessfulVerification}
          onError={handleVerificationError}
        />
      </div>
    )
  }

  // Loading state
  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <p>Loading QR Code...</p>
    </div>
  )
}
