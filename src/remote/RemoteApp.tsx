import type { DataConnection, Peer as PeerT } from 'peerjs'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { peerOptions, type HostMsg, type PhoneMsg, type RemoteKey, type ScreenButton } from '../lib/remoteHost'

/** The host's phone: a remote for the projector, opened from the QR code (#remote=<id>). */
export default function RemoteApp({ hostId }: { hostId: string }) {
  const [conn, setConn] = useState<DataConnection | null>(null)
  const [state, setState] = useState<'connecting' | 'open' | 'lost'>('connecting')
  const [title, setTitle] = useState('')
  const [buttons, setButtons] = useState<ScreenButton[]>([])
  const [muted, setMuted] = useState(false)
  const [music, setMusic] = useState(true)
  const [menu, setMenu] = useState(false)
  const [code, setCode] = useState('')
  const [codeMsg, setCodeMsg] = useState('')
  const [showCode, setShowCode] = useState(false)
  const peerRef = useRef<PeerT | null>(null)

  useEffect(() => {
    document.title = 'שלט מנחה - המבוגרים השתגעו'
    let dead = false
    let retry = 0
    const connect = async () => {
      const { Peer } = await import('peerjs')
      if (dead) return
      const p = peerRef.current && !peerRef.current.destroyed ? peerRef.current : new Peer(peerOptions())
      peerRef.current = p
      const go = () => {
        const c = p.connect(hostId, { reliable: true })
        c.on('open', () => {
          setConn(c)
          setState('open')
          c.send({ t: 'hello' } satisfies PhoneMsg)
        })
        c.on('data', (d) => {
          const m = d as HostMsg
          if (m.t === 'state') {
            setTitle(m.title)
            setButtons(m.buttons)
            setMuted(m.muted)
            setMusic(m.music)
            setMenu(m.menu)
          } else if (m.t === 'code') setCodeMsg(m.ok ? '✓ המשפחה נטענה במקרן!' : '✗ הקוד לא תקין - בדקו שהעתקתם את כולו')
        })
        const lost = () => {
          setConn(null)
          setState('lost')
          clearTimeout(retry)
          if (!dead) retry = window.setTimeout(go, 2000)
        }
        c.on('close', lost)
        c.on('error', lost)
      }
      if (p.open) go()
      else p.on('open', go)
      p.on('error', (e: { type?: string }) => {
        setState('lost')
        // the projector is not registered (yet): try again shortly
        clearTimeout(retry)
        if (e.type === 'peer-unavailable' && !dead) retry = window.setTimeout(go, 3000)
      })
      p.on('disconnected', () => !p.destroyed && p.reconnect())
    }
    connect()
    // keep the phone screen awake while hosting
    let lock: { release: () => void } | null = null
    const wake = () => (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => void }> } }).wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {})
    wake()
    document.addEventListener('visibilitychange', wake)
    return () => {
      dead = true
      clearTimeout(retry)
      lock?.release()
      document.removeEventListener('visibilitychange', wake)
      peerRef.current?.destroy()
    }
  }, [hostId])

  const send = (m: PhoneMsg) => {
    if (!conn?.open) return
    navigator.vibrate?.(12)
    conn.send(m)
  }
  const key = (k: RemoteKey) => send({ t: 'key', k })

  const pad: CSSProperties = { border: 'none', borderRadius: 22, fontSize: 34, fontWeight: 900, color: '#fff', background: '#4a1a7a', boxShadow: '0 6px 0 #1a0730', touchAction: 'manipulation' }
  const Btn = ({ k, children, style }: { k: RemoteKey; children: ReactNode; style?: CSSProperties }) => (
    <button style={{ ...pad, ...style }} onClick={() => key(k)}>
      {children}
    </button>
  )

  return (
    <div dir="rtl" style={{ minHeight: '100dvh', background: 'radial-gradient(ellipse at 50% 0%, #5b1a8f, #1a0730 70%)', color: '#fff', fontFamily: 'var(--font-display)', padding: '16px 16px 40px', overflowY: 'auto', height: '100dvh', userSelect: 'none' }}>
      <style>{`html,body,#root{overflow:auto!important;height:auto!important}`}</style>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ fontSize: 24, fontWeight: 900, color: '#ffd23f' }}>
          <span className="emoji">📱</span> שלט מנחה
        </div>
        <div style={{ fontSize: 16, fontWeight: 800, padding: '4px 12px', borderRadius: 999, background: state === 'open' ? '#2e9e4a' : state === 'lost' ? '#c8183a' : '#7a5a00' }}>
          {state === 'open' ? 'מחובר למקרן' : state === 'lost' ? 'מנסה להתחבר שוב...' : 'מתחבר...'}
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: 22, fontWeight: 800, minHeight: 30, marginBottom: 12 }}>{menu ? '☰ תפריט מנחה פתוח' : title}</div>

      {/* D-pad with OK in the middle. Arrow glyphs point the way they move on screen. */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gridTemplateRows: '76px 110px 76px', gap: 10, direction: 'ltr', maxWidth: 420, margin: '0 auto' }}>
        <span />
        <Btn k="up">▲</Btn>
        <span />
        <Btn k="left">◄</Btn>
        <Btn k="enter" style={{ background: 'linear-gradient(#ff9a3d, #ff7a1a)', fontSize: 40, borderRadius: 999 }}>
          OK
        </Btn>
        <Btn k="right">►</Btn>
        <span />
        <Btn k="down">▼</Btn>
        <span />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 10, maxWidth: 420, margin: '16px auto 0' }}>
        <Btn k="back" style={{ fontSize: 22, padding: '14px 6px', background: menu ? '#ff7a1a' : '#4a1a7a' }}>
          ☰ תפריט / חזור
        </Btn>
        <Btn k="mute" style={{ fontSize: 22, padding: '14px 6px' }}>
          <span className="emoji">{muted ? '🔇' : '🔊'}</span>
        </Btn>
        <Btn k="music" style={{ fontSize: 22, padding: '14px 6px', opacity: music ? 1 : 0.5 }}>
          <span className="emoji">🎵</span>
        </Btn>
      </div>

      {buttons.length > 0 && (
        <div style={{ maxWidth: 520, margin: '22px auto 0' }}>
          <div style={{ fontSize: 17, fontWeight: 800, opacity: 0.75, marginBottom: 8 }}>הכפתורים שעל המסך - לחיצה כאן לוחצת שם:</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {buttons.map((b) => (
              <button
                key={b.i + b.label}
                onClick={() => send({ t: 'click', i: b.i })}
                style={{ border: '2px solid rgba(255,255,255,.25)', borderRadius: 16, padding: '12px 10px', fontSize: 17, fontWeight: 800, color: '#fff', background: 'rgba(255,255,255,.08)', textAlign: 'center', lineHeight: 1.25, touchAction: 'manipulation' }}
              >
                {b.label || '•'}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ maxWidth: 520, margin: '26px auto 0' }}>
        <button onClick={() => setShowCode((v) => !v)} style={{ border: 'none', background: 'none', color: '#16c7c0', fontSize: 18, fontWeight: 800, padding: 0 }}>
          <span className="emoji">👨‍👩‍👧‍👦</span> טעינת המשפחה במקרן (קוד משפחה) {showCode ? '▲' : '▼'}
        </button>
        {showCode && (
          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="הדביקו כאן את קוד המשפחה"
              rows={3}
              dir="ltr"
              style={{ borderRadius: 14, padding: 10, fontSize: 14, color: '#2a0a3d', border: 'none', userSelect: 'text' }}
            />
            <button
              onClick={() => {
                setCodeMsg('')
                send({ t: 'code', code })
              }}
              disabled={!code.trim() || state !== 'open'}
              style={{ ...pad, fontSize: 20, padding: '12px', background: '#16a7a0' }}
            >
              שליחה למקרן
            </button>
            {codeMsg && <div style={{ fontWeight: 800 }}>{codeMsg}</div>}
            <div style={{ fontSize: 14, opacity: 0.7 }}>השמות נשמרים רק במקרן, בדפדפן שלו.</div>
          </div>
        )}
      </div>
    </div>
  )
}
