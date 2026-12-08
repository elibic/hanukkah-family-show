import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { BigButton, Hints } from '../components/UI'
import { useKeys } from '../lib/keys'
import type { GameInfo } from '../lib/plan'

export interface GameProps {
  rounds?: number // set when running inside the auto route
  onFinish: () => void
}

/** Round counter shared by all games. */
export function useRounds(rounds: number | undefined, onFinish: () => void) {
  const [round, setRound] = useState(1)
  const isLast = rounds !== undefined && round >= rounds
  const next = () => {
    if (isLast) onFinish()
    else setRound((r) => r + 1)
  }
  return { round, isLast, next, auto: rounds !== undefined }
}

export function GameHeader({ info, round, rounds }: { info: GameInfo; round: number; rounds?: number }) {
  return (
    <div style={{ position: 'absolute', top: 92, right: 190, display: 'flex', alignItems: 'center', gap: 16, zIndex: 5 }}>
      <motion.div
        initial={{ x: 200 }}
        animate={{ x: 0 }}
        style={{ background: info.color, border: '5px solid #2a0a3d', borderRadius: 999, padding: '6px 30px 6px 18px', fontSize: 38, fontWeight: 900, color: '#fff', textShadow: '0 3px 0 #2a0a3d', boxShadow: '0 7px 0 #2a0a3d', display: 'flex', alignItems: 'center', gap: 12 }}
      >
        <span className="emoji" style={{ fontSize: 46 }}>{info.icon}</span>
        {info.name}
      </motion.div>
      {rounds !== undefined && (
        <div style={{ color: '#fff', fontSize: 28, fontWeight: 800, background: 'rgba(0,0,0,.35)', padding: '6px 18px', borderRadius: 999 }}>
          סיבוב {round} מתוך {rounds}
        </div>
      )}
    </div>
  )
}

/** "עוד פעם" / "ממשיכים" buttons at the end of each round. */
export function RoundEnd({ auto, isLast, onNext, onExit, extra }: { auto: boolean; isLast: boolean; onNext: () => void; onExit: () => void; extra?: ReactNode }) {
  useKeys({ space: onNext, enter: auto ? onNext : onExit })
  return (
    <>
      <div style={{ display: 'flex', gap: 30, justifyContent: 'center', alignItems: 'center' }}>
        {extra}
        <BigButton color="orange" size="lg" hint="רווח" onClick={onNext}>
          {auto ? (isLast ? 'ממשיכים במסלול ⬅' : 'סיבוב הבא!') : 'עוד פעם!'}
        </BigButton>
        {!auto && (
          <BigButton color="ghost" size="md" hint="Enter" onClick={onExit}>
            לתפריט המשחקים
          </BigButton>
        )}
      </div>
    </>
  )
}

export function Center({ children, gap = 30, style }: { children: ReactNode; gap?: number; style?: React.CSSProperties }) {
  return (
    <div style={{ position: 'absolute', inset: '150px 200px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap, ...style }}>
      {children}
    </div>
  )
}

export { Hints }
