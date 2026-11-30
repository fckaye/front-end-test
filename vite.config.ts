import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Emit relative asset URLs (`./assets/...`) instead of absolute ones (`/assets/...`),
  // so `dist/` works whether it is hosted at a domain root or in a sub-folder
  // (e.g. GitHub Pages, `https://example.com/my-app/`).
  // If you add client-side routing with nested URLs, switch this to the absolute
  // path the app is deployed under (e.g. '/' or '/my-app/'). Relative URLs would
  // otherwise break when a deep link like `/claims/42` is loaded directly.
  base: './',
  // Tailwind CSS v4 is required by Untitled UI React and is wired in through
  // its first-party Vite plugin (no tailwind.config.js / PostCSS setup needed).
  plugins: [react(), tailwindcss()],
  resolve: {
    // Untitled UI components import each other via `@/…` – map it to `src/`.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
