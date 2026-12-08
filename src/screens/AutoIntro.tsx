import { motion } from 'motion/react'
import { useEffect } from 'react'
import { BigButton, Hints } from '../components/UI'
import { useKeys } from '../lib/keys'
import { autoPlan, gameInfo } from '../lib/plan'
import { go, useStore } from '../lib/store'
import { sfx } from '../lib/sound'

export default function AutoIntro() {
  const auto = useStore((s) => s.auto)
  const step = auto?.step ?? 0
  const plan = autoPlan[step]
  const info = gameInfo(plan.game)
  useEffect(() => {
    sfx.drumroll(1)
    const t = setTimeout(() => sfx.crash(), 1000)
    return () => clearTimeout(t)
  }, [])
  const start = () => go({ name: 'game', game: plan.game })
  useKeys({ space: start, enter: start })
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        {autoPlan.map((p, i) => (
          <div key={i} title={gameInfo(p.game).name} style={{ width: 54, height: 54, borderRadius: '50%', border: '4px solid #2a0a3d', background: i < step ? '#5fd35a' : i === step ? '#ffd23f' : 'rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
            <span className="emoji">{i < step ? '✓' : gameInfo(p.game).icon}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 46, color: '#fff', fontWeight: 800, textShadow: '0 4px 0 #2a0a3d' }}>
        שלב {step + 1} מתוך {autoPlan.length} - המשחק הבא:
      </div>
      <motion.div initial={{ scale: 0, rotate: 30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 1, stiffness: 200, damping: 10 }} className="emoji" style={{ fontSize: 260 }}>
        {info.icon}
      </motion.div>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 1.1 }}
        className="shadow-pop"
        style={{ fontSize: 130, fontWeight: 900, color: info.color, WebkitTextStroke: '6px #2a0a3d', paintOrder: 'stroke fill' }}
      >
        {info.name}
      </motion.div>
      <BigButton color="orange" size="lg" hint="רווח" onClick={start}>
        יאללה מתחילים!
      </BigButton>
      <Hints items={[['רווח', 'התחלה'], ['Esc', 'דילוג / תפריט']]} />
    </div>
  )
}
