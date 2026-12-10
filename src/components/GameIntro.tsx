import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { BigButton } from './UI'
import { useKeys } from '../lib/keys'
import type { GameInfo } from '../lib/plan'

/** The rule cards of one game (used by the intro and by the ❓ overlay). */
export function RulesSteps({ info }: { info: GameInfo }) {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${info.steps.length}, minmax(0, 1fr))`, gap: 26, width: '100%' }}>
        {info.steps.map(([icon, text], i) => (
          <motion.div
            key={i}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.05 + i * 0.1, type: 'spring', stiffness: 180, damping: 16 }}
            style={{ position: 'relative', background: '#fff', border: '6px solid #2a0a3d', borderRadius: 34, boxShadow: '0 12px 0 #2a0a3d', padding: '34px 22px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', minHeight: 290 }}
          >
            <div style={{ position: 'absolute', top: -26, right: -14, width: 64, height: 64, borderRadius: '50%', background: info.color, border: '5px solid #2a0a3d', color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: '0 2px 0 #2a0a3d' }}>
              {i + 1}
            </div>
            <span className="emoji" style={{ fontSize: 84 }}>{icon}</span>
            <div style={{ fontSize: 34, fontWeight: 800, color: '#2a0a3d', lineHeight: 1.25 }}>{text}</div>
          </motion.div>
        ))}
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, color: '#fff', background: 'rgba(0,0,0,.35)', padding: '10px 28px', borderRadius: 999 }}>
        <span className="emoji">💡</span> {info.tip}
      </div>
    </>
  )
}

function Title({ info, size = 130 }: { info: GameInfo; size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
      <motion.span initial={{ scale: 0, rotate: 30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="emoji" style={{ fontSize: size * 1.1 }}>
        {info.icon}
      </motion.span>
      <div>
        <div className="shadow-pop" style={{ fontSize: size, fontWeight: 900, color: info.color, WebkitTextStroke: '5px #2a0a3d', paintOrder: 'stroke fill', lineHeight: 1.05 }}>
          {info.name}
        </div>
        <div style={{ fontSize: 40, fontWeight: 800, color: '#fff', textShadow: '0 3px 0 #2a0a3d', marginTop: 8 }}>
          <span className="emoji">👥</span> {info.who}
        </div>
      </div>
    </div>
  )
}

/**
 * The card before each game: just the game's name and who plays.
 * The full explanation opens only on request - the ❓ button or the down arrow.
 */
export function GameIntro({ info, onStart, top, startLabel = 'יאללה מתחילים!' }: { info: GameInfo; onStart: () => void; top?: ReactNode; startLabel?: string }) {
  const [open, setOpen] = useState(false)
  useKeys({ space: onStart, enter: onStart, down: () => setOpen((o) => !o), up: () => setOpen(false) })
  return (
    <div style={{ position: 'absolute', inset: '96px 200px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: open ? 'flex-start' : 'center', gap: open ? 22 : 50 }}>
      {top}
      <Title info={info} size={open ? 100 : 150} />
      <AnimatePresence>{open && <RulesSteps info={info} />}</AnimatePresence>
      <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
        <BigButton color="orange" size="lg" hint="רווח" onClick={onStart}>
          {startLabel}
        </BigButton>
        <BigButton color="ghost" size="md" hint="⬇" onClick={() => setOpen((o) => !o)}>
          <span className="emoji">❓</span> {open ? 'הסתרת ההסבר' : 'איך משחקים?'}
        </BigButton>
      </div>
    </div>
  )
}

/** The rules of the game in progress, over the game, from the ❓ in the corner. */
export function RulesOverlay({ info, onClose }: { info: GameInfo; onClose: () => void }) {
  useKeys({ space: onClose, enter: onClose, up: onClose, down: onClose }, true, true)
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(20,4,32,.96)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, padding: '60px 200px' }}
    >
      <Title info={info} size={96} />
      <RulesSteps info={info} />
      <BigButton color="orange" size="md" hint="רווח" onClick={onClose}>
        הבנו, ממשיכים
      </BigButton>
    </motion.div>
  )
}
