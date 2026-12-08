import { motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { sfx } from '../lib/sound'
import { duck } from '../lib/music'

const palette: Record<string, [string, string]> = {
  orange: ['#ff9a3c', '#d65a00'],
  teal: ['#2fe0d8', '#0d8f8a'],
  sun: ['#ffe066', '#d9a400'],
  grape: ['#a66bff', '#5a1fc0'],
  cherry: ['#ff5c7a', '#c0122f'],
  green: ['#6be36a', '#2b9a2a'],
  ghost: ['rgba(255,255,255,.18)', 'rgba(0,0,0,.35)'],
}

/** Key names as the host sees them on a projector remote (keyboard Space/Enter = OK, Esc = Back). */
export const keyLabel = (k: string) => ({ רווח: 'OK', Enter: 'OK', Esc: 'חזור' })[k] ?? k

export function BigButton({
  children,
  onClick,
  color = 'orange',
  hint,
  size = 'lg',
  style,
  focused,
}: {
  children: ReactNode
  onClick: () => void
  color?: keyof typeof palette
  hint?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  style?: CSSProperties
  focused?: boolean
}) {
  const [top, bottom] = palette[color]
  const pad = { sm: '14px 30px', md: '20px 44px', lg: '26px 60px', xl: '36px 90px' }[size]
  const fs = { sm: 30, md: 40, lg: 54, xl: 76 }[size]
  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -4 }}
      whileTap={{ scale: 0.95, y: 6 }}
      onClick={() => {
        sfx.click()
        onClick()
      }}
      className={focused ? 'pulse-glow' : undefined}
      style={{
        position: 'relative',
        padding: pad,
        fontSize: fs,
        fontWeight: 900,
        color: '#fff',
        border: '5px solid #2a0a3d',
        borderRadius: 999,
        background: `linear-gradient(${top}, ${bottom})`,
        boxShadow: `0 10px 0 #2a0a3d, inset 0 6px 0 rgba(255,255,255,.35)${focused ? ', 0 0 0 8px #ffd23f' : ''}`,
        textShadow: '0 4px 0 rgba(0,0,0,.35)',
        whiteSpace: 'nowrap',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 18,
        ...style,
      }}
    >
      {children}
      {hint && (
        <span data-hint="" style={{ fontSize: fs * 0.42, background: 'rgba(0,0,0,.3)', borderRadius: 14, padding: '4px 14px', fontWeight: 700 }}>{keyLabel(hint)}</span>
      )}
    </motion.button>
  )
}

/** כותרת בסגנון שלט שעשועון */
export function Marquee({ children, color = '#ff7a1a', size = 72, style }: { children: ReactNode; color?: string; size?: number; style?: CSSProperties }) {
  return (
    <motion.div
      initial={{ y: -200, rotate: -6, opacity: 0 }}
      animate={{ y: 0, rotate: -2, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 160, damping: 12 }}
      style={{
        display: 'inline-block',
        padding: `${size * 0.18}px ${size * 0.6}px`,
        background: color,
        border: '6px solid #2a0a3d',
        borderRadius: 28,
        boxShadow: '0 12px 0 #2a0a3d, 0 0 40px rgba(255,210,63,.5)',
        fontSize: size,
        fontWeight: 900,
        color: '#fff',
        textShadow: '0 5px 0 #2a0a3d',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </motion.div>
  )
}

/** טיימר עגול ענק */
export function Timer({
  seconds,
  running,
  onEnd,
  size = 260,
  onTick,
}: {
  seconds: number
  running: boolean
  onEnd?: () => void
  size?: number
  onTick?: (left: number) => void
}) {
  const [left, setLeft] = useState(seconds)
  const endRef = useRef(onEnd)
  endRef.current = onEnd
  const tickRef = useRef(onTick)
  tickRef.current = onTick
  useEffect(() => setLeft(seconds), [seconds])
  useEffect(() => {
    if (!running) return
    duck(true)
    const start = performance.now()
    const from = left
    let last = Math.ceil(from)
    let raf = 0
    const loop = () => {
      const l = Math.max(0, from - (performance.now() - start) / 1000)
      setLeft(l)
      const c = Math.ceil(l)
      if (c !== last) {
        last = c
        tickRef.current?.(c)
        if (c <= 5 && c > 0) sfx.tick()
      }
      if (l <= 0) {
        sfx.honk()
        duck(false)
        endRef.current?.()
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      duck(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])
  const frac = left / seconds
  const r = 44
  const C = 2 * Math.PI * r
  const color = frac > 0.5 ? '#16c7c0' : frac > 0.25 ? '#ffd23f' : '#ff3b5c'
  const urgent = left <= 5 && left > 0 && running
  return (
    <motion.div animate={urgent ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ repeat: urgent ? Infinity : 0, duration: 0.5 }} style={{ width: size, height: size, position: 'relative' }}>
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="50" cy="50" r="48" fill="#2a0a3d" />
        <circle cx="50" cy="50" r={r} fill="#fff" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="9" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.4, fontWeight: 900, color: '#2a0a3d' }}>{Math.ceil(left)}</div>
    </motion.div>
  )
}

export function Pill({ children, color = '#fff', bg = 'rgba(42,10,61,.75)', size = 36, style }: { children: ReactNode; color?: string; bg?: string; size?: number; style?: CSSProperties }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.25}px ${size * 0.7}px`, borderRadius: 999, background: bg, color, fontSize: size, fontWeight: 800, border: '4px solid rgba(255,255,255,.25)', whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  )
}

/** שורת רמזי מקשים קטנה בתחתית המסך */
export function Hints({ items }: { items: [string, string][] }) {
  return (
    <div style={{ position: 'absolute', bottom: 18, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28, opacity: 0.55, color: '#fff', fontSize: 22, fontWeight: 600, pointerEvents: 'none' }}>
      {items.map(([k, t]) => (
        <span key={k + t}>
          <b style={{ background: 'rgba(255,255,255,.2)', padding: '2px 10px', borderRadius: 8, marginLeft: 8 }}>{keyLabel(k)}</b>
          {t}
        </span>
      ))}
    </div>
  )
}

/** פאנל כרטיס במה */
export function Card({ children, style, color = '#fff' }: { children: ReactNode; style?: CSSProperties; color?: string }) {
  return (
    <div style={{ background: color, border: '6px solid #2a0a3d', borderRadius: 40, boxShadow: '0 16px 0 #2a0a3d, 0 0 60px rgba(255,210,63,.35)', ...style }}>{children}</div>
  )
}

export function PersonChip({ emoji, name, color = '#16c7c0', size = 48 }: { emoji: string; name: string; color?: string; size?: number }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3, background: color, border: '5px solid #2a0a3d', borderRadius: 999, padding: `${size * 0.15}px ${size * 0.6}px ${size * 0.15}px ${size * 0.3}px`, boxShadow: '0 8px 0 #2a0a3d', fontSize: size, fontWeight: 900, color: '#fff', textShadow: '0 3px 0 #2a0a3d', whiteSpace: 'nowrap' }}>
      <span className="emoji" style={{ fontSize: size * 1.1, background: '#fff', borderRadius: '50%', width: size * 1.5, height: size * 1.5, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #2a0a3d' }}>
        {emoji}
      </span>
      {name}
    </div>
  )
}
