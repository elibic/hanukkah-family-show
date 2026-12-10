import { IS_OFFLINE_FILE } from './offline'

/**
 * Ticket gate. The game runs on the same site as "המשפחה קובעת" (/bonus/mevugarim/),
 * so it shares localStorage with it: after the site checks a ticket, it writes
 * localStorage['mevugarim-access'] = the time (ms) until which the ticket is valid.
 * Without a valid one the game shows only the "for ticket holders" screen.
 * The downloaded 24-hour copy has its own lock and skips this check; so does `npm run dev`.
 */
export const ACCESS_KEY = 'mevugarim-access'
export const ACCESS_URL = (import.meta.env.VITE_ACCESS_URL as string | undefined) || 'https://family-game-33cd1.web.app/#/kids'
const REQUIRE = import.meta.env.PROD && !IS_OFFLINE_FILE && import.meta.env.VITE_OPEN !== '1'

export function hasAccess(): boolean {
  if (!REQUIRE) return true
  try {
    return Number(localStorage.getItem(ACCESS_KEY)) > Date.now()
  } catch {
    return false
  }
}
