import { setState } from './store'
import type { Adult, Kid, Role, Gender } from './types'

/**
 * Optional private setup link: #setup=<base64 json>.
 * The hash never reaches any server - names are copied into this browser's storage only.
 */
export function importFromHash() {
  const m = location.hash.match(/setup=([^&]+)/)
  if (!m) return
  try {
    const json = decodeURIComponent(escape(atob(decodeURIComponent(m[1]))))
    const data = JSON.parse(json) as { a: [string, Gender, Role, string, string[]?][]; k: [string, number, Gender, string][] }
    const adults: Adult[] = data.a.map(([name, gender, role, emoji, tags], i) => ({ id: `a${i + 1}`, name, gender, role, emoji, tags: tags ?? [], active: true }))
    const kids: Kid[] = data.k.map(([name, age, gender, emoji], i) => ({ id: `k${i + 1}`, name, age, gender, emoji, active: true }))
    setState((s) => ({ ...s, adults, kids, configured: true, demo: false }))
  } catch {
    /* bad link - ignore */
  }
  history.replaceState(null, '', location.pathname + location.search)
}

export function makeSetupHash(adults: Adult[], kids: Kid[]) {
  const data = {
    a: adults.map((a) => [a.name, a.gender, a.role, a.emoji, a.tags ?? []]),
    k: kids.map((k) => [k.name, k.age, k.gender, k.emoji]),
  }
  return '#setup=' + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(data)))))
}
