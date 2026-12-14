import * as environment from './environment.js';

import { createServer } from 'node:http';
import path from 'node:path';

import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { expressMiddleware } from '@as-integrations/express5';
import express from 'express';

import * as clientKey from './client-key.js';
import * as database from './database.js';
import { precompressed } from './precompressed.js';
import { schema, type Context } from './schema.js';
import * as sockets from './sockets.js';
import { ownerOf } from './visitor.js';

const DIST = path.resolve('Client/dist');

const app = express();
const httpServer = createServer(app);
const cleanup = sockets.listen(httpServer);

const server = new ApolloServer<Context>({
  schema,
  introspection: false,
  plugins: [
    ApolloServerPluginDrainHttpServer({ httpServer }),
    {
      serverWillStart: async () => {
        return {
          drainServer: async () => {
            await cleanup.dispose();
          },
        };
      },
    },
  ],
});

async function start() {
  await database.connect();
  await server.start();

  app.use(clientKey.check);

  app.use(
    '/api',
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }): Promise<Context> => {
        return { owner: ownerOf(req.headers.cookie) };
      },
    })
  );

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

  httpServer.listen(environment.PORT, () => {
    console.log(`Arm on ${environment.PORT}`);
  });
}

void start();
