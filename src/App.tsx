import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import QRSelf from './QRSelf'
import SelfVerificationSession from './SelfVerificationSession'

function App() {
  const [count, setCount] = useState(0)
  const [sessionData, setSessionData] = useState<any | null>(null)

  const handleSessionRetrieved = (session: any) => {
    setSessionData(session)
    console.log('Session data received in App:', session)
  }

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      
      {/* Self Protocol QR Code Component */}
      <div className="card">
        <h2>Identity Verification</h2>
        <QRSelf />
      </div>
      
      {/* Separate component for retrieving verified session signatures */}
      <div className="card">
        <h2>Get Verification Session</h2>
        <SelfVerificationSession 
          onSessionRetrieved={handleSessionRetrieved}
        />
      </div>
      
      {sessionData && (
        <div className="card">
          <h2>Session Data Summary</h2>
          <p>✅ Verification session retrieved successfully!</p>
          <p>You can now use this data for access control or send it to your backend.</p>
        </div>
      )}
      
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
