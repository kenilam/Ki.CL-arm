// Protocol
import type { Feed, Link, Report } from 'arm/protocol';

/**
 * An arm's controller running in a worker on this page, as the hub sees it.
 * `feed` is the simulation's side door: it hands the worker the boxes its
 * sensors would meet, which a real arm gets from the world itself.
 */
const connect = (arm: string): Link & { feed: Feed } => {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), {
    type: 'module',
  });
  const handlers = new Set<(report: Report) => void>();

  worker.onmessage = ({ data }: MessageEvent<Report[]>) => {
    return data.forEach((report) => {
      return handlers.forEach((handler) => {
        return handler(report);
      });
    });
  };
  worker.postMessage({ type: 'boot', arm });

  return {
    arm,
    where: 'worker',
    send: (command) => {
      return worker.postMessage(command);
    },
    feed: (boxes, cases, pallets) => {
      return worker.postMessage({ type: 'scene', boxes, cases, pallets });
    },
    listen: (handler) => {
      handlers.add(handler);

      return () => {
        return handlers.delete(handler);
      };
    },
    close: () => {
      handlers.clear();
      worker.terminate();
    },
  };
};

export { connect };
