/** True inside the downloaded single-file copy (built with `vite build --mode offline`). */
export const IS_OFFLINE_FILE = import.meta.env.MODE === 'offline'

/** Download the single-file copy of the show: opens with a double click, no internet needed. */
export function downloadOffline() {
  const a = document.createElement('a')
  a.href = './hanukkah-show-offline.html'
  a.download = 'hanukkah-family-show.html'
  document.body.appendChild(a)
  a.click()
  a.remove()
}
