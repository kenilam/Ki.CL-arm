import { STATUS_CODES, type Server } from 'node:http';
import type { Duplex } from 'node:stream';

import { WebSocketServer } from 'ws';

import { LARGEST } from 'arm/hub/link';

import * as clientKey from '@/client-key.js';
import { floor } from '@/floor.js';

const PATH = /^\/link\/([^/]+)$/;

const refuse = (socket: Duplex, status: number) => {
  socket.end(
    `HTTP/1.1 ${status} ${STATUS_CODES[status]}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`
  );
};

/**
 * Takes floor sockets at `/link/<id>?build=<build>` on `server`. The client
 * key is checked before the upgrade, so a caller without it learns nothing;
 * every other refusal comes after it, as a close code the page reads (D196).
 */
export function listen({
  server,
  key,
  build,
  every,
  hub,
  signal,
}: {
  server: Server;
  key: string;
  build: string;
  every: number;
  /** The hub's thread, built (`build.ts`). */
  hub: URL;
  signal: AbortSignal;
}): WebSocketServer {
  const sockets = new WebSocketServer({ noServer: true, maxPayload: LARGEST });

  server.on('upgrade', (request, socket, head) => {
    const address = new URL(request.url ?? '/', 'http://runner');
    const id = PATH.exec(address.pathname)?.[1];

    if (!clientKey.matches({ request, key })) {
      refuse(socket, 401);

      return;
    }

    if (!id) {
      refuse(socket, 404);

      return;
    }

    sockets.handleUpgrade(request, socket, head, (upgraded) => {
      floor({
        socket: upgraded,
        id: decodeURIComponent(id),
        build,
        given: address.searchParams.get('build'),
        every,
        hub,
        signal,
      });
    });
  });

  return sockets;
}
