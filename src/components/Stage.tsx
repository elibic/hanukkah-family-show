import { useEffect, useState, type ReactNode } from 'react'
import { Bulbs, Curtain } from './Art'

export const W = 1920
export const H = 1080

/** Fixed 1920x1080 stage, scaled to fit any screen (16:9 letterbox). No scrolling ever. */
export function Viewport({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d0318' }}>
      <div
        style={{ width: W, height: H, transform: `scale(${scale})`, flex: 'none', position: 'relative', overflow: 'hidden', direction: 'rtl' }}
        id="stage"
      >
        {children}
      </div>
    </div>
  )
}

const sparkles = Array.from({ length: 40 }).map((_, i) => ({
  x: (i * 197) % 1920,
  y: (i * 131) % 700,
  s: 6 + ((i * 7) % 10),
  d: (i % 7) * 0.4,
  c: ['#ffd23f', '#16c7c0', '#ff7a1a', '#ff5fb0', '#fff'][i % 5],
}))

/** אולפן השעשועונים: רקע, זרקורים, וילונות ונורות */
export function Backdrop({ curtains = true }: { curtains?: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 30%, #5b1a8f 0%, #351064 40%, #1a0730 75%, #0d0318 100%)',
        }}
      />
      {/* sunburst */}
      <div
        className="spin-slow"
        style={{
          position: 'absolute',
          left: 960 - 1400,
          top: 480 - 1400,
          width: 2800,
          height: 2800,
          background: 'repeating-conic-gradient(rgba(255,255,255,.05) 0deg 10deg, rgba(255,255,255,0) 10deg 20deg)',
          borderRadius: '50%',
        }}
      />
      {/* spotlights */}
      {[
        { x: 300, c: 'rgba(22,199,192,.22)', d: '0s' },
        { x: 960, c: 'rgba(255,210,63,.2)', d: '-2s' },
        { x: 1620, c: 'rgba(255,95,176,.2)', d: '-4s' },
      ].map((l, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: l.x - 260,
            top: -60,
            width: 520,
            height: 1200,
            background: `linear-gradient(to bottom, ${l.c}, rgba(0,0,0,0) 85%)`,
            clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
            transformOrigin: '50% 0',
            animation: `sway ${6 + i}s ease-in-out infinite`,
            animationDelay: l.d,
            mixBlendMode: 'screen',
          }}
        />
      ))}
      {sparkles.map((s, i) => (
        <div
          key={i}
          className="twinkle"
          style={{ position: 'absolute', left: s.x, top: s.y, width: s.s, height: s.s, background: s.c, borderRadius: '50%', animationDelay: `${s.d}s`, boxShadow: `0 0 12px ${s.c}` }}
        />
      ))}
      {/* stage floor */}
      <div
        style={{
          position: 'absolute',
          left: -100,
          right: -100,
          bottom: -160,
          height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at 50% 20%, #8a3dff 0%, #4a1580 50%, #1a0730 100%)',
          boxShadow: '0 -10px 60px rgba(138,61,255,.5)',
        }}
      />
      {curtains && (
        <>
          <Curtain side="left" style={{ position: 'absolute', left: 0, top: 0, width: 150, height: 1080 }} />
          <Curtain side="right" style={{ position: 'absolute', right: 0, top: 0, width: 150, height: 1080 }} />
          <Bulbs vertical count={14} size={18} style={{ position: 'absolute', left: 158, top: 100, height: 860 }} />
          <Bulbs vertical count={14} size={18} style={{ position: 'absolute', right: 158, top: 100, height: 860 }} />
        </>
      )}
      {/* top valance */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 64, background: 'linear-gradient(#9a0f28, #c8183a)', borderBottom: '6px solid #ffd23f' }}>
        <svg viewBox="0 0 1920 40" preserveAspectRatio="none" style={{ position: 'absolute', top: 58, left: 0, width: 1920, height: 40 }}>
          <path d={`M0 0 ${Array.from({ length: 24 }).map((_, i) => `Q${i * 80 + 40} 44 ${i * 80 + 80} 0`).join(' ')}`} fill="#c8183a" stroke="#ffd23f" strokeWidth="5" />
        </svg>
        <Bulbs count={40} size={14} style={{ position: 'absolute', top: 24, left: 40, right: 40 }} />
      </div>
    </div>
  )
}
