import { useEffect, useState } from 'react'
import { SelfAppBuilder } from '@selfxyz/qrcode'

interface VerificationSessionProps {
  onSessionRetrieved?: (session: any) => void
}

export default function SelfVerificationSession({ 
  onSessionRetrieved 
}: VerificationSessionProps) {
  const [selfApp, setSelfApp] = useState<any | null>(null)
  const [session, setSession] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userId, setUserId] = useState('')
  const [isUserIdSet, setIsUserIdSet] = useState(false)

  useEffect(() => {
    // SelfApp will be initialized when user submits their ID
  }, [])

  const initializeSelfApp = (userAddress: string) => {
    // Initialize the SelfApp for session retrieval
    const app = new SelfAppBuilder({
      version: 2,
      appName: import.meta.env.VITE_SELF_APP_NAME || 'Test Self App',
      scope: import.meta.env.VITE_SELF_SCOPE || 'test-self-scope',
      endpoint: import.meta.env.VITE_SELF_ENDPOINT || '0x3dd3981F77E91602648f5E2C876176C5F72ACeDe',
      logoBase64: 'https://i.postimg.cc/mrmVf9hm/self.png',
      userId: userAddress,
      endpointType: 'staging_celo',
      userIdType: 'hex',
      userDefinedData: 'Session retrieval for verified signatures',
      disclosures: {
        minimumAge: 18,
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
    setSession(null)
    setError(null)
    setIsUserIdSet(false)
    setUserId('')
  }

  const getVerificationSession = async () => {
    if (!selfApp) {
      setError('SelfApp not initialized')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Log the selfApp object to see available methods
      console.log('SelfApp object:', selfApp)
      console.log('Available methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(selfApp)))
      
      let sessionResult = null
      
      // Try different possible method names for getting session data
      if (typeof selfApp.getSession === 'function') {
        sessionResult = await selfApp.getSession()
        console.log('Session data retrieved via getSession:', sessionResult)
      } else if (typeof selfApp.getVerificationResult === 'function') {
        sessionResult = await selfApp.getVerificationResult()
        console.log('Verification result retrieved via getVerificationResult:', sessionResult)
      } else if (typeof selfApp.getProof === 'function') {
        sessionResult = await selfApp.getProof()
        console.log('Proof data retrieved via getProof:', sessionResult)
      } else if (typeof selfApp.verify === 'function') {
        sessionResult = await selfApp.verify()
        console.log('Data retrieved via verify:', sessionResult)
      } else {
        // If no known methods work, show what's available
        const availableMethods = Object.getOwnPropertyNames(selfApp).concat(
          Object.getOwnPropertyNames(Object.getPrototypeOf(selfApp))
        ).filter(name => typeof selfApp[name] === 'function')
        
        setError(`getVerificationSession method not found. Available methods: ${availableMethods.join(', ')}`)
        return
      }
      
      setSession(sessionResult)
      
      // Call the callback if provided
      if (onSessionRetrieved && sessionResult) {
        onSessionRetrieved(sessionResult)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to retrieve verification session'
      console.error('Error retrieving verification session:', err)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const clearSession = () => {
    setSession(null)
    setError(null)
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', margin: '10px 0' }}>
      <h3>Self Protocol Verification Session</h3>
      
      {!isUserIdSet ? (
        <div>
          <p>Enter your User ID to retrieve verification sessions:</p>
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
              Set User ID
            </button>
          </form>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '10px' }}>
            <p><strong>User ID:</strong> {userId}</p>
            <p><strong>Endpoint:</strong> {import.meta.env.VITE_SELF_ENDPOINT || '0x3dd3981F77E91602648f5E2C876176C5F72ACeDe'}</p>
            <p><strong>Endpoint Type:</strong> staging_celo</p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <button 
              onClick={getVerificationSession}
              disabled={loading || !selfApp}
              style={{
                padding: '10px 20px',
                backgroundColor: loading ? '#ccc' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                marginRight: '10px'
              }}
            >
              {loading ? 'Retrieving...' : 'Get Verification Session'}
            </button>

            {session && (
              <button 
                onClick={clearSession}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  marginRight: '10px'
                }}
              >
                Clear Session
              </button>
            )}

            <button 
              onClick={resetComponent}
              style={{
                padding: '10px 20px',
                backgroundColor: '#dc3545',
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
      )}

      {error && (
        <div style={{ 
          padding: '10px', 
          backgroundColor: '#f8d7da', 
          color: '#721c24', 
          border: '1px solid #f5c6cb', 
          borderRadius: '4px',
          marginBottom: '10px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {session && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#d4edda', 
          border: '1px solid #c3e6cb', 
          borderRadius: '4px',
          marginBottom: '10px'
        }}>
          <h4>✅ Verification Session Retrieved</h4>
          <p>Session data with ZK proofs and signatures:</p>
          <pre style={{ 
            backgroundColor: '#f8f9fa', 
            padding: '10px', 
            borderRadius: '4px', 
            overflow: 'auto',
            maxHeight: '400px',
            fontSize: '12px'
          }}>
            {JSON.stringify(session, null, 2)}
          </pre>
        </div>
      )}

      {!session && !error && !loading && isUserIdSet && (
        <div style={{ 
          padding: '10px', 
          backgroundColor: '#fff3cd', 
          color: '#856404', 
          border: '1px solid #ffeaa7', 
          borderRadius: '4px'
        }}>
          <strong>Info:</strong> Click "Get Verification Session" to retrieve verified signatures and ZK proofs from the Self Protocol.
        </div>
      )}
    </div>
  )
}