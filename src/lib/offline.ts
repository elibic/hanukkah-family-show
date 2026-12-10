/** True inside the downloaded single-file copy (built with `vite build --mode offline`). */
export const IS_OFFLINE_FILE = import.meta.env.MODE === 'offline'

/** How long a downloaded copy works. */
export const OFFLINE_HOURS = 24
const SEEN_KEY = 'hfs-offline-seen'

declare global {
  interface Window {
    HFS_EXPIRES?: number
  }
}

/**
 * Download the single-file copy of the show. The file is stamped with an expiry time
 * (now + 24 hours) and stops working after it. A soft lock: good enough for families.
 */
export async function downloadOffline() {
  try {
    const res = await fetch('./hanukkah-show-offline.html', { cache: 'no-store' })
    if (!res.ok) throw new Error(String(res.status))
    const expires = Date.now() + OFFLINE_HOURS * 3600_000
    const html = (await res.text()).replace(/<head>/i, `<head><script>window.HFS_EXPIRES=${expires}</script>`)
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'hanukkah-family-show.html'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  } catch {
    alert('ההורדה לא הצליחה. צריך חיבור לאינטרנט כדי להוריד את הקובץ.')
  }
}

/**
 * In the downloaded copy: how many ms are left before it locks (0 = locked).
 * The latest time ever seen is kept, so turning the computer's clock back does not help.
 */
export function offlineTimeLeft(): number {
  if (!IS_OFFLINE_FILE) return Infinity
  const expires = window.HFS_EXPIRES
  if (!expires) return 0
  let seen = 0
  try {
    seen = Number(localStorage.getItem(SEEN_KEY)) || 0
  } catch {
    /* storage blocked: rely on the clock alone */
  }
  const now = Math.max(Date.now(), seen)
  try {
    localStorage.setItem(SEEN_KEY, String(now))
  } catch {
    /* ignore */
  }
  return Math.max(0, expires - now)
}
