import { motion } from 'motion/react'
import { useState } from 'react'
import { Donut, Dreidel } from '../components/Art'
import { BigButton, Hints } from '../components/UI'
import { useKeys } from '../lib/keys'
import { games } from '../lib/plan'
import { go, hasPlayers, useStore } from '../lib/store'
import { sfx } from '../lib/sound'
import { startAuto } from '../App'

export default function Home() {
  const demo = useStore((s) => s.demo)
  const ready = useStore(hasPlayers)
  const [focus, setFocus] = useState(-1) // 0..5 games, 6 auto, 7 finale, 8 settings, 9 help
  const activate = (i: number) => {
    // no names yet: every game first sends you to fill them in
    if (!ready && i <= 7) return go({ name: 'settings' })
    if (i < 6) go({ name: 'game', game: games[i].id })
    else if (i === 6) startAuto()
    else if (i === 7) go({ name: 'finale' })
    else if (i === 8) go({ name: 'settings' })
    else go({ name: 'help' })
  }
  const move = (d: number) => {
    sfx.tick()
    setFocus((f) => (f < 0 ? 6 : (f + d + 10) % 10))
  }
  useKeys({
    right: () => move(-1),
    left: () => move(1),
    down: () => {
      sfx.tick()
      setFocus((f) => (f < 0 ? 0 : f < 3 ? f + 3 : f < 6 ? 6 : f))
    },
    up: () => {
      sfx.tick()
      setFocus((f) => (f < 0 ? 6 : f >= 6 ? 3 : f >= 3 ? f - 3 : f))
    },
    space: () => activate(focus < 0 ? 6 : focus),
    enter: () => activate(focus < 0 ? 6 : focus),
  })

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', top: 92, left: 0, right: 0, textAlign: 'center' }}>
        <motion.div
          initial={{ y: -300 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 11 }}
          className="shadow-pop"
          style={{ fontSize: 124, fontWeight: 900, color: '#ffd23f', WebkitTextStroke: '6px #2a0a3d', paintOrder: 'stroke fill', lineHeight: 1.1 }}
        >
          המבוגרים השתגעו!
        </motion.div>
        <div style={{ fontSize: 40, fontWeight: 800, color: '#fff', textShadow: '0 4px 0 #2a0a3d' }}>
          מופע חנוכה משפחתי <span className="emoji">🕎</span> {demo && <span style={{ fontSize: 26, background: '#ff3b5c', padding: '4px 16px', borderRadius: 12, marginRight: 14, verticalAlign: 'middle' }}>שמות לדוגמה</span>}
          {!ready && <span style={{ fontSize: 26, background: '#ffd23f', color: '#2a0a3d', padding: '4px 16px', borderRadius: 12, marginRight: 14, verticalAlign: 'middle' }}>קודם כותבים שמות ב"משתתפים והגדרות"</span>}
        </div>
      </div>
      <Donut size={210} mood="laugh" className="float" style={{ position: 'absolute', right: 200, top: 120 }} />
      <Dreidel size={130} letter="נ" className="wobble" style={{ position: 'absolute', left: 230, top: 120 }} />

      <div style={{ position: 'absolute', top: 340, left: 220, right: 220, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 34 }}>
        {games.map((g, i) => (
          <motion.button
            key={g.id}
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: focus === i ? 1.06 : 1, rotate: 0 }}
            whileHover={{ scale: 1.06, rotate: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 15, delay: focus === -1 ? i * 0.06 : 0 }}
            onMouseEnter={() => setFocus(i)}
            onClick={() => {
              sfx.pop()
              activate(i)
            }}
            style={{
              height: 200,
              borderRadius: 36,
              border: '6px solid #2a0a3d',
              background: `linear-gradient(160deg, ${g.color}, color-mix(in srgb, ${g.color} 60%, #2a0a3d))`,
              boxShadow: `0 12px 0 #2a0a3d${focus === i ? ', 0 0 0 10px #ffd23f, 0 0 50px #ffd23f' : ''}`,
              color: '#fff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              padding: '0 16px',
              textAlign: 'center',
            }}
          >
            <span className="emoji" style={{ fontSize: 76, filter: 'drop-shadow(0 6px 0 rgba(0,0,0,.3))' }}>{g.icon}</span>
            <span style={{ whiteSpace: 'nowrap' }}>
              <div style={{ fontSize: 50, fontWeight: 900, textShadow: '0 4px 0 #2a0a3d', lineHeight: 1.1 }}>{g.name}</div>
              <div style={{ fontSize: 27, fontWeight: 700, opacity: 0.95 }}>{g.blurb}</div>
            </span>
          </motion.button>
        ))}
      </div>

      <div style={{ position: 'absolute', bottom: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center' }}>
        <BigButton color="cherry" size="md" focused={focus === 6} onClick={() => activate(6)}>
          <span className="emoji">▶️</span> מסלול אוטומטי
        </BigButton>
        <BigButton color="sun" size="md" focused={focus === 7} onClick={() => activate(7)}>
          <span className="emoji">🏆</span> טקס סיום
        </BigButton>
        <BigButton color="ghost" size="sm" focused={focus === 8} onClick={() => activate(8)}>
          <span className="emoji">⚙️</span> משתתפים והגדרות
        </BigButton>
        <BigButton color="ghost" size="sm" focused={focus === 9} onClick={() => activate(9)}>
          <span className="emoji">❓</span> הסבר
        </BigButton>
      </div>
      <Hints items={[['רווח', 'התחלה'], ['חצים', 'בחירה'], ['Esc', 'תפריט מנחה'], ['F', 'מסך מלא'], ['M', 'השתקה'], ['N', 'מוזיקה']]} />
    </div>
  )
}
