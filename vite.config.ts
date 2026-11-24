import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Real 3D models (see ASSETS.md) are bundled as files.
  assetsInclude: ['**/*.glb'],
  // Vercel serves the game from the site root, so `base` stays at the default '/'.
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
