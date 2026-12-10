// Protocol
import type { Link, Report } from 'arm/protocol';

/** An arm's controller running in a worker on this page, as the hub sees it. */
const connect = (arm: string): Link => {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), {
    type: 'module',
  });
  const handlers = new Set<(report: Report) => void>();
  const answers: (() => void)[] = [];

  // The worker posts only to answer a tick.
  worker.onmessage = ({ data }: MessageEvent<Report[]>) => {
    data.forEach((report) => {
      return handlers.forEach((handler) => {
        return handler(report);
      });
    });
    answers.shift()?.();
  };
  worker.postMessage({ type: 'boot', arm });

  return {
    arm,
    where: 'worker',
    send: (command) => {
      return worker.postMessage(command);
    },
    tick: (steps) => {
      return new Promise((answered) => {
        answers.push(answered);
        worker.postMessage({ type: 'tick', steps });
      });
    },
    solids: (solids) => {
      return worker.postMessage({ type: 'solids', solids });
    },
    listen: (handler) => {
      handlers.add(handler);

      return () => {
        return handlers.delete(handler);
      };
    },
    // A tick still waiting settles, so the hub's clock never waits on an arm that's gone.
    close: () => {
      handlers.clear();
      worker.terminate();
      answers.splice(0).forEach((answered) => {
        return answered();
      });
    },
  };
};

export { connect };
