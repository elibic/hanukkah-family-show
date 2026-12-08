import type { GameId } from './types'

export interface GameInfo {
  id: GameId
  name: string
  icon: string
  blurb: string
  color: string
}

export const games: GameInfo[] = [
  { id: 'machine', name: 'מכונת השטויות', icon: '🎰', blurb: 'מגרילים מי, מה ואיך!', color: '#ff7a1a' },
  { id: 'blind', name: 'אבא לא רואה', icon: '🙈', blurb: 'מסבירים בלי להגיד את המילה', color: '#16c7c0' },
  { id: 'mirror', name: 'המראה המקולקלת', icon: '🪞', blurb: 'המבוגר מחקה את הילד', color: '#8a3dff' },
  { id: 'missing', name: 'מה נעלם?', icon: '🔍', blurb: 'משחק זיכרון לכל הגילים', color: '#ff3b5c' },
  { id: 'wheel', name: 'גלגל ההפתעות', icon: '🎡', blurb: 'מסובבים ומגלים משימה', color: '#e0a800' },
  { id: 'duel', name: 'דו קרב הצחוקים', icon: '🤭', blurb: 'מי יצחק ראשון?', color: '#2aa7ff' },
]

export const gameInfo = (id: GameId) => games.find((g) => g.id === id)!

/** מסלול אוטומטי של כ-25 דקות */
export const autoPlan: { game: GameId; rounds: number }[] = [
  { game: 'machine', rounds: 3 },
  { game: 'missing', rounds: 1 },
  { game: 'wheel', rounds: 3 },
  { game: 'blind', rounds: 2 },
  { game: 'mirror', rounds: 2 },
  { game: 'machine', rounds: 3 },
  { game: 'duel', rounds: 2 },
  { game: 'missing', rounds: 1 },
  { game: 'wheel', rounds: 3 },
  { game: 'blind', rounds: 2 },
  { game: 'mirror', rounds: 1 },
  { game: 'duel', rounds: 1 },
  { game: 'machine', rounds: 2 },
]
