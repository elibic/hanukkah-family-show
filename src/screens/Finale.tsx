import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Donut, Dreidel, Star, Trophy } from '../components/Art'
import { BigButton, Hints } from '../components/UI'
import { fireConfetti } from '../components/Confetti'
import { adultTitles, kidTitles, tinyTitle } from '../content/titles'
import { useKeys } from '../lib/keys'
import { shuffle } from '../lib/people'
import { getState, go } from '../lib/store'
import { sfx } from '../lib/sound'
import { g } from '../lib/text'
import type { Gender } from '../lib/types'

interface Award {
  id: string
  name: string
  emoji: string
  gender: Gender
  title: string
  icon: string
  reason?: string
  kind: 'kid' | 'adult'
  /** kids: how many turns they had as the boss */
  turns?: number
}

function computeAwards(): Award[] {
  const s = getState()
  const st = s.stats
  const kids = s.kids.filter((k) => k.name.trim())
  const adults = s.adults.filter((a) => a.name.trim())
  const out: Award[] = []

  // ---- kids: every kid gets a unique, positive title
  const taken = new Set<string>()
  const ordered = [...kids].sort((a, b) => (st.kidTurns[b.id] ?? 0) - (st.kidTurns[a.id] ?? 0))
  const generic = shuffle(kidTitles.filter((t) => !t.game))
  for (const k of ordered) {
    let t = k.age <= 3 && !taken.has(tinyTitle.id) ? tinyTitle : undefined
    if (!t) {
      const games = Object.entries(st.kidGames[k.id] ?? {}).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
      for (const [game] of games) {
        const cand = kidTitles.find((x) => x.game === game && !taken.has(x.id))
        if (cand) {
          t = cand
          break
        }
      }
    }
    if (!t) t = generic.find((x) => !taken.has(x.id)) ?? kidTitles.find((x) => !taken.has(x.id)) ?? kidTitles[0]
    taken.add(t.id)
    out.push({ id: k.id, name: k.name, emoji: k.emoji, gender: k.gender, title: g(k.gender, t.m, t.f), icon: t.icon, kind: 'kid', turns: st.kidTurns[k.id] ?? 0 })
  }

  // ---- adults: funny titles from their results
  const avg = (id: string) => {
    const a = st.adultStars[id] ?? []
    return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
  }
  const done = new Set<string>()
  const give = (id: string | undefined, t: { m: string; f: string; icon: string }, reason: string) => {
    if (!id || done.has(id)) return
    const a = adults.find((x) => x.id === id)!
    done.add(id)
    out.push({ id, name: a.name, emoji: a.emoji, gender: a.gender, title: g(a.gender, t.m, t.f), icon: t.icon, reason, kind: 'adult' })
  }
  const best = (score: (id: string) => number, min = 0.0001) => {
    const c = adults.filter((a) => !done.has(a.id) && score(a.id) >= min).sort((a, b) => score(b.id) - score(a.id))
    return c[0]?.id
  }
  const top = best(avg)
  give(top, adultTitles.topStars, top ? `ממוצע ${avg(top).toFixed(1)} כוכבים` : '')
  const bl = best((id) => st.blindHits[id] ?? 0)
  give(bl, adultTitles.blind, bl ? `ניחש${adults.find((a) => a.id === bl)?.gender === 'f' ? 'ה' : ''} ${st.blindHits[bl]} דברים בלי לראות` : '')
  const du = best((id) => st.duelWins[id] ?? 0)
  give(du, adultTitles.duel, du ? `ניצחונות בדו קרב: ${st.duelWins[du]}` : '')
  const busy = best((id) => st.adultTasks[id] ?? 0)
  give(busy, adultTitles.busy, busy ? `ביצע${adults.find((a) => a.id === busy)?.gender === 'f' ? 'ה' : ''} ${st.adultTasks[busy]} משימות` : '')
  const rated = adults.filter((a) => !done.has(a.id) && (st.adultStars[a.id]?.length ?? 0) > 0).sort((a, b) => avg(a.id) - avg(b.id))
  if (rated.length) give(rated[0].id, adultTitles.effort, 'וזה מה שחשוב!')
  const extras = shuffle(adultTitles.extra)
  adults.filter((a) => !done.has(a.id)).forEach((a, i) => give(a.id, extras[i % extras.length], 'בזכות הופעה בלתי נשכחת'))
  return out
}

export default function Finale() {
  const awards = useMemo(computeAwards, [])
  const kids = awards.filter((a) => a.kind === 'kid')
  const adults = awards.filter((a) => a.kind === 'adult')
  // step 0 = intro, 1..kids = kid reveals, then adults, last = all
  const [step, setStep] = useState(0)
  const total = awards.length
  const current = step >= 1 && step <= total ? awards[step - 1] : null
  const finalScreen = step > total

  useEffect(() => {
    if (step === 0) {
      sfx.drumroll(1.5)
      setTimeout(() => fireConfetti(200), 1500)
    } else if (current) {
      sfx.drumroll(0.8)
      setTimeout(() => {
        sfx.crash()
        sfx.sparkle()
        fireConfetti(current.kind === 'kid' ? 260 : 160)
      }, 800)
    } else {
      const ids = [0, 600, 1200, 1800].map((t, i) => setTimeout(() => fireConfetti(220, 300 + i * 440, 300), t))
      sfx.sparkle()
      return () => ids.forEach(clearTimeout)
    }
  }, [step, current])

  // One press = one title. Presses while a title is still being revealed are ignored,
  // so a double click or an impatient second press never skips anyone.
  const lockUntil = useRef(0)
  const stepBy = (d: number) => {
    const now = performance.now()
    if (now < lockUntil.current) return
    lockUntil.current = now + 1300
    setStep((s) => Math.max(0, Math.min(s + d, total + 1)))
  }
  const advance = () => stepBy(1)
  useKeys({ space: advance, enter: advance, left: advance, right: () => stepBy(-1) })

  return (
    <div
      style={{ position: 'absolute', inset: 0 }}
      // a click anywhere advances - but not a click on a button, which already does its own thing
      onClick={(e) => !(e.target as HTMLElement).closest('button') && advance()}
    >
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="intro" exit={{ opacity: 0, scale: 0.5 }} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
            <div style={{ display: 'flex', gap: 60, alignItems: 'flex-end' }}>
              <Trophy size={200} color="#c0c0c0" className="float" />
              <Trophy size={300} className="float" />
              <Trophy size={200} color="#e0884a" className="float" />
            </div>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.4 }} className="shadow-pop" style={{ fontSize: 150, fontWeight: 900, color: '#ffd23f', WebkitTextStroke: '6px #2a0a3d', paintOrder: 'stroke fill' }}>
              טקס הסיום!
            </motion.div>
            <div style={{ fontSize: 50, fontWeight: 800, color: '#fff', textShadow: '0 4px 0 #2a0a3d' }}>וגם הפעם... כולם זוכים בתואר! <span className="emoji">🎉</span></div>
            <BigButton color="cherry" size="lg" hint="רווח" onClick={advance}>מתחילים בחלוקת התארים</BigButton>
          </motion.div>
        )}
        {current && (
          <motion.div key={current.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -400 }} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: '#fff', opacity: 0.85, marginBottom: 40 }}>
              {current.kind === 'kid' ? `התואר ${kids.indexOf(current) + 1} מתוך ${kids.length}` : 'ועכשיו... המבוגרים!'}
            </div>
            <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 10, delay: 0.7 }} style={{ position: 'relative' }}>
              <div style={{ width: 320, height: 320, borderRadius: '50%', background: current.kind === 'kid' ? 'radial-gradient(#fff6c4, #ffd23f)' : 'radial-gradient(#d9fffd, #16c7c0)', border: '12px solid #2a0a3d', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 100px #ffd23f' }}>
                <span className="emoji" style={{ fontSize: 200 }}>{current.emoji}</span>
              </div>
              <span className="emoji" style={{ position: 'absolute', top: -66, left: 90, fontSize: 130, transform: 'rotate(-10deg)' }}>👑</span>
              <span className="emoji" style={{ position: 'absolute', bottom: -20, right: -40, fontSize: 130 }}>{current.icon}</span>
            </motion.div>
            <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }} className="shadow-pop" style={{ fontSize: 100, fontWeight: 900, color: '#fff' }}>
              {current.name}
            </motion.div>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 1.3, stiffness: 200, damping: 10 }} style={{ background: '#ff3b5c', border: '8px solid #2a0a3d', borderRadius: 30, padding: '10px 60px', fontSize: current.title.length > 18 ? 68 : 92, fontWeight: 900, whiteSpace: 'nowrap', color: '#ffd23f', boxShadow: '0 14px 0 #2a0a3d', textShadow: '0 5px 0 #2a0a3d' }}>
              {current.title}
            </motion.div>
            {current.reason && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} style={{ fontSize: 40, color: '#fff', fontWeight: 700 }}>
                {current.reason}
              </motion.div>
            )}
            {step === total && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }} style={{ position: 'absolute', bottom: 22, fontSize: 34, fontWeight: 800, color: '#ffd23f', background: 'rgba(0,0,0,.45)', padding: '8px 30px', borderRadius: 999 }}>
                לחיצה נוספת - הסיכום של כל הילדים <span className="emoji">👑</span>
              </motion.div>
            )}
          </motion.div>
        )}
        {finalScreen && <Summary key="all" kids={kids} adults={adults} />}
      </AnimatePresence>
      {!finalScreen && step !== total && <Hints items={[['רווח', 'התואר הבא'], ['➡', 'חזרה']]} />}
    </div>
  )
}

/** The last screen: every kid with their title, and a thank-you row for the adults. */
function Summary({ kids, adults }: { kids: Award[]; adults: Award[] }) {
  const cols = kids.length <= 3 ? Math.max(1, kids.length) : kids.length <= 6 ? 3 : 4
  const big = kids.length <= 6
  return (
    <motion.div key="all" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', inset: '92px 190px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div className="shadow-pop" style={{ fontSize: 84, fontWeight: 900, color: '#ffd23f', WebkitTextStroke: '5px #2a0a3d', paintOrder: 'stroke fill', lineHeight: 1.1 }}>
        חג חנוכה שמח! <span className="emoji">🕎</span>
      </div>
      <div style={{ fontSize: 46, fontWeight: 900, color: '#fff', textShadow: '0 4px 0 #2a0a3d' }}>
        <span className="emoji">👑</span> הבוסים של הערב <span className="emoji">👑</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 18, width: kids.length <= 2 ? '60%' : '100%' }}>
        {kids.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ scale: 0, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 160, damping: 12 }}
            style={{ background: 'linear-gradient(#fff6c4, #ffd23f)', border: '6px solid #2a0a3d', borderRadius: 30, padding: big ? '14px 20px' : '8px 14px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 10px 0 #2a0a3d' }}
          >
            <span className="emoji" style={{ fontSize: big ? 96 : 70 }}>{a.emoji}</span>
            <div style={{ color: '#2a0a3d', lineHeight: 1.15, minWidth: 0 }}>
              <div style={{ fontSize: big ? 48 : 38, fontWeight: 900 }}>{a.name}</div>
              <div style={{ fontSize: big ? 30 : 25, fontWeight: 800, color: '#c4123a' }}>
                <span className="emoji">{a.icon}</span> {a.title}
              </div>
              {!!a.turns && (
                <div style={{ fontSize: big ? 24 : 20, fontWeight: 700, opacity: 0.75, marginTop: 2 }}>
                  {g(a.gender, 'היה הבוס', 'הייתה הבוסית')} {a.turns === 1 ? 'פעם אחת' : `${a.turns} פעמים`}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
      {adults.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + kids.length * 0.15 }} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginTop: 6 }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: '#fff', opacity: 0.9 }}>
            ותודה למבוגרים שעשו כמיטב יכולתם <span className="emoji">😅</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            {adults.map((a) => (
              <div key={a.id} style={{ background: '#16c7c0', border: '4px solid #2a0a3d', borderRadius: 999, padding: '4px 18px 4px 22px', display: 'flex', alignItems: 'center', gap: 8, color: '#2a0a3d', fontSize: 23, fontWeight: 800 }}>
                <span className="emoji" style={{ fontSize: 32 }}>{a.emoji}</span>
                <b style={{ fontWeight: 900 }}>{a.name}</b> - {a.title}
              </div>
            ))}
          </div>
        </motion.div>
      )}
      <div style={{ display: 'flex', gap: 30, alignItems: 'center', marginTop: 'auto' }}>
        <Donut size={110} mood="laugh" className="float" />
        <Dreidel size={80} letter="ג" color="#ff7a1a" className="wobble" />
        <div style={{ display: 'flex' }}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={52} />)}</div>
        <BigButton color="ghost" size="sm" onClick={() => go({ name: 'home' })}>חזרה למסך הבית</BigButton>
      </div>
    </motion.div>
  )
}
