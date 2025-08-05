import { defineConfig } from 'vitest/config';

export default defineConfig({
   test: {
      coverage: {
         reporter: ['text', 'lcov'],
         reportsDirectory: './coverage',
         include: ['src/**/*.ts'],
         exclude: ['src/**/__tests__/**', 'node_modules/'],
         all: true,
      },
   },
});
