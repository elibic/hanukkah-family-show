import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { importFromHash } from './lib/hashSetup'
import { offlineTimeLeft } from './lib/offline'
import Expired from './screens/Expired'

importFromHash()

// A downloaded copy works for 24 hours, then shows only the "expired" screen.
const locked = offlineTimeLeft() <= 0
if (!locked) {
  const left = offlineTimeLeft()
  // lock also if the show is left open past the expiry
  if (Number.isFinite(left)) setTimeout(() => location.reload(), Math.min(left + 1000, 2 ** 31 - 1))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>{locked ? <Expired /> : <App />}</StrictMode>,
)
