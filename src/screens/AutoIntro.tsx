import { useEffect } from 'react'
import { GameIntro } from '../components/GameIntro'
import { autoPlan, gameInfo } from '../lib/plan'
import { go, useStore } from '../lib/store'
import { sfx } from '../lib/sound'

export default function AutoIntro() {
  const auto = useStore((s) => s.auto)
  const step = auto?.step ?? 0
  const plan = autoPlan[step]
  const info = gameInfo(plan.game)
  useEffect(() => {
    sfx.drumroll(0.8)
    const t = setTimeout(() => sfx.crash(), 800)
    return () => clearTimeout(t)
  }, [])
  const start = () => go({ name: 'game', game: plan.game })
  const top = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ fontSize: 30, color: '#fff', fontWeight: 800, textShadow: '0 3px 0 #2a0a3d' }}>
        שלב {step + 1} מתוך {autoPlan.length}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {autoPlan.map((p, i) => (
          <div key={i} style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #2a0a3d', background: i < step ? '#5fd35a' : i === step ? '#ffd23f' : 'rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
            <span className="emoji">{i < step ? '✓' : gameInfo(p.game).icon}</span>
          </div>
        ))}
      </div>
    </div>
  )
  return <GameIntro info={info} onStart={start} top={top} startLabel="יאללה מתחילים!" />
}
