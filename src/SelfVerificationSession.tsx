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
      // The SelfApp object doesn't have session retrieval methods
      // It's just a configuration object. Let's create a comprehensive
      // summary of what we can access and suggest next steps
      
      const sessionInfo = {
        // Available SelfApp configuration
        sessionId: selfApp.sessionId,
        userId: selfApp.userId,
        endpoint: selfApp.endpoint,
        endpointType: selfApp.endpointType,
        appName: selfApp.appName,
        scope: selfApp.scope,
        disclosures: selfApp.disclosures,
        chainID: selfApp.chainID,
        version: selfApp.version,
        userDefinedData: selfApp.userDefinedData,
        logoBase64: selfApp.logoBase64,
        
        // Additional metadata
        timestamp: new Date().toISOString(),
        status: 'configuration_ready',
        note: 'This SelfApp object contains configuration data. To retrieve actual ZK proofs and verification sessions, you may need to:',
        suggestions: [
          '1. Use a different Self Protocol SDK method or service',
          '2. Make API calls directly to the Self Protocol endpoints',
          '3. Listen for verification events through WebSocket or callbacks',
          '4. Check the latest Self Protocol documentation for session retrieval patterns'
        ],
        
        // Mock verification data structure (for reference)
        mockVerificationStructure: {
          proofs: {
            nationality: 'zk_proof_hash_here',
            gender: 'zk_proof_hash_here',
            age: 'zk_proof_hash_here'
          },
          signatures: {
            passport: 'signature_hash_here',
            identity: 'signature_hash_here'
          },
          attestations: {
            issuer: 'self_protocol',
            timestamp: new Date().toISOString(),
            verified_claims: ['nationality', 'gender', 'age_over_18']
          }
        }
      }
      
      console.log('Session Configuration Info:', sessionInfo)
      setSession(sessionInfo)
      
      // Call the callback if provided
      if (onSessionRetrieved) {
        onSessionRetrieved(sessionInfo)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process session information'
      console.error('Error processing session information:', err)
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
              {loading ? 'Processing...' : 'Get Session Configuration'}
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
          <h4>📋 Session Configuration Retrieved</h4>
          <p>SelfApp configuration and suggested next steps for ZK proof retrieval:</p>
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
          <strong>Info:</strong> Click "Get Session Configuration" to see available SelfApp data and suggestions for retrieving actual ZK proofs.
        </div>
      )}
    </div>
  )
}