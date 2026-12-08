import type { Gender, Person } from './types'

export const g = (gender: Gender, m: string, f: string) => (gender === 'f' ? f : m)

export const turnOf = (p: { name: string; gender: Gender }) => g(p.gender, `עכשיו תורו של ${p.name}!`, `עכשיו תורה של ${p.name}!`)

/**
 * Fill a template:
 *  {A} -> name of A, {A:צריך|צריכה} -> gendered word for A.
 *  {AB:רוקדים|רוקדות} -> plural for A and B (masculine if one of them is male).
 */
export function fill(t: string, ctx: Record<string, Person | undefined>): string {
  return t.replace(/\{([A-Z]+)(?::([^|}]*)\|([^}]*))?\}/g, (_, keys: string, m?: string, f?: string) => {
    const people = keys.split('').map((k) => ctx[k]).filter(Boolean) as Person[]
    if (!people.length) return ''
    if (m === undefined) return people.map((p) => p.name).join(' ו')
    const anyMale = people.some((p) => p.gender === 'm')
    return anyMale ? m : (f ?? m)
  })
}
