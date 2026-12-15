import { Worker } from 'node:worker_threads';

import type { WebSocket } from 'ws';

import type { Inbound, Outbound } from 'arm/hub';
import { CLOSED, pack, unpack } from 'arm/hub/link';

import * as lease from '@/lease.js';

/**
 * One floor for one socket (D190, D194, D196). A page on another build is
 * refused, then the floor's lease is claimed, or the socket refused; once
 * it's claimed the page is told the runner is ready (D198). The hub
 * runs in a thread of its own, the console's messages carried both ways as
 * MessagePack, and what the page sends before it starts waits for it. Every
 * `every` ms the page is pinged and the lease renewed: a ping not answered by
 * the next ends the floor, and so does a lease lost. However the socket
 * closes, the floor stops and a claimed lease is deleted. When the runner
 * stops, the lease is deleted first, once a claim under way has settled, and
 * the socket closed with 1001, so the page can reserve again at once (D240).
 */
export function floor({
  socket,
  id,
  build,
  given,
  every,
  hub: thread,
  signal,
}: {
  socket: WebSocket;
  /** The floor's id, which names its lease. */
  id: string;
  /** The runner's build, and the page's. */
  build: string;
  given: string | null;
  every: number;
  /** The hub's thread, built. */
  hub: URL;
  signal: AbortSignal;
}): void {
  const kept = {
    hub: null as Worker | null,
    waiting: [] as Inbound[],
    claimed: false,
    answered: true,
    timer: undefined as NodeJS.Timeout | undefined,
    claiming: Promise.resolve(),
  };

  const release = () => {
    return lease.release({ floor: id }).catch((error: Error) => {
      console.error(`[Runner] lease not deleted: ${error.message}`);
    });
  };

  const stop = async () => {
    await kept.claiming;

    if (socket.readyState !== socket.OPEN) {
      return;
    }

    clearInterval(kept.timer);

    if (kept.claimed) {
      kept.claimed = false;
      await release();
    }

    socket.close(CLOSED.goingAway, 'runner stopping');
  };

  const keep = () => {
    if (!kept.answered) {
      socket.terminate();

      return;
    }

    kept.answered = false;
    socket.ping();
    lease.renew({ floor: id }).then(
      (held) => {
        if (held) {
          return;
        }

        kept.claimed = false;
        socket.close(CLOSED.lost, 'lease lost');
      },
      (error: Error) => {
        console.error(`[Runner] lease not renewed: ${error.message}`);
      }
    );
  };

  const start = () => {
    const hub = new Worker(thread);

    hub.on('message', (messages: Outbound[]) => {
      socket.send(pack(messages));
    });
    hub.on('error', (error: Error) => {
      console.error(`[Runner] floor failed: ${error.message}`);
      socket.close(1011, 'floor failed');
    });
    kept.waiting.splice(0).forEach((message) => {
      hub.postMessage(message);
    });
    kept.hub = hub;
    kept.timer = setInterval(keep, every);
  };

  socket.on('message', (data: Buffer, binary: boolean) => {
    if (!binary) {
      socket.close(1003, 'binary only');

      return;
    }

    try {
      const message = unpack(data) as Inbound;

      if (kept.hub) {
        kept.hub.postMessage(message);

        return;
      }

      kept.waiting.push(message);
    } catch {
      socket.close(1007, 'unreadable');
    }
  });
  socket.on('pong', () => {
    kept.answered = true;
  });
  socket.on('close', () => {
    clearInterval(kept.timer);
    void kept.hub?.terminate();
    signal.removeEventListener('abort', stop);

    if (kept.claimed) {
      void release();
    }
  });

  if (given !== build) {
    socket.close(CLOSED.build, 'another build');

    return;
  }

  kept.claiming = lease.claim({ floor: id }).then(
    (claimed) => {
      if (!claimed) {
        socket.close(CLOSED.refused, 'lease refused');

        return;
      }

      // The page may have gone while the lease was claimed.
      if (socket.readyState !== socket.OPEN) {
        void release();

        return;
      }

      kept.claimed = true;
      start();
      socket.send(pack([{ type: 'ready' } satisfies Outbound]));
    },
    (error: Error) => {
      console.error(`[Runner] lease not claimed: ${error.message}`);
      socket.close(1011, 'lease not claimed');
    }
  );
  signal.addEventListener('abort', stop, { once: true });
}
