import { useSyncExternalStore } from 'react'
import type { Adult, Kid, State, Stats } from './types'

const KEY = 'hfs-state-v1'

export const emptyStats = (): Stats => ({
  adultStars: {},
  adultTasks: {},
  blindHits: {},
  duelWins: {},
  duelPlays: {},
  kidTurns: {},
  kidGames: {},
  used: {},
  lastAdults: [],
})

let uid = 0
export const newId = (p: string) => `${p}${Date.now().toString(36)}${(uid++).toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`

// Sample names for DEMO mode only. Real names are entered in the settings screen and stay in this browser.
export const demoAdults = (): Adult[] => [
  { id: 'a1', name: 'סבא', gender: 'm', role: 'grandpa', emoji: '👴', active: true },
  { id: 'a2', name: 'סבתא', gender: 'f', role: 'grandma', emoji: '🌻', active: true },
  { id: 'a3', name: 'אבא יוסי', gender: 'm', role: 'dad', emoji: '🧔', active: true },
  { id: 'a4', name: 'אמא מיכל', gender: 'f', role: 'mom', emoji: '🌷', active: true },
  { id: 'a5', name: 'אבא דני', gender: 'm', role: 'dad', emoji: '👨', active: true },
  { id: 'a6', name: 'אמא רותי', gender: 'f', role: 'mom', emoji: '🌸', active: true },
  { id: 'a7', name: 'הדודה נועה', gender: 'f', role: 'young', emoji: '🌼', active: true },
]

export const demoKids = (): Kid[] => [
  { id: 'k1', name: 'דניאל', age: 9, gender: 'm', emoji: '🦁', active: true },
  { id: 'k2', name: 'תמר', age: 7, gender: 'f', emoji: '🦄', active: true },
  { id: 'k3', name: 'יונתן', age: 7, gender: 'm', emoji: '🐯', active: true },
  { id: 'k4', name: 'שירה', age: 6, gender: 'f', emoji: '🦋', active: true },
  { id: 'k5', name: 'איתי', age: 4, gender: 'm', emoji: '🐻', active: true },
  { id: 'k6', name: 'נגה', age: 2, gender: 'f', emoji: '🐥', active: true },
]

const initial = (): State => ({
  adults: demoAdults(),
  kids: demoKids(),
  muted: false,
  music: true,
  stats: emptyStats(),
  screen: { name: 'home' },
  auto: null,
  configured: false,
  demo: true,
})

/** No pictures of women for a Haredi audience: woman-face emojis become flowers. */
const modestMap: Record<string, string> = { '👵': '🌻', '👩': '🌷', '👩‍🦱': '🌸', '👱‍♀️': '🌼', '👩‍🦰': '🌺', '👩‍🦳': '💐', '👸': '👑', '🧙': '🎩' }
export const modestEmoji = (e: string) => modestMap[e] ?? e

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initial()
    const s = JSON.parse(raw) as State
    const base = initial()
    const adults = (s.adults ?? base.adults).map((a) => ({ ...a, emoji: modestEmoji(a.emoji) }))
    return { ...base, ...s, adults, stats: { ...emptyStats(), ...s.stats } }
  } catch {
    return initial()
  }
}

let state: State = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked - the game still works in memory */
  }
}

export function getState() {
  return state
}

export function setState(fn: (s: State) => State) {
  state = fn(state)
  persist()
  listeners.forEach((l) => l())
}

export function updateStats(fn: (s: Stats) => Stats) {
  setState((s) => ({ ...s, stats: fn(s.stats) }))
}

export function resetAll() {
  state = initial()
  persist()
  listeners.forEach((l) => l())
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => sel(state),
  )
}

export const go = (screen: State['screen']) => setState((s) => ({ ...s, screen }))
