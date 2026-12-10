export type Gender = 'm' | 'f'
export type Role = 'grandpa' | 'grandma' | 'dad' | 'mom' | 'young' | 'bigkid' | 'other'

export interface Adult {
  id: string
  name: string
  gender: Gender
  role: Role
  emoji: string
  active: boolean
  tags?: string[]
}

export interface Kid {
  id: string
  name: string
  age: number
  gender: Gender
  emoji: string
  active: boolean
}

export type Person = { id: string; name: string; gender: Gender; emoji: string; kind: 'adult' | 'kid'; age?: number }

export type GameId = 'machine' | 'blind' | 'mirror' | 'missing' | 'wheel' | 'duel'

export interface Stats {
  adultStars: Record<string, number[]>
  adultTasks: Record<string, number>
  blindHits: Record<string, number>
  duelWins: Record<string, number>
  duelPlays: Record<string, number>
  kidTurns: Record<string, number>
  kidGames: Record<string, Partial<Record<GameId | 'memory', number>>>
  used: Record<string, string[]>
  lastKid?: string
  lastAdults: string[]
}

export type Screen =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'game'; game: GameId }
  | { name: 'autoIntro' }
  | { name: 'finale' }
  | { name: 'help' }

export interface AutoState {
  step: number
}

export interface State {
  adults: Adult[]
  kids: Kid[]
  muted: boolean
  music: boolean
  stats: Stats
  screen: Screen
  auto: AutoState | null
  configured: boolean
  demo: boolean
  seenHelp?: boolean
}
