import { motion } from 'motion/react'
import { useState } from 'react'
import { useKeys } from '../lib/keys'
import { getState, go, setState, useStore } from '../lib/store'
import { toggleFullscreen } from '../lib/fullscreen'
import { finishGame } from '../App'
import { sfx } from '../lib/sound'
import { IS_OFFLINE_FILE, downloadOffline } from '../lib/offline'

export default function HostMenu({ onClose }: { onClose: () => void }) {
  const s = useStore((x) => x)
  const [focus, setFocus] = useState(0)
  const [col, setCol] = useState<0 | 1>(0) // 0 = menu, 1 = participants (to the left)
  const [pf, setPf] = useState(0)
  const inGame = s.screen.name === 'game' || s.screen.name === 'autoIntro'
  const items: { label: string; icon: string; act: () => void; show?: boolean }[] = [
    { label: 'חזרה למשחק', icon: '▶️', act: onClose },
    { label: s.auto ? 'דילוג לשלב הבא במסלול' : 'סיום המשחק הזה', icon: '⏭️', act: () => { finishGame(); onClose() }, show: inGame },
    { label: 'עצירת המסלול האוטומטי', icon: '⏹️', act: () => { setState((x) => ({ ...x, auto: null, screen: { name: 'home' } })); onClose() }, show: !!s.auto },
    { label: 'מסך הבית', icon: '🏠', act: () => { setState((x) => ({ ...x, auto: null, screen: { name: 'home' } })); onClose() } },
    { label: 'טקס הסיום', icon: '🏆', act: () => { setState((x) => ({ ...x, auto: null, screen: { name: 'finale' } })); onClose() } },
    { label: 'משתתפים והגדרות', icon: '⚙️', act: () => { go({ name: 'settings' }); onClose() } },
    { label: 'הסבר איך משחקים', icon: '🤔', act: () => { setState((x) => ({ ...x, auto: null, screen: { name: 'help' } })); onClose() } },
    { label: s.muted ? 'הפעלת צלילים' : 'השתקת צלילים', icon: s.muted ? '🔊' : '🔇', act: () => setState((x) => ({ ...x, muted: !x.muted })) },
    { label: s.music ? 'כיבוי מוזיקת רקע' : 'הפעלת מוזיקת רקע', icon: '🎵', act: () => setState((x) => ({ ...x, music: !x.music })) },
    { label: 'מסך מלא', icon: '⛶', act: toggleFullscreen },
    { label: 'הורדה בלי אינטרנט (ל-24 שעות)', icon: '⬇️', act: () => void downloadOffline(), show: !IS_OFFLINE_FILE },
  ].filter((i) => i.show !== false)

  const toggle = (kind: 'adults' | 'kids', id: string) =>
    setState((x) => ({ ...x, [kind]: (x[kind] as { id: string; active: boolean }[]).map((p) => (p.id === id ? { ...p, active: !p.active } : p)) }))
  const people = [
    ...s.adults.filter((p) => p.name.trim()).map((p) => ({ kind: 'adults' as const, p })),
    ...s.kids.filter((p) => p.name.trim()).map((p) => ({ kind: 'kids' as const, p })),
  ]
  const act = () => {
    if (col === 0) items[focus]?.act()
    else if (people[pf]) toggle(people[pf].kind, people[pf].p.id)
  }
  const move = (d: number) => {
    sfx.tick()
    if (col === 0) setFocus((f) => (f + d + items.length) % items.length)
    else setPf((f) => (f + d + people.length) % Math.max(1, people.length))
  }
  // Remote-friendly: up/down inside a column, left/right between the menu and the participants.
  useKeys(
    {
      up: () => move(-1),
      down: () => move(1),
      left: () => { if (people.length) { sfx.tick(); setCol(1) } },
      right: () => { sfx.tick(); setCol(0) },
      enter: act,
      space: act,
    },
    true,
    true,
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'absolute', inset: 0, zIndex: 90, background: 'rgba(13,3,24,.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} style={{ background: '#2a0a3d', border: '6px solid #ffd23f', borderRadius: 36, padding: 30, width: 600 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: '#ffd23f', marginBottom: 20 }}>תפריט מנחה</div>
        {items.map((it, i) => (
          <button
            key={it.label}
            onMouseEnter={() => { setCol(0); setFocus(i) }}
            onClick={it.act}
            style={{ display: 'flex', alignItems: 'center', gap: 18, width: '100%', fontSize: 30, fontWeight: 800, color: '#fff', padding: '8px 20px', marginBottom: 6, borderRadius: 18, border: 'none', textAlign: 'right', background: col === 0 && focus === i ? '#ff7a1a' : 'rgba(255,255,255,.08)' }}
          >
            <span className="emoji" style={{ width: 44 }}>{it.icon}</span>
            {it.label}
          </button>
        ))}
        <div style={{ color: '#fff', opacity: 0.55, fontSize: 21, marginTop: 8 }}>חצים למעלה/למטה, Enter לבחירה, חץ שמאלה למשתתפים, Esc לסגירה</div>
      </motion.div>
      <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} style={{ background: '#2a0a3d', border: '6px solid #16c7c0', borderRadius: 36, padding: 30, width: 640 }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: '#16c7c0', marginBottom: 6 }}>מי משתתף עכשיו?</div>
        <div style={{ fontSize: 22, color: '#fff', opacity: 0.7, marginBottom: 18 }}>לחיצה מסמנת משתתף שלא רוצה להשתתף כרגע</div>
        {(['adults', 'kids'] as const).map((kind) => (
          <div key={kind} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            {(kind === 'adults' ? s.adults : s.kids).filter((p) => p.name.trim()).map((p) => (
              <button
                key={p.id}
                onClick={() => toggle(kind, p.id)}
                style={{ outline: col === 1 && people[pf]?.p.id === p.id ? '5px solid #ff7a1a' : 'none', outlineOffset: 3, fontSize: 28, fontWeight: 800, padding: '8px 18px', borderRadius: 999, border: '3px solid #fff', color: p.active ? '#2a0a3d' : '#fff', background: p.active ? (kind === 'adults' ? '#ffd23f' : '#16c7c0') : 'transparent', opacity: p.active ? 1 : 0.5, textDecoration: p.active ? 'none' : 'line-through' }}
              >
                <span className="emoji">{p.emoji}</span> {p.name}
              </button>
            ))}
          </div>
        ))}
        <div style={{ fontSize: 22, color: '#fff', opacity: 0.6 }}>
          ניקוד: {Object.values(getState().stats.adultStars).flat().length} משימות דורגו
        </div>
      </motion.div>
    </motion.div>
  )
}
