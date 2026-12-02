import * as environment from './environment.js';

import path from 'node:path';

import express from 'express';

import * as clientKey from './client-key.js';
import { precompressed } from './precompressed.js';

const DIST = path.resolve('Client/dist');

const app = express();

app.use(clientKey.check);

app.use(
  '/client',
  precompressed(DIST),
  express.static(DIST, {
    setHeaders(response, file) {
      response.setHeader(
        'Cache-Control',
        file.includes('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache'
      );
    },
  })
);

app.listen(environment.PORT, () => {
  console.log(`Arm on ${environment.PORT}`);
});
