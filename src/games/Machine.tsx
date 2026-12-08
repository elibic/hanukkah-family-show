import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Bulbs, Donut, Star } from '../components/Art'
import { BigButton, Card, PersonChip, Timer } from '../components/UI'
import { fireConfetti } from '../components/Confetti'
import { actions, compatible, styles, type Action, type Style } from '../content/machine'
import { useKeys } from '../lib/keys'
import { activeAdults, addStars, draw, markAdultTask, markKidTurn, nextAdult, nextKid, rand } from '../lib/people'
import { gameInfo } from '../lib/plan'
import { sfx } from '../lib/sound'
import { g, turnOf } from '../lib/text'
import type { Adult, Kid } from '../lib/types'
import { Center, GameHeader, Hints, RoundEnd, useRounds, type GameProps } from './common'

type Phase = 'turn' | 'spinning' | 'result' | 'performing' | 'rating' | 'done'
type Face = { key: string; icon: string; text: string }

function Reel({ pool, final, spinKey, stopAfter, color }: { pool: Face[]; final: Face | null; spinKey: number; stopAfter: number; color: string }) {
  const [shown, setShown] = useState<Face | null>(final)
  const [spinning, setSpinning] = useState(false)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!spinKey || !final) return
    setSpinning(true)
    const t0 = performance.now()
    let to = 0
    const tick = () => {
      const el = performance.now() - t0
      if (el >= stopAfter) {
        setShown(final)
        setN((x) => x + 1)
        setSpinning(false)
        sfx.clunk()
        return
      }
      setShown(rand(pool))
      setN((x) => x + 1)
      sfx.reelTick()
      const remain = stopAfter - el
      to = window.setTimeout(tick, remain < 600 ? 230 : remain < 1300 ? 130 : 65)
    }
    tick()
    return () => clearTimeout(to)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinKey])
  return (
    <div style={{ width: 440, height: 330, background: '#fff', borderRadius: 30, border: '8px solid #2a0a3d', overflow: 'hidden', position: 'relative', boxShadow: `inset 0 30px 30px -20px rgba(0,0,0,.35), inset 0 -30px 30px -20px rgba(0,0,0,.35), 0 0 0 8px ${color}` }}>
      <AnimatePresence initial={false}>
        {shown && (
          <motion.div
            key={n}
            initial={{ y: -330 }}
            animate={{ y: 0 }}
            exit={{ y: 330 }}
            transition={spinning ? { duration: 0.06, ease: 'linear' } : { type: 'spring', stiffness: 400, damping: 14 }}
            style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, filter: spinning ? 'blur(2px)' : 'none', padding: 14 }}
          >
            <span className="emoji" style={{ fontSize: 130 }}>{shown.icon}</span>
            <span style={{ fontSize: shown.text.length > 16 ? 34 : 42, fontWeight: 900, color: '#2a0a3d', textAlign: 'center', lineHeight: 1.1 }}>{shown.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
      {!shown && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 160, fontWeight: 900, color: color }}>?</div>}
    </div>
  )
}

export default function MachineGame({ rounds, onFinish }: GameProps) {
  const info = gameInfo('machine')
  const { round, isLast, next, auto } = useRounds(rounds, onFinish)
  const [phase, setPhase] = useState<Phase>('turn')
  const [kid, setKid] = useState<Kid | undefined>(() => nextKid())
  const [adult, setAdult] = useState<Adult | undefined>()
  const [action, setAction] = useState<Action | undefined>()
  const [style, setStyle] = useState<Style | undefined>()
  const [spinKey, setSpinKey] = useState(0)
  const [stars, setStars] = useState(3)
  const [lever, setLever] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const gender = adult?.gender ?? 'm'
  const adultPool: Face[] = activeAdults().map((a) => ({ key: a.id, icon: a.emoji, text: a.name }))
  const actionPool: Face[] = actions.map((a) => ({ key: a.id, icon: a.icon, text: a.text }))
  const stylePool: Face[] = styles.map((s) => ({ key: s.id, icon: s.icon, text: s[gender] }))

  const spin = (newKid: boolean) => {
    if (!adultPool.length) return
    const a = nextAdult()!
    const act = draw('machine-actions', actions)
    const st = draw('machine-styles', styles, (s) => compatible(act, s) && (!s.menOnly || a.gender === 'm'))
    if (newKid && kid) markKidTurn(kid, 'machine')
    setAdult(a)
    setAction(act)
    setStyle(st)
    setLever(true)
    sfx.whoosh()
    sfx.drumroll(4.2)
    setSpinKey((k) => k + 1)
    setPhase('spinning')
    timers.current.push(window.setTimeout(() => setLever(false), 500))
    timers.current.push(
      window.setTimeout(() => {
        sfx.crash()
        sfx.sparkle()
        fireConfetti(120, 960, 300)
        setPhase('result')
      }, 4700),
    )
  }

  const startTimer = () => {
    setPhase('performing')
  }
  const reroll = () => spin(false)
  const skip = () => {
    setKid(nextKid())
    setAdult(undefined)
    setPhase('turn')
  }
  const confirmStars = (n = stars) => {
    if (adult) {
      addStars(adult.id, n)
      markAdultTask([adult.id])
    }
    sfx.success()
    if (n >= 4) fireConfetti(220)
    setStars(n)
    setPhase('done')
  }
  const nextRound = () => {
    next()
    if (!isLast) {
      setKid(nextKid())
      setAdult(undefined)
      setStars(3)
      setPhase('turn')
    }
  }

  useKeys(
    phase === 'turn'
      ? { space: () => spin(true), enter: () => spin(true) }
      : phase === 'result'
        ? { space: startTimer, enter: startTimer, right: reroll, left: skip }
        : phase === 'performing'
          ? { space: () => setPhase('rating'), enter: () => setPhase('rating') }
          : phase === 'rating'
            ? {
                right: () => { setStars((s) => Math.max(1, s - 1)); sfx.star(stars - 1) },
                left: () => { setStars((s) => Math.min(5, s + 1)); sfx.star(stars + 1) },
                enter: () => confirmStars(),
                space: () => confirmStars(),
              }
            : {},
  )

  const sentence = adult && action && style ? `${adult.name} ${g(adult.gender, 'צריך', 'צריכה')} ${action.text} ${style[adult.gender]}!` : ''
  const showMachine = phase === 'turn' || phase === 'spinning' || phase === 'result'

  if (!adultPool.length) {
    return (
      <Center>
        <div style={{ fontSize: 60, color: '#fff', fontWeight: 900 }}>צריך להוסיף מבוגרים במסך ההגדרות</div>
        <BigButton onClick={onFinish}>חזרה</BigButton>
      </Center>
    )
  }

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <GameHeader info={info} round={round} rounds={rounds} />

      {showMachine && (
        <div style={{ position: 'absolute', top: 160, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <AnimatePresence mode="wait">
            {phase === 'turn' && kid && (
              <motion.div key={kid.id} initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }} style={{ display: 'flex', alignItems: 'center', gap: 24, height: 120 }}>
                <span className="shadow-pop" style={{ fontSize: 66, fontWeight: 900, color: '#fff' }}>{turnOf(kid)}</span>
                <PersonChip emoji={kid.emoji} name={kid.name} color="#16c7c0" size={44} />
              </motion.div>
            )}
            {phase === 'spinning' && (
              <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="shadow-pop" style={{ fontSize: 70, fontWeight: 900, color: '#ffd23f', height: 120, display: 'flex', alignItems: 'center' }}>
                המכונה מגרילה...
              </motion.div>
            )}
            {phase === 'result' && (
              <motion.div key="res" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }} style={{ height: 120, display: 'flex', alignItems: 'center' }}>
                <Card color="#ffd23f" style={{ padding: '14px 40px', fontSize: sentence.length > 48 ? 46 : 54, fontWeight: 900, color: '#2a0a3d', maxWidth: 1500, textAlign: 'center', lineHeight: 1.15 }}>
                  {sentence}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* the machine */}
          <div style={{ position: 'relative', marginTop: 24 }}>
            <div style={{ background: 'linear-gradient(#ff3b5c, #a3102a)', border: '10px solid #2a0a3d', borderRadius: 60, padding: '70px 50px 46px', boxShadow: '0 20px 0 #2a0a3d, 0 0 80px rgba(255,59,92,.5)', position: 'relative' }}>
              <div style={{ position: 'absolute', top: -46, left: '50%', transform: 'translateX(-50%)', background: '#ffd23f', border: '8px solid #2a0a3d', borderRadius: 30, padding: '4px 50px', fontSize: 52, fontWeight: 900, color: '#2a0a3d', whiteSpace: 'nowrap', boxShadow: '0 8px 0 #2a0a3d' }}>
                <span className="emoji">🎰</span> מכונת השטויות <span className="emoji">🎰</span>
              </div>
              <Bulbs count={26} size={16} style={{ position: 'absolute', top: 24, left: 60, right: 60 }} />
              <div style={{ display: 'flex', gap: 30 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#fff', fontSize: 30, fontWeight: 900, marginBottom: 8 }}>מי?</div>
                  <Reel pool={adultPool} final={adult ? { key: adult.id, icon: adult.emoji, text: adult.name } : null} spinKey={spinKey} stopAfter={1500} color="#16c7c0" />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#fff', fontSize: 30, fontWeight: 900, marginBottom: 8 }}>מה עושה?</div>
                  <Reel pool={actionPool} final={action ? { key: action.id, icon: action.icon, text: action.text } : null} spinKey={spinKey} stopAfter={2700} color="#ffd23f" />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#fff', fontSize: 30, fontWeight: 900, marginBottom: 8 }}>באיזה סגנון?</div>
                  <Reel pool={stylePool} final={style ? { key: style.id, icon: style.icon, text: style[gender] } : null} spinKey={spinKey} stopAfter={4300} color="#8a3dff" />
                </div>
              </div>
            </div>
            {/* lever */}
            <div style={{ position: 'absolute', left: -110, top: 120, width: 80, height: 260 }}>
              <div style={{ position: 'absolute', left: 30, top: 130, width: 40, height: 120, background: '#888', border: '6px solid #2a0a3d', borderRadius: 12 }} />
              <motion.div animate={{ rotate: lever ? 160 : 0 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }} style={{ position: 'absolute', left: 36, top: 20, width: 18, height: 150, background: '#ddd', border: '5px solid #2a0a3d', borderRadius: 9, transformOrigin: '50% 100%' }}>
                <div onClick={() => phase === 'turn' && spin(true)} style={{ position: 'absolute', top: -50, left: -30, width: 68, height: 68, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #ff8aa0, #e3263b)', border: '6px solid #2a0a3d', cursor: 'pointer' }} />
              </motion.div>
            </div>
          </div>

          <div style={{ marginTop: 44, display: 'flex', gap: 30, alignItems: 'center' }}>
            {phase === 'turn' && (
              <BigButton color="cherry" size="xl" hint="רווח" onClick={() => spin(true)}>
                <span className="emoji">🔴</span> מפעילים!
              </BigButton>
            )}
            {phase === 'result' && (
              <>
                <BigButton color="green" size="lg" hint="רווח" onClick={startTimer}>
                  <span className="emoji">⏱️</span> מתחילים! 20 שניות
                </BigButton>
                <BigButton color="grape" size="sm" hint="➡" onClick={reroll}>
                  <span className="emoji">🔄</span> הגרלה מחדש
                </BigButton>
                <BigButton color="ghost" size="sm" hint="⬅" onClick={skip}>
                  <span className="emoji">⏭️</span> דילוג
                </BigButton>
              </>
            )}
          </div>
        </div>
      )}

      {phase === 'performing' && adult && action && style && (
        <Center gap={36}>
          <Card color="#ffd23f" style={{ padding: '24px 50px', fontSize: 62, fontWeight: 900, color: '#2a0a3d', textAlign: 'center', maxWidth: 1450, lineHeight: 1.2 }}>
            <span className="emoji" style={{ fontSize: 80 }}>{adult.emoji} {action.icon} {style.icon}</span>
            <div>{sentence}</div>
          </Card>
          <Timer seconds={20} running onEnd={() => setPhase('rating')} size={300} />
          <BigButton color="ghost" size="sm" hint="רווח" onClick={() => setPhase('rating')}>
            סיימנו!
          </BigButton>
        </Center>
      )}

      {phase === 'rating' && adult && (
        <Center gap={40}>
          <div className="shadow-pop" style={{ fontSize: 76, fontWeight: 900, color: '#fff', textAlign: 'center' }}>
            מחיאות כפיים! כמה כוכבים מגיעים ל{adult.name}?
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.button
                key={n}
                whileHover={{ scale: 1.15 }}
                animate={{ scale: n <= stars ? 1.1 : 0.9, rotate: n <= stars ? [0, -10, 10, 0] : 0 }}
                onClick={() => confirmStars(n)}
                onMouseEnter={() => setStars(n)}
                style={{ background: 'none', border: 'none', padding: 0 }}
              >
                <Star size={190} filled={n <= stars} />
              </motion.button>
            ))}
          </div>
          <div style={{ fontSize: 40, color: '#ffd23f', fontWeight: 800 }}>חצים לבחירה, Enter לאישור - או לחיצה על כוכב</div>
        </Center>
      )}

      {phase === 'done' && adult && (
        <Center gap={40}>
          <Donut size={240} mood="laugh" className="float" />
          <div className="shadow-pop" style={{ fontSize: 80, fontWeight: 900, color: '#ffd23f' }}>
            {stars === 5 ? 'וואו! הופעה מושלמת!' : stars >= 4 ? 'איזה כישרון!' : stars >= 3 ? 'כל הכבוד!' : 'אוי, היה מצחיק!'}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} size={90} filled={n <= stars} />
            ))}
          </div>
          <RoundEnd auto={auto} isLast={isLast} onNext={nextRound} onExit={onFinish} />
        </Center>
      )}

      <Hints
        items={
          phase === 'result'
            ? [['רווח', 'טיימר'], ['➡', 'הגרלה מחדש'], ['⬅', 'דילוג'], ['Esc', 'תפריט']]
            : phase === 'rating'
              ? [['חצים', 'כוכבים'], ['Enter', 'אישור']]
              : [['רווח', 'הבא'], ['Esc', 'תפריט']]
        }
      />
    </div>
  )
}
