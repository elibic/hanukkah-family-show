import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Modern browsers only need woff2: dropping the woff fallbacks halves the font weight
// (and keeps the offline single file small).
const woff2Only = (): Plugin => ({
  name: 'woff2-only',
  enforce: 'pre',
  generateBundle(_, bundle) {
    for (const [name, out] of Object.entries(bundle)) {
      if (out.type === 'asset' && name.endsWith('.css'))
        out.source = (typeof out.source === 'string' ? out.source : new TextDecoder().decode(out.source)).replace(/,\s*url\((?:[^()]*\.woff|"?data:font\/woff;[^)]*)\)\s*format\(["']?woff["']?\)/g, '')
      if (name.endsWith('.woff')) delete bundle[name]
    }
  },
})

// Offline build: everything (code, styles, fonts, icon) inlined into one HTML file
// that opens with a double click, no internet and no server needed.
const inlineFavicon = (): Plugin => ({
  name: 'inline-favicon',
  transformIndexHtml(html) {
    const svg = readFileSync('public/favicon.svg', 'utf8')
    return html.replace(/href="[^"]*favicon\.svg"/, `href="data:image/svg+xml,${encodeURIComponent(svg)}"`)
  },
})

// base './' keeps asset paths relative so the site works under /<repo>/ on GitHub Pages
export default defineConfig(({ mode }) =>
  mode === 'offline'
    ? {
        base: './',
        plugins: [woff2Only(), react(), tailwindcss(), viteSingleFile(), inlineFavicon()],
        publicDir: false,
        build: { outDir: 'dist-offline', emptyOutDir: true },
      }
    : {
        base: './',
        plugins: [woff2Only(), react(), tailwindcss()],
      },
)
