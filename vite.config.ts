import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/miniarcade/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    css: true,
  },
})
