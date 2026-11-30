import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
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
