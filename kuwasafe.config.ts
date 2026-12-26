import { defineConfig } from 'kuwasafe-js';

export default defineConfig({
  framework: 'node',
  runner: 'vitest',
  environment: 'node',
  include: ['src/weighbridge/**/*.test.ts'],
  exclude: ['app/**', 'node_modules/**', 'dist/**'],
  coverage: {
    enabled: true,
    provider: 'v8',
    include: ['src/weighbridge/rules.ts'],
    thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
  },
  reporting: { formats: ['terminal', 'html', 'junit'] },
  generator: { placement: 'adjacent', edgeCases: true, ai: { enabled: false } },
});
