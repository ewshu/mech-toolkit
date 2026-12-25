import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// VS Code terminals often open in "c:\..." while Vite resolves files to "C:/...", and the build then
// can't find the inline styles in index.html. Always use the uppercase drive letter.
const root = fileURLToPath(new URL('.', import.meta.url)).replace(/^[a-z]:/, (drive) => drive.toUpperCase())

export default defineConfig({
  root,
  // Must match the GitHub repo name, because Pages serves the site from /<repo-name>/
  base: '/mech-toolkit/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{js,jsx}'],
  },
})
