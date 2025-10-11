import { useEffect, useState } from 'react'
import { countries, SelfQRcodeWrapper, SelfAppBuilder } from '@selfxyz/qrcode'

export default function QRSelf() {
  const [selfApp, setSelfApp] = useState<any | null>(null)

  useEffect(() => {
    const userId = '0x3d7178De2A7d863629d429635db30A687A0A2f65'
    
    const app = new SelfAppBuilder({
      version: 2,
      appName: import.meta.env.VITE_SELF_APP_NAME || 'Test Self App',
      scope: import.meta.env.VITE_SELF_SCOPE || 'test-self-scope',
      endpoint: '0x3dd3981F77E91602648f5E2C876176C5F72ACeDe',
      logoBase64: 'https://i.postimg.cc/mrmVf9hm/self.png',
      userId,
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
  }, [])

  const handleSuccessfulVerification = async () => {
    console.log('Verified!')
    
    if (selfApp) {
      try {
        // Try to get the verification session/zk proofs
        const session = await selfApp.getVerificationSession()
        console.log('ZK Proofs and Session:', session)
      } catch (error) {
        console.error('Error getting ZK proofs:', error)
        console.log('SelfApp object:', selfApp)
      }
    }
  }

  return (
    <div>
      {selfApp ? (
        <SelfQRcodeWrapper
          selfApp={selfApp}
          onSuccess={handleSuccessfulVerification}
          onError={() => {
            console.error('Error: Failed to verify identity')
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
