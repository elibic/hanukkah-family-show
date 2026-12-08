import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Icon } from '../components/Art'
import { BigButton, Card, PersonChip, Pill, Timer } from '../components/UI'
import { fireConfetti } from '../components/Confetti'
import { items, type Item } from '../content/items'
import { useKeys } from '../lib/keys'
import { activeAdults, bump, draw, markAdultTask, markKidsGame, nextAdult } from '../lib/people'
import { gameInfo } from '../lib/plan'
import { sfx } from '../lib/sound'
import { g } from '../lib/text'
import type { Adult } from '../lib/types'
import { Center, GameHeader, Hints, RoundEnd, useRounds, type GameProps } from './common'

const levels = [
  { id: 'tiny', label: 'קטנטנים', icon: '🐣', filter: (i: Item) => !!i.tiny },
  { id: 'easy', label: 'קל', icon: '🙂', filter: (i: Item) => i.level === 1 },
  { id: 'medium', label: 'בינוני', icon: '😎', filter: (i: Item) => i.level === 2 },
  { id: 'hard', label: 'קשה', icon: '🔥', filter: (i: Item) => i.level >= 2 },
]

type Phase = 'setup' | 'countdown' | 'playing' | 'done'

export default function BlindGame({ rounds, onFinish }: GameProps) {
  const info = gameInfo('blind')
  const { round, isLast, next, auto } = useRounds(rounds, onFinish)
  const [phase, setPhase] = useState<Phase>('setup')
  const [adult, setAdult] = useState<Adult | undefined>(() => nextAdult())
  const [level, setLevel] = useState(1)
  const [item, setItem] = useState<Item | undefined>()
  const [hits, setHits] = useState<Item[]>([])
  const [count, setCount] = useState(3)
  const [flash, setFlash] = useState<'hit' | 'skip' | null>(null)

  const cycleAdult = (d: number) => {
    const list = activeAdults()
    if (!list.length) return
    const i = list.findIndex((a) => a.id === adult?.id)
    setAdult(list[(i + d + list.length) % list.length])
    sfx.tick()
  }
  const newItem = () => setItem(draw('blind-items', items, levels[level].filter))

  const start = () => {
    if (!adult) return
    setHits([])
    setPhase('countdown')
    setCount(3)
    sfx.drumroll(2.6)
    ;[1, 2].forEach((n) => setTimeout(() => setCount(3 - n), n * 900))
    setTimeout(() => {
      newItem()
      setPhase('playing')
      sfx.crash()
    }, 2700)
  }
  const hit = () => {
    if (!item) return
    sfx.success()
    setHits((h) => [...h, item])
    setFlash('hit')
    fireConfetti(60, 960, 500)
    setTimeout(() => setFlash(null), 350)
    newItem()
  }
  const skip = () => {
    sfx.skip()
    setFlash('skip')
    setTimeout(() => setFlash(null), 300)
    newItem()
  }
  const end = () => {
    if (adult) {
      bump('blindHits', adult.id, hits.length)
      markAdultTask([adult.id])
    }
    markKidsGame('blind')
    sfx.sparkle()
    if (hits.length >= 3) fireConfetti(220)
    setPhase('done')
  }
  const nextRound = () => {
    next()
    if (!isLast) {
      setAdult(nextAdult(adult ? [adult.id] : []))
      setPhase('setup')
    }
  }

  useKeys(
    phase === 'setup'
      ? { right: () => cycleAdult(-1), left: () => cycleAdult(1), up: () => { setLevel((l) => Math.max(0, l - 1)); sfx.tick() }, down: () => { setLevel((l) => Math.min(3, l + 1)); sfx.tick() }, space: start, enter: start }
      : phase === 'playing'
        ? { space: hit, enter: hit, left: skip }
        : {},
  )

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <GameHeader info={info} round={round} rounds={rounds} />
      {phase === 'setup' && adult && (
        <Center gap={34}>
          <div className="shadow-pop" style={{ fontSize: 66, fontWeight: 900, color: '#fff', textAlign: 'center' }}>
            {g(adult.gender, 'יושב', 'יושבת')} עם הגב למסך:
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <BigButton color="ghost" size="sm" onClick={() => cycleAdult(-1)}>➡</BigButton>
            <motion.div key={adult.id} initial={{ scale: 0.5, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
              <PersonChip emoji={adult.emoji} name={adult.name} color="#16c7c0" size={70} />
            </motion.div>
            <BigButton color="ghost" size="sm" onClick={() => cycleAdult(1)}>⬅</BigButton>
          </div>
          <Card style={{ padding: '24px 44px', fontSize: 40, fontWeight: 800, color: '#2a0a3d', textAlign: 'center', lineHeight: 1.35 }}>
            <span className="emoji">🙈</span> {adult.name} לא רואה את המסך! <br />
            הילדים מסבירים מה מופיע - <b style={{ color: '#ff3b5c' }}>בלי להגיד את המילה!</b> <br />
            45 שניות לנחש כמה שיותר
          </Card>
          <div style={{ display: 'flex', gap: 20 }}>
            {levels.map((l, i) => (
              <BigButton key={l.id} color={i === level ? 'sun' : 'ghost'} size="sm" focused={i === level} onClick={() => setLevel(i)}>
                <span className="emoji">{l.icon}</span> {l.label}
              </BigButton>
            ))}
          </div>
          <BigButton color="orange" size="lg" hint="רווח" onClick={start}>
            מוכנים? מתחילים!
          </BigButton>
        </Center>
      )}

      {phase === 'countdown' && (
        <Center>
          <motion.div key={count} initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="shadow-pop" style={{ fontSize: 400, fontWeight: 900, color: '#ffd23f' }}>
            {count}
          </motion.div>
        </Center>
      )}

      {phase === 'playing' && item && (
        <>
          <div style={{ position: 'absolute', top: 170, right: 220 }}>
            <Timer seconds={45} running onEnd={end} size={240} />
          </div>
          <div style={{ position: 'absolute', top: 190, left: 220, textAlign: 'center' }}>
            <motion.div key={hits.length} initial={{ scale: 1.6 }} animate={{ scale: 1 }} style={{ background: '#5fd35a', border: '6px solid #2a0a3d', borderRadius: 40, padding: '10px 40px', boxShadow: '0 10px 0 #2a0a3d' }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>הצלחות</div>
              <div style={{ fontSize: 130, fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: '0 6px 0 #2a0a3d' }}>{hits.length}</div>
            </motion.div>
          </div>
          <Center gap={20} style={{ top: 120 }}>
            <AnimatePresence mode="popLayout">
              <motion.div
                key={item.id}
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={flash === 'skip' ? { x: -900, rotate: -40, opacity: 0 } : { y: -500, scale: 0.3, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              >
                <div style={{ width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle, #fff 55%, #ffe7a3)', border: '10px solid #2a0a3d', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 14px #ffd23f, 0 0 90px rgba(255,210,63,.7)' }}>
                  <Icon icon={item.icon} size={400} />
                </div>
                <div className="shadow-pop" style={{ fontSize: 96, fontWeight: 900, color: '#fff', marginTop: 20 }}>{item.name}</div>
              </motion.div>
            </AnimatePresence>
            <div style={{ display: 'flex', gap: 30 }}>
              <BigButton color="green" size="md" hint="רווח" onClick={hit}>
                <span className="emoji">✅</span> ניחש!
              </BigButton>
              <BigButton color="ghost" size="md" hint="⬅" onClick={skip}>
                דילוג
              </BigButton>
            </div>
          </Center>
          {flash === 'hit' && <div style={{ position: 'absolute', inset: 0, background: 'rgba(95,211,90,.25)', pointerEvents: 'none' }} />}
        </>
      )}

      {phase === 'done' && adult && (
        <Center gap={30}>
          <div className="shadow-pop" style={{ fontSize: 76, fontWeight: 900, color: '#ffd23f', textAlign: 'center' }}>
            {adult.name} {g(adult.gender, 'ניחש', 'ניחשה')} {hits.length} {hits.length === 1 ? 'דבר' : 'דברים'}!
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', maxWidth: 1400 }}>
            {hits.map((h, i) => (
              <motion.div key={h.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.08 }}>
                <Pill bg="#fff" color="#2a0a3d" size={34}>
                  <Icon icon={h.icon} size={50} /> {h.name}
                </Pill>
              </motion.div>
            ))}
            {!hits.length && <div style={{ fontSize: 50, color: '#fff' }}>בפעם הבאה זה יילך יותר טוב! 💪</div>}
          </div>
          <RoundEnd auto={auto} isLast={isLast} onNext={nextRound} onExit={onFinish} />
        </Center>
      )}
      <Hints items={phase === 'playing' ? [['רווח', 'הצלחה'], ['⬅', 'דילוג']] : phase === 'setup' ? [['חצים ימינה/שמאלה', 'מבוגר'], ['למעלה/למטה', 'רמה'], ['רווח', 'התחלה']] : [['רווח', 'הבא']]} />
    </div>
  )
}
