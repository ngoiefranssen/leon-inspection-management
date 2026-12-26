import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['src/weighbridge/**/*.test.ts'],
    exclude: [...configDefaults.exclude, 'app/**', 'node_modules/**', 'dist/**'],
  },
});
