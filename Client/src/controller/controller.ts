// Protocol
import type {
  Command,
  Joints,
  Placement,
  Solids,
  Telemetry,
  Walking,
} from 'arm/protocol';
import type { Network } from 'arm/policy';
import * as physics from 'arm/physics';
import { TICK } from 'arm/physics/constants';

// Model
import { bearing, forward } from 'arm/model/kinematics';

// Partials
import { command } from './commands';
import { run, touched, watch, yielded } from './run';
import { brake, rest } from './servo';
import { boot, restore, save, stopped, working, type Saved } from './state';
import * as world from './world';

// Constants
import { SCAN } from './constants';

/**
 * One arm's controller box, with the arm itself in a MuJoCo world beside it.
 * It takes plans from the hub, sends each joint's motor along a path toward
 * each instruction in turn, steps the world, reads the sensors' rays on the
 * way, and reports back. `solids` tells it what stands round the arm, and
 * `others` the cases other worlds hold within its reach.
 */
const create = ({
  arm: id,
  saved,
  joints,
  network = null,
}: {
  arm: string;
  saved?: Saved;
  joints?: Joints;
  /** The policy that follows the goals its plans hold, on a floor that has one (D267). */
  network?: Network | null;
}) => {
  const arm = saved ? restore({ saved, joints, network }) : boot(id, network);

  const measured = () => {
    return physics.joints({ world: arm.world, grip: arm.drive.joints.grip });
  };

  /** One step of `TICK` seconds. Held or idle, the motors' path brakes; stopped, it stays where the joints stood. */
  const tick = () => {
    arm.clock += TICK;

    if (arm.state === 'running') {
      run(arm, TICK);
    } else if (arm.state !== 'stopped') {
      arm.drive = brake(arm.drive, TICK);

      // A protective stop ends with the motors holding the joints where they came to rest, the next plan starting there, and says why (D176).
      if (
        arm.stopping &&
        Object.values(arm.drive.velocity).every((speed) => {
          return speed === 0;
        })
      ) {
        arm.drive = rest(measured());
        arm.setpoint = {
          at: forward(arm.drive.joints),
          facing: bearing(arm.drive.joints),
        };
        stopped(arm);
      }
    }

    world.step({ world: arm.world, drive: arm.drive });
    arm.scanned += TICK;

    if (arm.scanned >= SCAN) {
      arm.scanned = 0;
      arm.sight = world.look(arm.world);
    }

    yielded(arm);

    // What the sensors last saw is checked before contacts, so a plan that sets off toward an obstacle they already see is held by them.
    if (arm.state === 'running') {
      watch(arm);
    }

    if (arm.state === 'running') {
      const met = physics.touches({ world: arm.world, target: working(arm) });
      const parting = met.filter(({ touched }) => {
        return arm.parting.has(touched);
      });

      arm.parting = new Set(
        parting.map(({ touched }) => {
          return touched;
        })
      );

      if (met.length > parting.length) {
        touched(
          arm,
          met.filter(({ touched }) => {
            return !arm.parting.has(touched);
          })
        );
      }
    }
  };

  /** Builds the world again from `next`, with a spare for each case that can be in reach at once and `walkers` bodies for the people walking near, and shows the others and the walkers on them. A case whose record is as it was goes on where the old world had it; one whose record changed stands at it (D183). */
  const rebuild = (
    next: Solids,
    spares: number,
    walkers = arm.world.walkers.length
  ) => {
    const was = new Map(
      arm.world.solids.cases.map((one) => {
        return [one.id, JSON.stringify(one)];
      })
    );
    const kept = next.cases
      .filter((one) => {
        return was.get(one.id) === JSON.stringify(one);
      })
      .map(({ id }) => {
        return id;
      });

    arm.world = physics.build({
      solids: next,
      from: arm.world,
      kept,
      spares,
      walkers,
    });
    physics.show({ world: arm.world, cases: arm.others });
    physics.walk({ world: arm.world, walkers: arm.walking });
    arm.sight = world.look(arm.world);
  };

  /** What stands round the arm now: an obstacle moved or turned is moved by hand and a case that comes or goes wakes or parks a body, and anything else builds the world again (D184). */
  const solids = (next: Solids) => {
    if (physics.take({ world: arm.world, solids: next })) {
      physics.show({ world: arm.world, cases: arm.others });
      arm.sight = world.look(arm.world);

      return;
    }

    rebuild(next, Math.max(arm.room, arm.others.length));
  };

  /** Shows the cases other worlds hold; with more in reach than spares, the world is built again with twice as many (D178). */
  const others = (cases: Placement[], room: number) => {
    arm.others = cases;
    arm.room = room;

    if (!physics.show({ world: arm.world, cases })) {
      rebuild(
        arm.world.solids,
        Math.max(2 * arm.world.spares.length, cases.length, room)
      );
    }
  };

  /** Stands the people walking near the arm in its world; with more than it has bodies for, it's built again with twice as many (D188). */
  const walkers = (walking: Walking[]) => {
    arm.walking = walking;

    if (!physics.walk({ world: arm.world, walkers: walking })) {
      rebuild(
        arm.world.solids,
        arm.world.spares.length,
        Math.max(2 * arm.world.walkers.length, walking.length)
      );
    }
  };

  /** The world's cases that moved since last asked. */
  const moved = () => {
    return world.moved({ world: arm.world, said: arm.said });
  };

  /** The reports since last asked. */
  const drain = () => {
    const out = arm.reports;

    arm.reports = [];

    return out;
  };

  const telemetry = (): Telemetry => {
    const joints = measured();

    return {
      type: 'telemetry',
      arm: id,
      at: arm.clock,
      state: arm.state,
      // The last accepted, not the plan under way: it survives a reset, so a new hub can number its plans after it.
      revision: arm.revision || null,
      step: arm.step,
      joints,
      pad: { at: forward(joints), facing: bearing(joints) },
      holding: arm.holding,
      target: arm.drive.joints,
      sensors: arm.sight.map(({ distance }) => {
        return distance;
      }),
    };
  };

  return {
    arm: id,
    command: (received: Command) => {
      return command(arm, received);
    },
    drain,
    /** The arm's world read for the policy's parts, with `goal`, the case it takes or sets down (D267). */
    read: (goal: string | null) => {
      return world.read({
        world: arm.world,
        vacuum: arm.drive.joints.grip,
        goal,
      });
    },
    moved,
    others,
    solids,
    telemetry,
    tick,
    walkers,
    /** Everything the controller keeps, as data (D190), its world left out of a copy (D204). */
    save: ({ worlds }: { worlds: boolean }) => {
      return save({ arm, worlds });
    },
    close: () => {
      physics.free(arm.world);
    },
  };
};

type Controller = ReturnType<typeof create>;

export { create };
export type { Controller };
