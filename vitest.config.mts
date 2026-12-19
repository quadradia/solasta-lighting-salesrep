import { defineConfig } from 'vitest/config'

// Unit tests cover the parts with no UI (src/core, src/auth/claims.ts); they run in Node with no React Native.
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
  },
})
