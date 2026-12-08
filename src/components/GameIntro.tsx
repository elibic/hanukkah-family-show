import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { BigButton } from './UI'
import { useKeys } from '../lib/keys'
import type { GameInfo } from '../lib/plan'

/** מסך "איך משחקים" שמופיע בתחילת כל משחק - המנחה מקריא, ורווח מתחיל */
export function GameIntro({ info, onStart, top, startLabel = 'הבנו! מתחילים' }: { info: GameInfo; onStart: () => void; top?: ReactNode; startLabel?: string }) {
  useKeys({ space: onStart, enter: onStart })
  return (
    <div style={{ position: 'absolute', inset: '96px 200px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      {top}
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <motion.span initial={{ scale: 0, rotate: 30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="emoji" style={{ fontSize: 120 }}>
          {info.icon}
        </motion.span>
        <div>
          <div className="shadow-pop" style={{ fontSize: 100, fontWeight: 900, color: info.color, WebkitTextStroke: '5px #2a0a3d', paintOrder: 'stroke fill', lineHeight: 1.05 }}>
            {info.name}
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, color: '#fff', textShadow: '0 3px 0 #2a0a3d', marginTop: 6 }}>
            <span className="emoji">👥</span> {info.who}
          </div>
        </div>
      </div>

      <div style={{ fontSize: 40, fontWeight: 900, color: '#ffd23f', textShadow: '0 3px 0 #2a0a3d' }}>איך משחקים?</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${info.steps.length}, minmax(0, 1fr))`, gap: 26, width: '100%' }}>
        {info.steps.map(([icon, text], i) => (
          <motion.div
            key={i}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 180, damping: 16 }}
            style={{ position: 'relative', background: '#fff', border: '6px solid #2a0a3d', borderRadius: 34, boxShadow: '0 12px 0 #2a0a3d', padding: '34px 22px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', minHeight: 300 }}
          >
            <div style={{ position: 'absolute', top: -26, right: -14, width: 64, height: 64, borderRadius: '50%', background: info.color, border: '5px solid #2a0a3d', color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: '0 2px 0 #2a0a3d' }}>
              {i + 1}
            </div>
            <span className="emoji" style={{ fontSize: 84 }}>{icon}</span>
            <div style={{ fontSize: 34, fontWeight: 800, color: '#2a0a3d', lineHeight: 1.25 }}>{text}</div>
          </motion.div>
        ))}
      </div>

      <div style={{ fontSize: 30, fontWeight: 700, color: '#fff', background: 'rgba(0,0,0,.35)', padding: '10px 28px', borderRadius: 999, marginTop: 6 }}>
        <span className="emoji">💡</span> {info.tip}
      </div>
      <BigButton color="orange" size="lg" hint="רווח" onClick={onStart}>
        {startLabel}
      </BigButton>
    </div>
  )
}
