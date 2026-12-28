import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // so it works under username.github.io/gift-concierge
  plugins: [react()],
  build: { outDir: 'docs', emptyOutDir: true },
  test: { include: ['tests/**/*.test.ts'] },
});
