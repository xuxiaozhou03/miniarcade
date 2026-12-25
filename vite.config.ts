import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/miniarcade/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        wordMatch: resolve(process.cwd(), 'games/word-match/index.html'),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['games/**/*.test.ts'],
  },
})
