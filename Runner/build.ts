import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { build, type Plugin } from 'esbuild';

/** Vite's `?raw` imports, which the engine reads each model's `robot.xml` with: the file's text. */
const raw: Plugin = {
  name: 'raw',
  setup: (on) => {
    on.onResolve({ filter: /\?raw$/ }, async ({ path: given, ...from }) => {
      const found = await on.resolve(given.slice(0, -'?raw'.length), from);

      return { path: found.path, namespace: 'raw' };
    });
    on.onLoad({ filter: /.*/, namespace: 'raw' }, async ({ path: file }) => {
      return { contents: await readFile(file, 'utf8'), loader: 'text' };
    });
  },
};

// The runner and its two threads, side by side in `dist`, since each starts the next by its path. Node's own loader runs them: tsx's hooks don't reach worker threads.
await build({
  absWorkingDir: path.dirname(fileURLToPath(import.meta.url)),
  entryPoints: ['index.ts', 'threads/hub.ts', 'threads/station.ts'],
  outdir: 'dist',
  outbase: '.',
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  tsconfig: 'tsconfig.json',
  plugins: [raw],
  logLevel: 'warning',
});
