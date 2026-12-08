import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Curtain, Donut } from '../components/Art'
import { BigButton, Card } from '../components/UI'
import { fireConfetti } from '../components/Confetti'
import { memoryObjects } from '../content/prompts'
import { useKeys } from '../lib/keys'
import { drawMany, markKidsGame, shuffle } from '../lib/people'
import { gameInfo } from '../lib/plan'
import { sfx } from '../lib/sound'
import { Center, GameHeader, Hints, RoundEnd, useRounds, type GameProps } from './common'

const levels = [
  { id: 'tiny', label: 'קטנטנים', icon: '🐣', count: 3, missing: 1, keep: true },
  { id: 'easy', label: 'קל', icon: '🙂', count: 5, missing: 1, keep: true },
  { id: 'medium', label: 'בינוני', icon: '😎', count: 8, missing: 1, keep: true },
  { id: 'hard', label: 'קשה', icon: '🔥', count: 12, missing: 1, keep: false },
  { id: 'champ', label: 'אלופים', icon: '🏆', count: 12, missing: 2, keep: false },
]
const SHOW = 8
type Obj = (typeof memoryObjects)[number]
type Phase = 'setup' | 'show' | 'curtain' | 'guess' | 'reveal' | 'done'
const tileColors = ['#ff7a1a', '#16c7c0', '#ffd23f', '#8a3dff', '#ff3b5c', '#5fd35a', '#2aa7ff', '#ff5fb0']

function Grid({ objs, missing, revealed, size }: { objs: (Obj | null)[]; missing: string[]; revealed: boolean; size: number }) {
  const cols = objs.length <= 3 ? objs.length : objs.length <= 5 ? objs.length : objs.length <= 8 ? 4 : 6
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: size * 0.14, justifyContent: 'center' }}>
      {objs.map((o, i) => {
        const isMissing = o && missing.includes(o.id)
        const hidden = isMissing && !revealed
        return (
          <motion.div
            key={o ? o.id : `empty${i}`}
            layout
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: hidden ? 1 : 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: i * 0.04 }}
            style={{
              width: size,
              height: size,
              borderRadius: size * 0.2,
              background: hidden ? 'rgba(255,255,255,.12)' : '#fff',
              border: hidden ? `6px dashed #ffd23f` : `6px solid #2a0a3d`,
              boxShadow: hidden ? 'none' : `0 10px 0 #2a0a3d, inset 0 -14px 0 ${tileColors[i % tileColors.length]}55`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {hidden ? (
              <span style={{ fontSize: size * 0.55, fontWeight: 900, color: '#ffd23f' }}>?</span>
            ) : (
              o && (
                <motion.span
                  className="emoji"
                  initial={isMissing ? { scale: 0, rotate: 180 } : false}
                  animate={isMissing ? { scale: [0, 1.4, 1], rotate: 0 } : {}}
                  transition={{ duration: 0.7 }}
                  style={{ fontSize: size * 0.62 }}
                >
                  {o.icon}
                </motion.span>
              )
            )}
            {isMissing && revealed && <div className="pulse-glow" style={{ position: 'absolute', inset: -10, borderRadius: size * 0.24, border: '8px solid #ffd23f' }} />}
          </motion.div>
        )
      })}
    </div>
  )
}

export default function MissingGame({ rounds, onFinish }: GameProps) {
  const info = gameInfo('missing')
  const { round, isLast, next, auto } = useRounds(rounds, onFinish)
  const [phase, setPhase] = useState<Phase>('setup')
  const [level, setLevel] = useState(1)
  const [objs, setObjs] = useState<Obj[]>([])
  const [missing, setMissing] = useState<Obj[]>([])
  const [layout, setLayout] = useState<(Obj | null)[]>([])
  const [left, setLeft] = useState(SHOW)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const L = levels[level]
  const size = L.count <= 3 ? 300 : L.count <= 5 ? 240 : L.count <= 8 ? 200 : 170

  const start = () => {
    const chosen = drawMany('memory-objects', memoryObjects, L.count)
    setObjs(chosen)
    setLayout(chosen)
    setMissing([])
    setPhase('show')
    setLeft(SHOW)
    sfx.whoosh()
    for (let i = 1; i <= SHOW; i++)
      later(() => {
        setLeft(SHOW - i)
        if (SHOW - i <= 3 && SHOW - i > 0) sfx.tick()
      }, i * 1000)
    later(() => {
      setPhase('curtain')
      sfx.curtain()
    }, SHOW * 1000)
    later(() => {
      const gone = shuffle(chosen).slice(0, L.missing)
      setMissing(gone)
      setLayout(L.keep ? chosen : shuffle(chosen.filter((o) => !gone.includes(o))))
    }, SHOW * 1000 + 1300)
    later(() => {
      setPhase('guess')
      sfx.surprise()
    }, SHOW * 1000 + 2200)
  }
  const reveal = () => {
    setPhase('reveal')
    if (!L.keep) setLayout((l) => [...(l as Obj[]), ...missing])
    sfx.crash()
    sfx.sparkle()
    fireConfetti(220)
    markKidsGame('memory')
  }
  const nextRound = () => {
    next()
    if (!isLast) setPhase('setup')
  }
  useKeys(
    phase === 'setup'
      ? { right: () => { setLevel((l) => Math.max(0, l - 1)); sfx.tick() }, left: () => { setLevel((l) => Math.min(levels.length - 1, l + 1)); sfx.tick() }, space: start, enter: start }
      : phase === 'guess'
        ? { space: reveal, enter: reveal }
        : {},
  )

  const curtainClosed = phase === 'curtain'
  const missingIds = missing.map((m) => m.id)

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <GameHeader info={info} round={round} rounds={rounds} />
      {phase === 'setup' && (
        <Center gap={40}>
          <Donut size={200} mood="wow" className="float" />
          <div className="shadow-pop" style={{ fontSize: 76, fontWeight: 900, color: '#fff', textAlign: 'center' }}>
            תסתכלו טוב טוב... משהו עומד להיעלם!
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            {levels.map((l, i) => (
              <BigButton key={l.id} color={i === level ? 'sun' : 'ghost'} focused={i === level} size="sm" onClick={() => setLevel(i)}>
                <span className="emoji">{l.icon}</span> {l.label} ({l.missing === 2 ? '2 נעלמים' : l.count})
              </BigButton>
            ))}
          </div>
          <BigButton color="cherry" size="lg" hint="רווח" onClick={start}>
            <span className="emoji">👀</span> מתחילים!
          </BigButton>
        </Center>
      )}

      {(phase === 'show' || phase === 'curtain' || phase === 'guess' || phase === 'reveal' || phase === 'done') && (
        <div style={{ position: 'absolute', inset: '170px 200px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
          <div style={{ height: 110, display: 'flex', alignItems: 'center' }}>
            {phase === 'show' && (
              <div className="shadow-pop" style={{ fontSize: 70, fontWeight: 900, color: '#fff' }}>
                תזכרו! <span style={{ color: '#ffd23f' }}>{left}</span>
              </div>
            )}
            {phase === 'guess' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="shadow-pop" style={{ fontSize: 90, fontWeight: 900, color: '#ffd23f' }}>
                {L.missing === 2 ? 'אילו שני דברים נעלמו?' : 'מה נעלם?'}
              </motion.div>
            )}
            {phase === 'reveal' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                <Card color="#ffd23f" style={{ padding: '6px 40px', fontSize: 70, fontWeight: 900, color: '#2a0a3d' }}>
                  {missing.map((m) => `${m.icon} ${m.name}`).join('  +  ')}
                </Card>
              </motion.div>
            )}
          </div>
          {phase === 'show' && (
            <div style={{ width: 900, height: 18, background: 'rgba(255,255,255,.2)', borderRadius: 9, overflow: 'hidden' }}>
              <motion.div initial={{ width: '100%' }} animate={{ width: '0%' }} transition={{ duration: SHOW, ease: 'linear' }} style={{ height: '100%', background: '#ffd23f' }} />
            </div>
          )}
          <Grid objs={phase === 'show' ? objs : layout} missing={phase === 'show' ? [] : missingIds} revealed={phase === 'reveal'} size={size} />
          {phase === 'guess' && (
            <BigButton color="green" size="md" hint="רווח" onClick={reveal}>
              <span className="emoji">🎉</span> חשיפה!
            </BigButton>
          )}
          {phase === 'reveal' && <RoundEnd auto={auto} isLast={isLast} onNext={nextRound} onExit={onFinish} />}
        </div>
      )}

      {/* curtain animation */}
      <AnimatePresence>
        {curtainClosed && (
          <>
            <motion.div key="cl" initial={{ x: -1000 }} animate={{ x: 0 }} exit={{ x: -1000 }} transition={{ duration: 0.8, ease: 'easeInOut' }} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 970, zIndex: 30 }}>
              <Curtain side="left" style={{ width: '100%', height: '100%' }} />
            </motion.div>
            <motion.div key="cr" initial={{ x: 1000 }} animate={{ x: 0 }} exit={{ x: 1000 }} transition={{ duration: 0.8, ease: 'easeInOut' }} style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 970, zIndex: 30 }}>
              <Curtain side="right" style={{ width: '100%', height: '100%' }} />
            </motion.div>
            <motion.div key="ct" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.6 }} className="shadow-pop" style={{ position: 'absolute', inset: 0, zIndex: 31, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: '#ffd23f' }}>
              <span className="emoji">🤫</span> ששש...
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <Hints items={phase === 'setup' ? [['חצים', 'רמה'], ['רווח', 'התחלה']] : phase === 'guess' ? [['רווח', 'חשיפה']] : [['Esc', 'תפריט']]} />
    </div>
  )
}
