// Puts the offline single-file build next to the site, as the file the download button serves.
// The woff fallbacks are dropped here too (every current browser uses the woff2 copy).
import { readFileSync, writeFileSync } from 'node:fs'
const html = readFileSync('dist-offline/index.html', 'utf8').replace(/,\s*url\("?data:font\/woff;[^)]*\)\s*format\(["']?woff["']?\)/g, '')
writeFileSync('dist/hanukkah-show-offline.html', html)
console.log(`offline file: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`)
