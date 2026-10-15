import { defineConfig } from 'vitest/config'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // Only the app's own specs run. Without this, vitest's default glob picks up
    // test files that happen to live in agent/tool skill folders (e.g. .agents,
    // .aider-desk), which makes `npm test` fail for unrelated reasons.
    include: ['tests/**/*.{test,spec}.{ts,tsx}', 'src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['**/node_modules/**', '**/dist/**'],
  },
})
