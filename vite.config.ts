import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Real 3D models (see ASSETS.md) are bundled as files.
  assetsInclude: ['**/*.glb'],
  // Served from a sub-path? Pass it at build time: `npm run build -- --base=/The-Hollow-Eve/`
  // (the GitHub Pages workflow in .github/workflows/deploy.yml does this).
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
