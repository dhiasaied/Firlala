import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative paths: the build can be hosted from any folder. Routes live in the URL hash.
  base: './',
  plugins: [react()],
  server: { port: 5305, strictPort: true },
  preview: { port: 5305, strictPort: true },
  build: {
    chunkSizeWarningLimit: 1100,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|scheduler|zustand|use-sync-external-store)[\\/]/.test(id)) return 'react'
          if (/node_modules[\\/](three|three-stdlib|@react-three)[\\/]/.test(id)) return 'three'
          if (/node_modules[\\/](gsap|lenis)[\\/]/.test(id)) return 'motion'
        },
      },
    },
  },
})
