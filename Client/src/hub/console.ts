// Partials
import type { Inbound, Outbound } from './worker';

/**
 * The hub running in a worker, as the page sees it: send it what the
 * operator does, listen for what the stations report. Making one starts
 * nothing; `connect` starts the worker and returns what stops it, and what is
 * sent while no worker runs waits for the next one.
 */
const create = () => {
  const handlers = new Set<(message: Outbound) => void>();
  const waiting: Inbound[] = [];
  let worker: Worker | null = null;

  return {
    send: (message: Inbound) => {
      if (!worker) {
        waiting.push(message);

        return;
      }

      worker.postMessage(message);
    },
    listen: (handler: (message: Outbound) => void) => {
      handlers.add(handler);

      return () => {
        handlers.delete(handler);
      };
    },
    connect: () => {
      const started = new Worker(
        new URL('./worker/index.ts', import.meta.url),
        {
          type: 'module',
        }
      );

      started.onmessage = ({ data }: MessageEvent<Outbound[]>) => {
        return data.forEach((message) => {
          return handlers.forEach((handler) => {
            return handler(message);
          });
        });
      };

      waiting.splice(0).forEach((message) => {
        return started.postMessage(message);
      });

      worker = started;

      return () => {
        worker = null;
        started.terminate();
      };
    },
  };
};

type Console = ReturnType<typeof create>;

export { create };
export type { Console };
