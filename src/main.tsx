import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { importFromHash } from './lib/hashSetup'

// The host's phone opens the same site with #remote=<id> (from the QR code) and gets the remote instead.
const remoteId = location.hash.startsWith('#remote=') ? decodeURIComponent(location.hash.slice(8)) : ''
const RemoteApp = lazy(() => import('./remote/RemoteApp'))

if (!remoteId) importFromHash()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {remoteId ? (
      <Suspense fallback={null}>
        <RemoteApp hostId={remoteId} />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
