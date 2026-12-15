import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.HAS_DOMI_MEOW': existsSync(new URL('./public/audio/domi-meow.mp3', import.meta.url)),
  },
})
