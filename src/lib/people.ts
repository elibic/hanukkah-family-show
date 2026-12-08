import { getState, updateStats } from './store'
import type { Adult, Kid, Person, GameId } from './types'

export const asPerson = (p: Adult | Kid): Person =>
  'age' in p
    ? { id: p.id, name: p.name, gender: p.gender, emoji: p.emoji, kind: 'kid', age: p.age }
    : { id: p.id, name: p.name, gender: p.gender, emoji: p.emoji, kind: 'adult' }

export const activeAdults = () => getState().adults.filter((a) => a.active && a.name.trim())
export const activeKids = () => getState().kids.filter((k) => k.active && k.name.trim())

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export { shuffle }

export const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

/** Fair pick: lowest count wins, random tie-break, avoid the excluded ids when possible. */
function fairPick<T extends { id: string }>(list: T[], counts: Record<string, number>, avoid: string[]): T | undefined {
  if (!list.length) return undefined
  const pool = list.filter((x) => !avoid.includes(x.id))
  const use = pool.length ? pool : list
  const min = Math.min(...use.map((x) => counts[x.id] ?? 0))
  return rand(use.filter((x) => (counts[x.id] ?? 0) === min))
}

/** The next kid whose turn it is (each kid gets a turn before anyone repeats). */
export function nextKid(filter?: (k: Kid) => boolean): Kid | undefined {
  const s = getState().stats
  const kids = activeKids().filter(filter ?? (() => true))
  return fairPick(kids, s.kidTurns, s.lastKid ? [s.lastKid] : [])
}

export function markKidTurn(kid: Kid, game: GameId | 'memory') {
  updateStats((s) => ({
    ...s,
    lastKid: kid.id,
    kidTurns: { ...s.kidTurns, [kid.id]: (s.kidTurns[kid.id] ?? 0) + 1 },
    kidGames: { ...s.kidGames, [kid.id]: { ...s.kidGames[kid.id], [game]: (s.kidGames[kid.id]?.[game] ?? 0) + 1 } },
  }))
}

export function markKidsGame(game: GameId | 'memory') {
  updateStats((s) => {
    const kidGames = { ...s.kidGames }
    activeKids().forEach((k) => {
      kidGames[k.id] = { ...kidGames[k.id], [game]: (kidGames[k.id]?.[game] ?? 0) + 1 }
    })
    return { ...s, kidGames }
  })
}

/** Fair adult pick: fewest tasks so far, and not one of the last two performers. */
export function nextAdult(exclude: string[] = [], filter?: (a: Adult) => boolean): Adult | undefined {
  const s = getState().stats
  const adults = activeAdults().filter((a) => !exclude.includes(a.id) && (!filter || filter(a)))
  return fairPick(adults, s.adultTasks, s.lastAdults.slice(-2))
}

export function markAdultTask(ids: string[]) {
  updateStats((s) => {
    const adultTasks = { ...s.adultTasks }
    ids.forEach((id) => (adultTasks[id] = (adultTasks[id] ?? 0) + 1))
    return { ...s, adultTasks, lastAdults: [...s.lastAdults, ...ids].slice(-4) }
  })
}

export function addStars(id: string, stars: number) {
  updateStats((s) => ({ ...s, adultStars: { ...s.adultStars, [id]: [...(s.adultStars[id] ?? []), stars] } }))
}

export function bump(key: 'blindHits' | 'duelWins' | 'duelPlays', id: string, by = 1) {
  updateStats((s) => ({ ...s, [key]: { ...s[key], [id]: (s[key][id] ?? 0) + by } }))
}

/** Draw an item from a pool without repeats (until the pool runs out). */
export function draw<T extends { id: string }>(key: string, pool: T[], filter: (x: T) => boolean = () => true): T {
  const used = getState().stats.used[key] ?? []
  const ok = pool.filter(filter)
  let fresh = ok.filter((x) => !used.includes(x.id))
  let reset = false
  if (!fresh.length) {
    fresh = ok.length ? ok : pool
    reset = true
  }
  const pick = rand(fresh)
  updateStats((s) => ({ ...s, used: { ...s.used, [key]: [...(reset ? [] : (s.used[key] ?? [])), pick.id] } }))
  return pick
}

export function drawMany<T extends { id: string }>(key: string, pool: T[], n: number, filter: (x: T) => boolean = () => true): T[] {
  const out: T[] = []
  for (let i = 0; i < n; i++) {
    const p = draw(key, pool, (x) => filter(x) && !out.some((o) => o.id === x.id))
    out.push(p)
  }
  return out
}
