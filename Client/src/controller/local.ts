// Protocol
import type { Link, Report } from 'arm/protocol';

// Partials
import { create } from './controller';

/**
 * An arm's controller on this thread, as the hub sees it: the same `Link`
 * a worker or a socket gives, for tests and for hosts without workers.
 * A tick runs at once, its reports delivered before it returns.
 */
const local = (arm: string): Link => {
  const controller = create({ arm });
  const handlers = new Set<(report: Report) => void>();

  return {
    arm,
    where: 'worker',
    send: (command) => {
      return controller.command(command);
    },
    tick: (steps) => {
      for (let step = 0; step < steps; step += 1) {
        controller.tick();
      }

      [...controller.drain(), controller.telemetry()].forEach((report) => {
        return handlers.forEach((handler) => {
          return handler(report);
        });
      });

      return Promise.resolve();
    },
    solids: (solids) => {
      return controller.solids(solids);
    },
    listen: (handler) => {
      handlers.add(handler);

      return () => {
        return handlers.delete(handler);
      };
    },
    close: () => {
      return handlers.clear();
    },
  };
};

export { local };
