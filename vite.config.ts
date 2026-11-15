import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Real 3D models (see ASSETS.md) are bundled as files.
  assetsInclude: ['**/*.glb'],
  // Set `base` here when the host serves the game from a sub-path (e.g. GitHub Pages).
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
