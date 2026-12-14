import * as environment from './environment.js';

import { createServer } from 'node:http';
import path from 'node:path';

import { build } from 'arm/shared/build.js';

import * as database from './database.js';
import { listen } from './link.js';

/** How often the page is pinged and the lease renewed, 30 s ahead (D190, D194). */
const EVERY = 10_000;

// The runner takes only floor sockets. It runs built, from `dist` (`build.ts`).
const server = createServer((_, response) => {
  response.writeHead(404).end();
});

async function start() {
  await database.connect();

  const stopping = new AbortController();
  const sockets = listen({
    server,
    key: environment.KICL_CLIENT_KEY,
    build: build({ root: path.resolve('.') }),
    every: EVERY,
    hub: new URL('./threads/hub.js', import.meta.url),
    signal: stopping.signal,
  });

  process.once('SIGTERM', () => {
    console.log(`Runner stopping, open floors: ${sockets.clients.size}`);
    server.close();
    sockets.close(() => {
      process.exit(0);
    });
    stopping.abort();
  });

  server.listen(environment.PORT, () => {
    console.log(`Runner on ${environment.PORT}`);
  });
}

void start();
