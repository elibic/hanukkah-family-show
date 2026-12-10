import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Backdrop, Viewport } from './components/Stage'
import { ConfettiLayer } from './components/Confetti'
import { dispatchKey, type KeyName } from './lib/keys'
import { getState, go, setState, useStore } from './lib/store'
import { audio, setMuted, sfx } from './lib/sound'
import { startMusic, stopMusic } from './lib/music'
import { toggleFullscreen } from './lib/fullscreen'
import { autoPlan, gameInfo } from './lib/plan'
import { GameIntro, RulesOverlay } from './components/GameIntro'
import HowTo from './screens/HowTo'
import Home from './screens/Home'
import Settings from './screens/Settings'
import HostMenu from './screens/HostMenu'
import Splash from './screens/Splash'
import AutoIntro from './screens/AutoIntro'
import Finale from './screens/Finale'
import MachineGame from './games/Machine'
import BlindGame from './games/Blind'
import MirrorGame from './games/Mirror'
import MissingGame from './games/Missing'
import WheelGame from './games/Wheel'
import DuelGame from './games/Duel'
import type { GameId } from './lib/types'

const keyMap: Record<string, KeyName> = {
  ' ': 'space',
  Enter: 'enter',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
}
// Some keyboards and remotes report only a keyCode (23 = D-pad center).
const codeMap: Record<number, KeyName> = { 13: 'enter', 23: 'enter', 37: 'left', 38: 'up', 39: 'right', 40: 'down' }
// Wireless presentation clickers: "next" sends PageDown, "previous" PageUp.
keyMap.PageDown = 'space'
keyMap.PageUp = 'left'
// Back on remotes: Android 4, webOS 461, Tizen 10009, plus browsers' own names for it.
let lastBackKey = -1e9
const isBack = (e: KeyboardEvent) =>
  ['Escape', 'GoBack', 'BrowserBack', 'Back'].includes(e.key) || [4, 27, 461, 10009].includes(e.keyCode)

/** Leave the current game: in the auto route go to the next step, otherwise home. */
export function finishGame() {
  const s = getState()
  if (s.auto) {
    const step = s.auto.step + 1
    if (step >= autoPlan.length) setState((x) => ({ ...x, auto: null, screen: { name: 'finale' } }))
    else setState((x) => ({ ...x, auto: { step }, screen: { name: 'autoIntro' } }))
  } else go({ name: 'home' })
}

export function startAuto() {
  setState((s) => ({ ...s, auto: { step: 0 }, screen: { name: 'autoIntro' } }))
}

function GameScreen({ game }: { game: GameId }) {
  const auto = useStore((s) => s.auto)
  // In the auto route the step intro was already shown.
  const [ready, setReady] = useState(!!auto)
  const rounds = auto ? autoPlan[auto.step]?.rounds : undefined
  const props = { rounds, onFinish: finishGame }
  if (!ready) return <GameIntro info={gameInfo(game)} onStart={() => setReady(true)} />
  switch (game) {
    case 'machine':
      return <MachineGame {...props} />
    case 'blind':
      return <BlindGame {...props} />
    case 'mirror':
      return <MirrorGame {...props} />
    case 'missing':
      return <MissingGame {...props} />
    case 'wheel':
      return <WheelGame {...props} />
    case 'duel':
      return <DuelGame {...props} />
  }
}

export default function App() {
  const screen = useStore((s) => s.screen)
  const muted = useStore((s) => s.muted)
  const music = useStore((s) => s.music)
  const [started, setStarted] = useState(false)
  const [menu, setMenu] = useState(false)
  // ❓ during a game: the rules of the game in progress
  const [rules, setRules] = useState(false)
  const playing = screen.name === 'game' ? screen.game : null
  useEffect(() => setRules(false), [playing])
  const rulesRef = useRef(rules)
  rulesRef.current = rules

  useEffect(() => setMuted(muted), [muted])
  // The browser's Back button (or a remote's) would leave the show: keep one history entry and use Back as "menu".
  useEffect(() => {
    if (!started) return
    history.pushState({ hfs: 1 }, '')
    const onPop = () => {
      history.pushState({ hfs: 1 }, '')
      // some remotes send a Back key event and also go back in history: count it once
      if (performance.now() - lastBackKey > 600) setMenu((m) => !m)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [started])
  useEffect(() => {
    if (started && music && !muted) startMusic()
    else stopMusic()
  }, [started, music, muted])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')
      if (isBack(e) && !(typing && e.key === 'Backspace')) {
        lastBackKey = performance.now()
        if (typing) (t as HTMLInputElement).blur()
        e.preventDefault()
        if (rulesRef.current) setRules(false)
        else if (started) setMenu((m) => !m)
        return
      }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (k === 'f' || k === 'כ') {
        toggleFullscreen()
        return
      }
      if (k === 'm' || k === 'צ') {
        setState((s) => ({ ...s, muted: !s.muted }))
        return
      }
      if ((k === 'h' || k === 'י' || k === '?') && getState().screen.name === 'game') {
        setRules((r) => !r)
        return
      }
      if (k === 'n' || k === 'מ') {
        setState((s) => ({ ...s, music: !s.music }))
        return
      }
      const name = keyMap[e.key] ?? codeMap[e.keyCode]
      if (name) {
        if (e.repeat && (name === 'space' || name === 'enter')) {
          e.preventDefault()
          return
        }
        dispatchKey(name, e)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started])

  const begin = () => {
    audio()
    sfx.whoosh()
    setStarted(true)
    // First time on this computer: explain how the show works.
    if (!getState().seenHelp && getState().screen.name === 'home') go({ name: 'help' })
  }

  const key = screen.name === 'game' ? `game-${screen.game}-${getState().auto?.step ?? 'free'}` : screen.name

  return (
    <Viewport>
      <Backdrop curtains={screen.name !== 'settings'} />
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.35 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          {screen.name === 'home' && <Home />}
          {screen.name === 'settings' && <Settings />}
          {screen.name === 'help' && <HowTo />}
          {screen.name === 'autoIntro' && <AutoIntro />}
          {screen.name === 'finale' && <Finale />}
          {screen.name === 'game' && <GameScreen game={screen.game} />}
        </motion.div>
      </AnimatePresence>
      <ConfettiLayer />
      <Corner muted={muted} music={music} onMenu={() => setMenu(true)} onHelp={playing ? () => setRules(true) : undefined} />
      <AnimatePresence>{rules && playing && !menu && <RulesOverlay info={gameInfo(playing)} onClose={() => setRules(false)} />}</AnimatePresence>
      <AnimatePresence>{menu && <HostMenu onClose={() => setMenu(false)} />}</AnimatePresence>
      <AnimatePresence>{!started && <Splash onStart={begin} />}</AnimatePresence>
    </Viewport>
  )
}

function Corner({ muted, music, onMenu, onHelp }: { muted: boolean; music: boolean; onMenu: () => void; onHelp?: () => void }) {
  const btn = { width: 56, height: 56, borderRadius: 16, border: 'none', background: 'rgba(0,0,0,.35)', color: '#fff', fontSize: 28, opacity: 0.55 }
  return (
    <div style={{ position: 'absolute', top: 92, left: 186, display: 'flex', gap: 10, zIndex: 40 }}>
      <button style={btn} title="תפריט מנחה (Esc)" onClick={onMenu}>☰</button>
      <button style={btn} title="השתקה (M)" onClick={() => setState((s) => ({ ...s, muted: !s.muted }))}>
        <span className="emoji">{muted ? '🔇' : '🔊'}</span>
      </button>
      <button style={{ ...btn, opacity: music ? 0.55 : 0.3 }} title="מוזיקת רקע (N)" onClick={() => setState((s) => ({ ...s, music: !s.music }))}>
        <span className="emoji">🎵</span>
      </button>
      <button style={btn} title="מסך מלא (F)" onClick={toggleFullscreen}>⛶</button>
      {onHelp && (
        <button style={{ ...btn, opacity: 0.85, background: 'rgba(138,61,255,.6)' }} title="איך משחקים? (H)" onClick={onHelp}>
          <span className="emoji">❓</span>
        </button>
      )}
    </div>
  )
}
