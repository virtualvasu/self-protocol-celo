import { useEffect, useState } from 'react'
import { countries, SelfQRcodeWrapper, SelfAppBuilder } from '@selfxyz/qrcode'
import type { SelfApp } from '@selfxyz/qrcode'

export default function QRSelf() {
  const [selfApp, setSelfApp] = useState<SelfApp | null>(null)
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [verificationData, setVerificationData] = useState<{
    sessionId?: string;
    endpoint?: string;
  } | null>(null)

  useEffect(() => {
    const userId = '0x3d7178De2A7d863629d429635db30A687A0A2f65'
    
    const app = new SelfAppBuilder({
      version: 2,
      appName: 'Self Protocol Celo',
      scope: 'my-webapp-v1',
      endpoint: '0x3ab0dCEF4F1A3d005B68F2527F96C47FAb656BAC',
      logoBase64: 'https://i.postimg.cc/mrmVf9hm/self.png',
      userId,
      endpointType: 'celo',
      userIdType: 'hex',
      userDefinedData: 'Celo Contract Verification',
      disclosures: {
        minimumAge: 18,
        excludedCountries: [countries.CUBA, countries.IRAN, countries.NORTH_KOREA, countries.RUSSIA],
        nationality: true,
        gender: true,
      },
    }).build()

    setSelfApp(app)
  }, [])

  const handleSuccessfulVerification = () => {
    console.log('Verification successful!')
    console.log('Session ID:', selfApp?.sessionId)
    console.log('Endpoint:', selfApp?.endpoint)
    
    // Store verification data and hide the QR component to prevent rendering errors
    setVerificationData({
      sessionId: selfApp?.sessionId,
      endpoint: selfApp?.endpoint,
    })
    setVerificationComplete(true)
  }

  const resetVerification = () => {
    setVerificationComplete(false)
    setVerificationData(null)
  }

  return (
    <div>
      {verificationComplete ? (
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
            <p><strong>Session ID:</strong> {verificationData?.sessionId}</p>
            <p><strong>Endpoint:</strong> {verificationData?.endpoint}</p>
          </div>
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
        </div>
      ) : selfApp ? (
        <SelfQRcodeWrapper
          selfApp={selfApp}
          onSuccess={handleSuccessfulVerification}
          onError={() => {
            console.error('Verification failed')
          }}
        />
      ) : (
        <div>
          <p>Loading QR Code...</p>
        </div>
      )}
    </div>
  )
}
