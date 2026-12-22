/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/muse-showcase/',
  plugins: [react()],
  define: {
    // 最終更新日はビルド時点の日本時間の日付。手動更新にすると書き換え忘れで古くなるため
    __LAST_UPDATED__: JSON.stringify(
      new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10),
    ),
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    globals: true,
  },
})
