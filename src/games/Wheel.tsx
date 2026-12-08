import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Donut } from '../components/Art'
import { BigButton, Card, PersonChip, Timer } from '../components/UI'
import { fireConfetti } from '../components/Confetti'
import { segments, tasks, type WheelTask } from '../content/wheel'
import { useKeys } from '../lib/keys'
import { activeAdults, asPerson, draw, markAdultTask, markKidTurn, nextAdult, nextKid, rand } from '../lib/people'
import { gameInfo } from '../lib/plan'
import { sfx } from '../lib/sound'
import { fill, g } from '../lib/text'
import type { Adult, Kid } from '../lib/types'
import { Center, GameHeader, Hints, RoundEnd, useRounds, type GameProps } from './common'

type Phase = 'turn' | 'spinning' | 'result' | 'doing' | 'done'
const N = segments.length
const SEG = 360 / N
const R = 400

function WheelSvg() {
  return (
    <svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`}>
      <circle r={R} fill="#2a0a3d" />
      {segments.map((s, i) => {
        const a0 = ((i * SEG - 90) * Math.PI) / 180
        const a1 = (((i + 1) * SEG - 90) * Math.PI) / 180
        const r = R - 18
        const mid = i * SEG + SEG / 2
        return (
          <g key={i}>
            <path d={`M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`} fill={s.color} stroke="#2a0a3d" strokeWidth="5" />
            <g transform={`rotate(${mid})`}>
              <text y={-r + 150} textAnchor="middle" fontSize="110" className="emoji" transform={`rotate(${-mid} 0 ${-r + 120})`}>{s.icon}</text>
            </g>
          </g>
        )
      })}
      {Array.from({ length: N }).map((_, i) => {
        const a = ((i * SEG - 90) * Math.PI) / 180
        return <circle key={i} cx={(R - 9) * Math.cos(a)} cy={(R - 9) * Math.sin(a)} r="9" fill="#ffd23f" stroke="#2a0a3d" strokeWidth="3" />
      })}
      <circle r="70" fill="#ffd23f" stroke="#2a0a3d" strokeWidth="8" />
      <circle r="40" fill="#ff3b5c" stroke="#2a0a3d" strokeWidth="6" />
    </svg>
  )
}

export default function WheelGame({ rounds, onFinish }: GameProps) {
  const info = gameInfo('wheel')
  const { round, isLast, next, auto } = useRounds(rounds, onFinish)
  const [phase, setPhase] = useState<Phase>('turn')
  const [kid, setKid] = useState<Kid | undefined>(() => nextKid())
  const [angle, setAngle] = useState(0)
  const [segIdx, setSegIdx] = useState(0)
  const [live, setLive] = useState(0)
  const [task, setTask] = useState<{ text: string; icon: string; surprise: boolean; adults: Adult[] } | null>(null)
  const pointer = useAnimationControls()
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const pickTask = (idx: number) => {
    const seg = segments[idx]
    const surprise = seg.id === 'surprise'
    const age = kid?.age ?? 6
    const adults = activeAdults()
    // pair tasks are always two adults of the same gender (modesty)
    const hasPartner = (a: Adult) => adults.some((b) => b.id !== a.id && b.gender === a.gender)
    const tagged = (t: string) => adults.filter((a) => (a.tags ?? []).includes(t))
    const ok = (t: WheelTask) => (!t.minAge || age >= t.minAge) && (!t.needs || tagged(t.needs).length > 0) && (!t.text.includes('{B}') || adults.some(hasPartner))
    const segOk = (t: WheelTask) => (surprise ? true : t.seg === seg.id) && ok(t)
    // inside jokes (tagged in settings) come up often - they get the biggest laughs
    const jokes = tasks.filter((t) => t.needs && segOk(t))
    const tk = jokes.length && Math.random() < 0.5 ? draw('wheel-tasks', tasks, (t) => !!t.needs && segOk(t)) : draw('wheel-tasks', tasks, segOk)
    const pair = tk.text.includes('{B}')
    const A = tk.needs ? rand(tagged(tk.needs)) : nextAdult([], pair ? hasPartner : undefined)
    const B = A ? nextAdult([A.id], (b) => b.gender === A.gender) : undefined
    const text = fill(tk.text, { A: A && asPerson(A), B: B && asPerson(B), K: kid && asPerson(kid) })
    const used = [A, B].filter((p, i) => p && tk.text.includes(i === 0 ? '{A' : '{B')) as Adult[]
    setTask({ text, icon: tk.icon, surprise, adults: used })
  }

  const spin = () => {
    if (phase !== 'turn') return
    if (kid) markKidTurn(kid, 'wheel')
    setPhase('spinning')
    sfx.whoosh()
    const start = angle
    const target = start + 360 * (5 + Math.floor(Math.random() * 3)) + Math.random() * 360
    const dur = 5200 + Math.random() * 1500
    const t0 = performance.now()
    let lastSeg = Math.floor((((start % 360) + 360) % 360) / SEG)
    const loop = (now: number) => {
      const p = Math.min(1, (now - t0) / dur)
      const e = 1 - Math.pow(1 - p, 4)
      const a = start + (target - start) * e
      setAngle(a)
      const s = Math.floor((((a % 360) + 360) % 360) / SEG)
      if (s !== lastSeg) {
        lastSeg = s
        setLive(Math.floor((((360 - (a % 360)) % 360) + 360) % 360 / SEG) % N)
        sfx.tick()
        void pointer.start({ rotate: [-28, 0], transition: { duration: 0.18 } })
      }
      if (p < 1) raf.current = requestAnimationFrame(loop)
      else {
        // segment under the top pointer
        const idx = Math.floor((((360 - (a % 360)) % 360) + 360) % 360 / SEG) % N
        setSegIdx(idx)
        pickTask(idx)
        sfx.crash()
        sfx.sparkle()
        fireConfetti(160, 960, 380)
        setTimeout(() => setPhase('result'), 600)
      }
    }
    raf.current = requestAnimationFrame(loop)
  }

  const finishTask = () => {
    if (task) markAdultTask(task.adults.map((a) => a.id))
    sfx.success()
    fireConfetti(200)
    setPhase('done')
  }
  const another = () => {
    pickTask(segIdx)
    sfx.boing()
  }
  const nextRound = () => {
    next()
    if (!isLast) {
      setKid(nextKid())
      setTask(null)
      setPhase('turn')
    }
  }

  useKeys(
    phase === 'turn'
      ? { space: spin, enter: spin }
      : phase === 'result'
        ? { space: () => setPhase('doing'), enter: () => setPhase('doing'), down: finishTask, right: another }
        : phase === 'doing'
          ? { space: finishTask, enter: finishTask }
          : {},
  )

  const seg = segments[segIdx]
  const showWheel = phase === 'turn' || phase === 'spinning'

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <GameHeader info={info} round={round} rounds={rounds} />
      {showWheel && (
        <>
          <div style={{ position: 'absolute', top: 210, left: 960 - R - 40 - 280, width: R * 2, height: R * 2 }}>
            <div style={{ transform: `rotate(${angle}deg)`, width: R * 2, height: R * 2, filter: 'drop-shadow(0 20px 0 #2a0a3d)' }}>
              <WheelSvg />
            </div>
            <motion.div animate={pointer} style={{ position: 'absolute', top: -46, left: R - 46, width: 92, height: 120, transformOrigin: '50% 20%' }}>
              <svg viewBox="0 0 92 120" width="92" height="120">
                <path d="M10 10 H82 L46 112Z" fill="#ffd23f" stroke="#2a0a3d" strokeWidth="8" strokeLinejoin="round" />
                <circle cx="46" cy="32" r="12" fill="#ff3b5c" />
              </svg>
            </motion.div>
          </div>
          {kid && (
            <div style={{ position: 'absolute', top: 260, right: 210, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="shadow-pop" style={{ fontSize: 64, fontWeight: 900, color: '#fff', textAlign: 'center', lineHeight: 1.2 }}>
                {phase === 'spinning' ? 'מסתובב...' : g(kid.gender, 'תורו של', 'תורה של')}
              </motion.div>
              <PersonChip emoji={kid.emoji} name={kid.name} color="#ffd23f" size={56} />
              {phase === 'spinning' && (
                <motion.div key={live} initial={{ scale: 1.3 }} animate={{ scale: 1 }} style={{ background: segments[live].color, border: '6px solid #2a0a3d', borderRadius: 999, padding: '8px 36px', fontSize: 48, fontWeight: 900, color: '#fff', textShadow: '0 3px 0 #2a0a3d', boxShadow: '0 8px 0 #2a0a3d', whiteSpace: 'nowrap' }}>
                  <span className="emoji">{segments[live].icon}</span> {segments[live].id === 'kidChooses' ? `${kid.name} ${g(kid.gender, 'מחליט', 'מחליטה')}` : segments[live].label}
                </motion.div>
              )}
              <Donut size={200} mood={phase === 'spinning' ? 'wow' : 'happy'} className={phase === 'spinning' ? 'shake' : 'float'} />
              {phase === 'turn' && (
                <BigButton color="cherry" size="lg" hint="רווח" onClick={spin}>
                  <span className="emoji">🎡</span> {g(kid.gender, 'סובב', 'סובבי')}!
                </BigButton>
              )}
            </div>
          )}
        </>
      )}

      {(phase === 'result' || phase === 'doing') && task && (
        <Center gap={34}>
          <motion.div initial={{ scale: 0, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }} style={{ background: seg.color, border: '6px solid #2a0a3d', borderRadius: 999, padding: '8px 40px', fontSize: 46, fontWeight: 900, color: '#fff', textShadow: '0 3px 0 #2a0a3d', boxShadow: '0 8px 0 #2a0a3d' }}>
            <span className="emoji">{seg.icon}</span> {task.surprise ? 'הפתעה! משימה מכל הסוגים' : seg.id === 'kidChooses' && kid ? `${kid.name} ${g(kid.gender, 'מחליט', 'מחליטה')}!` : seg.label}
          </motion.div>
          <AnimatePresence mode="wait">
            <motion.div key={task.text} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
              <Card style={{ padding: '30px 60px', textAlign: 'center', maxWidth: 1450 }}>
                <div className="emoji" style={{ fontSize: phase === 'doing' ? 110 : 170 }}>{task.icon}</div>
                <div style={{ fontSize: task.text.length > 60 ? 56 : 66, fontWeight: 900, color: '#2a0a3d', lineHeight: 1.2 }}>{task.text}</div>
              </Card>
            </motion.div>
          </AnimatePresence>
          {phase === 'result' && (
            <div style={{ display: 'flex', gap: 24 }}>
              <BigButton color="green" size="md" hint="רווח" onClick={() => setPhase('doing')}>
                <span className="emoji">⏱️</span> טיימר 20 שניות
              </BigButton>
              <BigButton color="orange" size="md" hint="⬇" onClick={finishTask}>
                <span className="emoji">👏</span> בוצע!
              </BigButton>
              <BigButton color="ghost" size="sm" hint="➡" onClick={another}>
                משימה אחרת
              </BigButton>
            </div>
          )}
          {phase === 'doing' && (
            <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
              <Timer seconds={20} running onEnd={finishTask} size={200} />
              <BigButton color="orange" size="md" hint="רווח" onClick={finishTask}>
                <span className="emoji">👏</span> בוצע!
              </BigButton>
            </div>
          )}
        </Center>
      )}

      {phase === 'done' && (
        <Center gap={36}>
          <Donut size={240} mood="laugh" className="float" />
          <div className="shadow-pop" style={{ fontSize: 86, fontWeight: 900, color: '#ffd23f' }}>כל הכבוד! מחיאות כפיים!</div>
          <RoundEnd auto={auto} isLast={isLast} onNext={nextRound} onExit={onFinish} />
        </Center>
      )}
      <Hints items={phase === 'turn' ? [['רווח', 'סיבוב']] : phase === 'result' ? [['רווח', 'טיימר'], ['⬇', 'בוצע'], ['➡', 'משימה אחרת']] : [['רווח', 'הבא']]} />
    </div>
  )
}
