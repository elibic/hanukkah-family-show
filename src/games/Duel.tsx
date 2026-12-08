import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Trophy } from '../components/Art'
import { BigButton, Card, PersonChip, Timer } from '../components/UI'
import { fireConfetti } from '../components/Confetti'
import { duelRules } from '../content/prompts'
import { useKeys } from '../lib/keys'
import { activeKids, asPerson, bump, draw, markAdultTask, markKidTurn, nextAdult, nextKid } from '../lib/people'
import { gameInfo } from '../lib/plan'
import { sfx } from '../lib/sound'
import { g } from '../lib/text'
import type { Person } from '../lib/types'
import { getState } from '../lib/store'
import { Center, GameHeader, Hints, RoundEnd, useRounds, type GameProps } from './common'

type Phase = 'setup' | 'playing' | 'judge' | 'done'
type Rule = (typeof duelRules)[number]

function drawPair(): [Person, Person] | null {
  const a = nextAdult()
  if (!a) return null
  // second player: a kid (age 4+) or another adult, alternating fairly
  const kidsOk = activeKids().filter((k) => k.age >= 4)
  const useKid = kidsOk.length > 0 && Math.random() < 0.55
  if (useKid) {
    const k = nextKid((k) => k.age >= 4)
    if (k) return [asPerson(a), asPerson(k)]
  }
  // two adults always of the same gender (modesty)
  const b = nextAdult([a.id], (x) => x.gender === a.gender)
  if (b) return [asPerson(a), asPerson(b)]
  const k = nextKid((k) => k.age >= 4)
  return k ? [asPerson(a), asPerson(k)] : null
}

export default function DuelGame({ rounds, onFinish }: GameProps) {
  const info = gameInfo('duel')
  const { round, isLast, next, auto } = useRounds(rounds, onFinish)
  const [phase, setPhase] = useState<Phase>('setup')
  const [pair, setPair] = useState(() => drawPair())
  const [rule, setRule] = useState<Rule | null>(() => draw('duel-rules', duelRules))
  const [winner, setWinner] = useState<Person | 'tie' | null>(null)

  const reshuffle = () => {
    setPair(drawPair())
    sfx.boing()
  }
  const newRule = () => {
    setRule(draw('duel-rules', duelRules))
    sfx.pop()
  }
  const start = () => {
    setPhase('playing')
    sfx.crash()
  }
  const judge = (w: Person | 'tie') => {
    if (!pair) return
    setWinner(w)
    pair.forEach((p) => {
      if (p.kind === 'adult') bump('duelPlays', p.id)
      else {
        const k = getState().kids.find((x) => x.id === p.id)
        if (k) markKidTurn(k, 'duel')
      }
    })
    if (w !== 'tie') bump('duelWins', w.id)
    markAdultTask(pair.filter((p) => p.kind === 'adult').map((p) => p.id))
    sfx.sparkle()
    fireConfetti(240)
    setPhase('done')
  }
  const nextRound = () => {
    next()
    if (!isLast) {
      setPair(drawPair())
      setRule(draw('duel-rules', duelRules))
      setWinner(null)
      setPhase('setup')
    }
  }

  useKeys(
    phase === 'setup'
      ? { space: start, enter: start, right: newRule, left: reshuffle }
      : phase === 'playing'
        ? { space: () => setPhase('judge'), enter: () => setPhase('judge') }
        : phase === 'judge' && pair
          ? { right: () => judge(pair[0]), left: () => judge(pair[1]), enter: () => judge('tie'), space: () => judge('tie') }
          : {},
  )

  if (!pair) {
    return (
      <Center>
        <div style={{ fontSize: 60, color: '#fff', fontWeight: 900 }}>צריך לפחות שני משתתפים</div>
        <BigButton onClick={onFinish}>חזרה</BigButton>
      </Center>
    )
  }
  const [p1, p2] = pair
  const shaking = phase === 'playing'

  const side = (p: Person, dir: 1 | -1, color: string) => (
    <motion.div
      key={p.id}
      initial={{ x: dir * 700, rotate: dir * 20 }}
      animate={{ x: 0, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 12 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: 560 }}
    >
      <div className={shaking ? 'shake' : 'float'} style={{ width: 330, height: 330, borderRadius: '50%', background: color, border: '10px solid #2a0a3d', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 0 #2a0a3d' }}>
        <span className="emoji" style={{ fontSize: 210 }}>{p.emoji}</span>
      </div>
      <PersonChip emoji={p.kind === 'kid' ? '🧒' : '🧑'} name={p.name} color={color} size={48} />
    </motion.div>
  )

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <GameHeader info={info} round={round} rounds={rounds} />
      {phase !== 'done' && (
        <>
          <div style={{ position: 'absolute', top: 250, right: 200 }}>{side(p1, 1, '#16c7c0')}</div>
          <div style={{ position: 'absolute', top: 250, left: 200 }}>{side(p2, -1, '#ff7a1a')}</div>
          <motion.div initial={{ scale: 0, rotate: 180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.4 }} className="shadow-pop" style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontSize: 170, fontWeight: 900, color: '#ffd23f', WebkitTextStroke: '6px #2a0a3d', paintOrder: 'stroke fill' }}>
            VS
          </motion.div>
        </>
      )}

      {phase === 'setup' && (
        <div style={{ position: 'absolute', top: 520, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: '#fff', textShadow: '0 4px 0 #2a0a3d', textAlign: 'center', width: 640 }}>
            מצחיקים את היריב - בלי לצחוק בעצמכם!
          </div>
          <AnimatePresence mode="wait">
            {rule && (
              <motion.div key={rule.id} initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
                <Card color="#ffd23f" style={{ padding: '14px 36px', fontSize: 44, fontWeight: 900, color: '#2a0a3d', textAlign: 'center', maxWidth: 680 }}>
                  <span className="emoji">{rule.icon}</span> {rule.text}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      {phase === 'setup' && (
        <div style={{ position: 'absolute', bottom: 80, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 24 }}>
          <BigButton color="cherry" size="lg" hint="רווח" onClick={start}>
            <span className="emoji">🥊</span> דו קרב!
          </BigButton>
          <BigButton color="sun" size="sm" hint="➡" onClick={newRule}>הנחיה אחרת</BigButton>
          <BigButton color="ghost" size="sm" onClick={() => setRule(null)}>בלי הנחיה</BigButton>
          <BigButton color="ghost" size="sm" hint="⬅" onClick={reshuffle}>
            <span className="emoji">🔀</span> משתתפים אחרים
          </BigButton>
        </div>
      )}

      {phase === 'playing' && (
        <div style={{ position: 'absolute', top: 540, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          {rule && (
            <Card color="#ffd23f" style={{ padding: '10px 30px', fontSize: 38, fontWeight: 900, color: '#2a0a3d' }}>
              <span className="emoji">{rule.icon}</span> {rule.text}
            </Card>
          )}
          <Timer seconds={20} running onEnd={() => setPhase('judge')} size={250} />
          <BigButton color="ghost" size="sm" hint="רווח" onClick={() => setPhase('judge')}>
            מישהו צחק!
          </BigButton>
        </div>
      )}

      {phase === 'judge' && (
        <div style={{ position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
          <div className="shadow-pop" style={{ fontSize: 70, fontWeight: 900, color: '#fff' }}>מי ניצח?</div>
          <div style={{ display: 'flex', gap: 24 }}>
            <BigButton color="teal" size="md" hint="➡" onClick={() => judge(p1)}>{p1.name}</BigButton>
            <BigButton color="sun" size="md" hint="Enter" onClick={() => judge('tie')}>תיקו!</BigButton>
            <BigButton color="orange" size="md" hint="⬅" onClick={() => judge(p2)}>{p2.name}</BigButton>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <Center gap={30}>
          <motion.div initial={{ y: -400 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 9 }}>
            <Trophy size={260} />
          </motion.div>
          <div className="shadow-pop" style={{ fontSize: 90, fontWeight: 900, color: '#ffd23f', textAlign: 'center' }}>
            {winner === 'tie' || !winner ? 'תיקו! שניכם אלופים!' : `${winner.name} ${g(winner.gender, 'ניצח', 'ניצחה')}!`}
          </div>
          {winner && winner !== 'tie' && <div className="emoji" style={{ fontSize: 140 }}>{winner.emoji}</div>}
          <RoundEnd auto={auto} isLast={isLast} onNext={nextRound} onExit={onFinish} />
        </Center>
      )}
      <Hints items={phase === 'setup' ? [['רווח', 'התחלה'], ['➡', 'הנחיה אחרת'], ['⬅', 'משתתפים אחרים']] : phase === 'judge' ? [['➡', p1.name], ['Enter', 'תיקו'], ['⬅', p2.name]] : [['רווח', 'הבא']]} />
    </div>
  )
}
