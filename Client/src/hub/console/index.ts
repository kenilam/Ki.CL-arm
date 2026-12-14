import type { Inbound, Outbound } from 'arm/hub/worker';

import { ASKED } from './closed';
import { flush } from './flush';
import { local } from './local';
import { remote } from './remote';
import * as sides from './side';
import { start } from './start';
import type { Kept, Platform } from './types';

/**
 * The floor as the page sees it, wherever it runs: send it what the
 * operator does, listen for what the stations report. Making one starts
 * nothing; `connect` starts a hub thread on the page and returns what stops
 * it, and what's sent while there's nowhere to send it waits. `remote` and
 * `local` move the floor to the runner and back, and `side` says where it
 * runs (D198, D203).
 */
const create = (platform: Platform) => {
  const handlers = new Set<(message: Outbound) => void>();
  const kept: Kept = {
    platform,
    side: sides.create(),
    tell: (batch) => {
      batch.forEach((message) => {
        return handlers.forEach((handler) => {
          return handler(message);
        });
      });
    },
    thread: null,
    socket: null,
    waiting: [],
    sent: 0,
    copy: null,
    resend: [],
    frames: new Map(),
  };

  return {
    send: (message: Inbound) => {
      kept.waiting.push(message);
      flush(kept);
    },
    listen: (handler: (message: Outbound) => void) => {
      handlers.add(handler);

      return () => {
        handlers.delete(handler);
      };
    },
    connect: () => {
      start(kept);
      flush(kept);

      return () => {
        kept.thread?.stop();
        kept.thread = null;

        if (kept.socket) {
          kept.socket.onclose = null;
          kept.socket.close(ASKED);
          kept.socket = null;
        }

        kept.copy = null;
        kept.resend = [];
        kept.frames.clear();

        if (kept.side.get().on !== 'local') {
          kept.side.set({ on: 'local', closed: ASKED });
        }
      };
    },
    remote: (given: Parameters<typeof remote>[1]) => {
      return remote(kept, given);
    },
    local: () => {
      return local(kept);
    },
    side: { get: kept.side.get, subscribe: kept.side.subscribe },
  };
};

type Console = ReturnType<typeof create>;

export { create };
export { ASKED, TOO_BIG } from './closed';
export type { Console, Platform };
export type { Side } from './types';
