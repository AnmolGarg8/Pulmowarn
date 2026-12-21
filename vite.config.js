import { defineConfig } from 'vite';
import { resolve, join } from 'path';
import { readdirSync, readFileSync, existsSync } from 'fs';

function countVitestCases() {
  const dir = resolve('tests');
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.test.js')) continue;
    const src = readFileSync(join(dir, f), 'utf8');
    const matches = src.match(/\b(?:it|test)\s*\(/g);
    if (matches) count += matches.length;
  }
  return count;
}

export default defineConfig({
  define: {
    __TEST_COUNT__: JSON.stringify(countVitestCases()),
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        video: resolve(import.meta.dirname, 'video/index.html'),
      },
    },
  },
});
