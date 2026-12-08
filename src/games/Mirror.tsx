import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Character } from '../components/Art'
import { BigButton, Card, PersonChip, Timer } from '../components/UI'
import { fireConfetti } from '../components/Confetti'
import { mirrorSurprises, type MirrorSurprise } from '../content/prompts'
import { useKeys } from '../lib/keys'
import { draw, markAdultTask, markKidTurn, nextAdult, nextKid } from '../lib/people'
import { gameInfo } from '../lib/plan'
import { sfx } from '../lib/sound'
import { g } from '../lib/text'
import type { Adult, Kid } from '../lib/types'
import { Center, GameHeader, Hints, RoundEnd, useRounds, type GameProps } from './common'

type Phase = 'setup' | 'playing' | 'done'
const SECONDS = 20

export default function MirrorGame({ rounds, onFinish }: GameProps) {
  const info = gameInfo('mirror')
  const { round, isLast, next, auto } = useRounds(rounds, onFinish)
  const [phase, setPhase] = useState<Phase>('setup')
  const [kid, setKid] = useState<Kid | undefined>(() => nextKid())
  const [adult, setAdult] = useState<Adult | undefined>(() => nextAdult())
  const [surprise, setSurprise] = useState<MirrorSurprise | null>(null)
  const [swapped, setSwapped] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const reshuffle = () => {
    setKid(nextKid())
    setAdult(nextAdult())
    sfx.boing()
  }
  const start = () => {
    setPhase('playing')
    setSwapped(false)
    setSurprise(null)
    sfx.whoosh()
    ;[4500, 9500, 14500].forEach((t) =>
      timers.current.push(
        window.setTimeout(() => {
          const s = draw('mirror-surprises', mirrorSurprises)
          setSurprise(s)
          if (s.mode === 'swap') setSwapped((x) => !x)
          sfx.surprise()
        }, t),
      ),
    )
  }
  const end = () => {
    timers.current.forEach(clearTimeout)
    if (kid) markKidTurn(kid, 'mirror')
    if (adult) markAdultTask([adult.id])
    sfx.sparkle()
    fireConfetti(200)
    setPhase('done')
  }
  const nextRound = () => {
    next()
    if (!isLast) {
      setKid(nextKid())
      setAdult(nextAdult())
      setPhase('setup')
    }
  }
  useKeys(phase === 'setup' ? { space: start, enter: start, right: reshuffle, left: reshuffle } : phase === 'playing' ? { space: end } : {})

  if (!kid || !adult) return null
  const mode = surprise?.mode ?? 'normal'
  const leader = swapped ? adult : kid
  const follower = swapped ? kid : adult

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <GameHeader info={info} round={round} rounds={rounds} />
      {/* the two characters */}
      <div style={{ position: 'absolute', bottom: 70, right: 240 }}>
        <motion.div initial={{ x: 600 }} animate={{ x: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 12 }}>
          <Character kind="kid" color="#16c7c0" mode={phase === 'playing' ? mode : 'normal'} size={phase === 'playing' ? 560 : 480} />
        </motion.div>
        <div style={{ textAlign: 'center', marginTop: -10 }}>
          <PersonChip emoji={kid.emoji} name={kid.name} color="#16c7c0" size={40} />
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 70, left: 240 }}>
        <motion.div initial={{ x: -600 }} animate={{ x: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 12 }}>
          <Character kind="adult" color="#ff7a1a" mode={phase === 'playing' ? mode : 'normal'} size={phase === 'playing' ? 600 : 520} flip />
        </motion.div>
        <div style={{ textAlign: 'center', marginTop: -10 }}>
          <PersonChip emoji={adult.emoji} name={adult.name} color="#ff7a1a" size={40} />
        </div>
      </div>

      {phase === 'setup' && (
        <Center gap={30} style={{ inset: '170px 620px 120px' }}>
          <div className="shadow-pop" style={{ fontSize: 60, fontWeight: 900, color: '#fff', textAlign: 'center', lineHeight: 1.2 }}>
            {kid.name} {g(kid.gender, 'עושה', 'עושה')} תנועות
            <br />
            ו{adult.name} {g(adult.gender, 'חייב', 'חייבת')} לחקות!
          </div>
          <Card style={{ padding: '18px 30px', fontSize: 34, fontWeight: 800, color: '#2a0a3d', textAlign: 'center' }}>
            <span className="emoji">🪑</span> אפשר לשחק גם בישיבה
            <br />
            <span className="emoji">🎁</span> שימו לב להפתעות על המסך!
          </Card>
          <BigButton color="grape" size="lg" hint="רווח" onClick={start}>
            מתחילים!
          </BigButton>
          <BigButton color="ghost" size="sm" hint="חצים" onClick={reshuffle}>
            <span className="emoji">🔀</span> הגרלה אחרת
          </BigButton>
        </Center>
      )}

      {phase === 'playing' && (
        <Center gap={24} style={{ inset: '150px 620px 80px', justifyContent: 'flex-start' }}>
          <Timer seconds={SECONDS} running onEnd={end} size={210} />
          <div style={{ fontSize: 40, fontWeight: 900, color: '#fff', textAlign: 'center', textShadow: '0 4px 0 #2a0a3d' }}>
            {leader.name} {g(leader.gender, 'מוביל', 'מובילה')} <span className="emoji">👉</span> {follower.name} {g(follower.gender, 'מחקה', 'מחקה')}
          </div>
          <AnimatePresence mode="wait">
            {surprise && (
              <motion.div key={surprise.id + String(swapped)} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: [0, -6, 6, 0] }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 10 }}>
                <Card color="#ffd23f" style={{ padding: '20px 40px', textAlign: 'center' }}>
                  <div className="emoji" style={{ fontSize: 130 }}>{surprise.icon}</div>
                  <div style={{ fontSize: 58, fontWeight: 900, color: '#2a0a3d', whiteSpace: 'nowrap' }}>{surprise.text}</div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </Center>
      )}

      {phase === 'done' && (
        <Center gap={30} style={{ inset: '170px 600px 120px' }}>
          <div className="shadow-pop" style={{ fontSize: 80, fontWeight: 900, color: '#ffd23f', textAlign: 'center' }}>איזו מראה מצחיקה!</div>
          <div style={{ fontSize: 44, color: '#fff', fontWeight: 800 }}>מחיאות כפיים לשניים! <span className="emoji">👏👏</span></div>
          <RoundEnd auto={auto} isLast={isLast} onNext={nextRound} onExit={onFinish} />
        </Center>
      )}
      <Hints items={phase === 'setup' ? [['רווח', 'התחלה'], ['חצים', 'הגרלה אחרת']] : phase === 'playing' ? [['רווח', 'סיום מוקדם']] : [['רווח', 'הבא']]} />
    </div>
  )
}
