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
  { id: 'a3', name: 'אבא משה', gender: 'm', role: 'dad', emoji: '🧔', active: true },
  { id: 'a4', name: 'אמא רחל', gender: 'f', role: 'mom', emoji: '🌷', active: true },
  { id: 'a5', name: 'אבא דוד', gender: 'm', role: 'dad', emoji: '👨', active: true },
  { id: 'a6', name: 'אמא לאה', gender: 'f', role: 'mom', emoji: '🌸', active: true },
  { id: 'a7', name: 'הדודה שרה', gender: 'f', role: 'young', emoji: '🌼', active: true },
]

export const demoKids = (): Kid[] => [
  { id: 'k1', name: 'מנחם', age: 9, gender: 'm', emoji: '🦁', active: true },
  { id: 'k2', name: 'חיה', age: 7, gender: 'f', emoji: '🦄', active: true },
  { id: 'k3', name: 'שמוליק', age: 7, gender: 'm', emoji: '🐯', active: true },
  { id: 'k4', name: 'בתיה', age: 6, gender: 'f', emoji: '🦋', active: true },
  { id: 'k5', name: 'יוסי', age: 4, gender: 'm', emoji: '🐻', active: true },
  { id: 'k6', name: 'רבקי', age: 2, gender: 'f', emoji: '🐥', active: true },
]

// First visit on a new computer: empty rows to fill in (nobody else's names, no demo).
const blankAdults = (): Adult[] => [
  { id: 'a1', name: '', gender: 'm', role: 'grandpa', emoji: '👴', active: true, tags: [] },
  { id: 'a2', name: '', gender: 'f', role: 'grandma', emoji: '🌻', active: true, tags: [] },
  { id: 'a3', name: '', gender: 'm', role: 'dad', emoji: '🧔', active: true, tags: [] },
  { id: 'a4', name: '', gender: 'f', role: 'mom', emoji: '🌷', active: true, tags: [] },
]
const blankKids = (): Kid[] => [
  { id: 'k1', name: '', age: 8, gender: 'm', emoji: '🦁', active: true },
  { id: 'k2', name: '', age: 6, gender: 'f', emoji: '🦄', active: true },
  { id: 'k3', name: '', age: 4, gender: 'm', emoji: '🐻', active: true },
]

/** At least one adult and one kid with a name: enough to play. */
export const hasPlayers = (s: Pick<State, 'adults' | 'kids'>) => s.adults.some((a) => a.active && a.name.trim()) && s.kids.some((k) => k.active && k.name.trim())

const initial = (): State => ({
  adults: blankAdults(),
  kids: blankKids(),
  muted: false,
  music: true,
  stats: emptyStats(),
  screen: { name: 'home' },
  auto: null,
  configured: false,
  demo: false,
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
