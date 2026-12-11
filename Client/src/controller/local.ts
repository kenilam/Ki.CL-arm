// Protocol
import type { Link, Report } from 'arm/protocol';

// Partials
import { create } from './controller';

/**
 * An arm's controller on this thread, as its station sees it: the station's
 * worker runs it beside the station, and the tests run it on theirs.
 * A tick runs at once, its reports delivered before it returns.
 */
const local = (arm: string): Link => {
  const controller = create({ arm });
  const handlers = new Set<(report: Report) => void>();

  return {
    arm,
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
    others: (cases, room) => {
      return controller.others(cases, room);
    },
    walkers: (walking) => {
      return controller.walkers(walking);
    },
    moved: () => {
      return controller.moved();
    },
    listen: (handler) => {
      handlers.add(handler);

      return () => {
        return handlers.delete(handler);
      };
    },
    close: () => {
      handlers.clear();
      controller.close();
    },
  };
};

export { local };
