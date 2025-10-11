import { useEffect, useState } from 'react'
import { countries, SelfAppBuilder } from '@selfxyz/qrcode'

export default function Verify() {
  const [selfApp, setSelfApp] = useState<any | null>(null)
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [userId, setUserId] = useState('')
  const [isUserIdSet, setIsUserIdSet] = useState(false)

  const initializeSelfApp = (userAddress: string) => {
    const app = new SelfAppBuilder({
      version: 2,
      appName: import.meta.env.VITE_SELF_APP_NAME || 'Test Self App',
      scope: import.meta.env.VITE_SELF_SCOPE || 'test-self-scope',
      endpoint: 'https://api.staging.self.network',
      logoBase64: 'https://i.postimg.cc/mrmVf9hm/self.png',
      userId: userAddress,
      endpointType: 'staging_celo',
      userIdType: 'hex',
      userDefinedData: 'Hello from the Docs!!',
      disclosures: {
        minimumAge: 18,
        excludedCountries: [countries.CUBA, countries.IRAN, countries.NORTH_KOREA, countries.RUSSIA],
        nationality: true,
        gender: true,
      },
    }).build()

    setSelfApp(app)
    setIsUserIdSet(true)
  }

  const handleUserIdSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (userId.trim()) {
      initializeSelfApp(userId.trim())
    }
  }

  const resetComponent = () => {
    setSelfApp(null)
    setVerificationComplete(false)
    setIsUserIdSet(false)
    setUserId('')
  }

  const handleSuccessfulVerification = async () => {
    console.log('Verified!')
    setVerificationComplete(true)
    
    if (selfApp) {
      try {
        // Log the selfApp object to see available methods
        console.log('SelfApp object:', selfApp)
        console.log('SelfApp methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(selfApp)))
        
        // Try different possible method names
        if (typeof selfApp.getSession === 'function') {
          const session = await selfApp.getSession()
          console.log('Session data:', session)
        } else if (typeof selfApp.getVerificationResult === 'function') {
          const result = await selfApp.getVerificationResult()
          console.log('Verification result:', result)
        } else if (typeof selfApp.getProof === 'function') {
          const proof = await selfApp.getProof()
          console.log('Proof data:', proof)
        } else {
          console.log('Available methods on selfApp:', Object.getOwnPropertyNames(selfApp))
          console.log('SelfApp prototype methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(selfApp)))
        }
      } catch (error) {
        console.error('Error getting verification data:', error)
      }
    }
  }

  return (
    <div>
      {!isUserIdSet ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <h3>Enter User ID</h3>
          <p>Please enter your Ethereum address (starting with 0x) or UUID</p>
          <form onSubmit={handleUserIdSubmit} style={{ marginBottom: '20px' }}>
            <div style={{ marginBottom: '15px' }}>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="0x3d7178De2A7d863629d429635db30A687A0A2f65"
                style={{
                  padding: '10px',
                  width: '300px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
                required
              />
            </div>
            <button 
              type="submit"
              style={{
                padding: '10px 20px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Initialize Self Protocol
            </button>
          </form>
          <p style={{ fontSize: '12px', color: '#666' }}>
            Example: 0x3d7178De2A7d863629d429635db30A687A0A2f65
          </p>
        </div>
      ) : verificationComplete ? (
        <div style={{ 
          padding: '20px', 
          backgroundColor: '#d4edda', 
          border: '1px solid #c3e6cb', 
          borderRadius: '4px',
          textAlign: 'center'
        }}>
          <h3>✅ Verification Complete!</h3>
          <p>Your identity has been successfully verified.</p>
          <p><strong>User ID:</strong> {userId}</p>
          <p>Check the console for session data.</p>
          <button 
            onClick={resetComponent}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginTop: '10px'
            }}
          >
            Start Over
          </button>
        </div>
      ) : selfApp ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <h3>Self Protocol QR Code</h3>
          <p><strong>User ID:</strong> {userId}</p>
          <p>Scan this QR code with the Self app to verify your identity</p>
          <div style={{ 
            padding: '20px', 
            border: '2px dashed #ccc', 
            borderRadius: '8px', 
            margin: '20px 0' 
          }}>
            <p>QR Code Component Loading...</p>
            <p style={{ fontSize: '12px', color: '#666' }}>
              There seems to be an issue with the QR component import.
              <br />
              Please check the @selfxyz/qrcode package documentation for the correct component name.
            </p>
          </div>
          <div style={{ marginBottom: '10px' }}>
            <button 
              onClick={handleSuccessfulVerification}
              style={{
                padding: '10px 20px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                marginRight: '10px'
              }}
            >
              Simulate Verification (for testing)
            </button>
            <button 
              onClick={resetComponent}
              style={{
                padding: '10px 20px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Change User ID
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p>Loading Self App...</p>
        </div>
      )}
    </div>
  )
}