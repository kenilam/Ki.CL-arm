// Protocol
import type { Joints, Link, Report } from 'arm/protocol';

import type { Network } from 'arm/policy';

// Partials
import { create, type Controller } from './controller';
import type { Saved } from './state';

/**
 * An arm's controller on this thread, as its station sees it: the station's
 * worker runs it beside the station, and the tests run it on theirs.
 * A tick runs at once, its reports delivered before it returns. `saved`
 * makes it again as `save` gave it (D190).
 */
const local = ({
  arm,
  saved,
  joints,
  network,
}: {
  arm: string;
  saved?: Saved;
  /** Where a copy's arm is taken over, from its newest telemetry (D207). */
  joints?: Joints;
  network?: Network | null;
}): Link & {
  save: (given: { worlds: boolean }) => Saved;
  read: Controller['read'];
} => {
  const controller = create({ arm, saved, joints, network });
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
    save: (given) => {
      return controller.save(given);
    },
    read: (goal) => {
      return controller.read(goal);
    },
    close: () => {
      handlers.clear();
      controller.close();
    },
  };
};

export { local };
