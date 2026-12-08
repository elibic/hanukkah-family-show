import { useEffect, useState } from 'react'
import { remoteUrl, useRemoteStatus } from '../lib/remoteHost'

/** QR code drawn as SVG, generated in the browser (no external service). */
export function QR({ text, size = 240 }: { text: string; size?: number }) {
  const [mod, setMod] = useState<{ n: number; d: boolean[] } | null>(null)
  useEffect(() => {
    let live = true
    import('qrcode').then((q) => {
      const m = q.create(text, { errorCorrectionLevel: 'M' }).modules
      if (live) setMod({ n: m.size, d: Array.from(m.data as unknown as ArrayLike<number>, Boolean) })
    })
    return () => {
      live = false
    }
  }, [text])
  const q = 2 // quiet zone
  if (!mod) return <div style={{ width: size, height: size, background: '#fff', borderRadius: 12 }} />
  const n = mod.n + q * 2
  let path = ''
  mod.d.forEach((on, i) => {
    if (on) path += `M${(i % mod.n) + q} ${Math.floor(i / mod.n) + q}h1v1h-1z`
  })
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" style={{ background: '#fff', borderRadius: 12, display: 'block' }}>
      <path d={path} fill="#1a0730" />
    </svg>
  )
}

/** QR card for connecting the host's phone, with its live status. */
export function PhoneQR({ size = 220, compact = false }: { size?: number; compact?: boolean }) {
  const st = useRemoteStatus()
  return (
    <div style={{ background: '#2a0a3d', border: '5px solid #16c7c0', borderRadius: 28, padding: compact ? 14 : 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, color: '#fff', width: size + (compact ? 28 : 44) }}>
      <div style={{ fontSize: compact ? 24 : 30, fontWeight: 900, color: '#16c7c0', textAlign: 'center', lineHeight: 1.15 }}>
        <span className="emoji">📱</span> שלט בטלפון
      </div>
      {st.state === 'ready' ? (
        <QR text={remoteUrl(st.id)} size={size} />
      ) : (
        <div style={{ width: size, height: size, borderRadius: 12, background: 'rgba(255,255,255,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 22, fontWeight: 700, padding: 14 }}>
          {st.state === 'error' ? 'אין חיבור לאינטרנט. אפשר להמשיך עם השלט של המקרן' : 'מתחבר...'}
        </div>
      )}
      <div style={{ fontSize: compact ? 19 : 22, fontWeight: 700, textAlign: 'center', opacity: 0.9, lineHeight: 1.25 }}>
        {st.phones > 0 ? (
          <span style={{ color: '#5fd35a' }}>✓ טלפון מחובר</span>
        ) : (
          'סורקים עם המצלמה של הטלפון'
        )}
      </div>
    </div>
  )
}
