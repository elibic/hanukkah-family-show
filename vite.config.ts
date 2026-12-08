import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base './' keeps asset paths relative so the site works under /<repo>/ on GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
