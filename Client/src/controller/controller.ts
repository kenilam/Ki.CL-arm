// Protocol
import type { Command, Solids, Telemetry } from 'arm/protocol';
import * as physics from 'arm/physics';
import { TICK } from 'arm/physics/constants';

// Model
import { bearing, forward } from 'arm/model/kinematics';

// Partials
import { command } from './commands';
import { clear, run, touched, watch } from './run';
import { brake } from './servo';
import { boot, working } from './state';
import * as world from './world';

// Constants
import { SCAN } from './constants';

/**
 * One arm's controller box, with the arm itself in a MuJoCo world beside it.
 * It takes plans from the hub, sends each joint's motor along a path toward
 * each instruction in turn, steps the world, reads the sensors' rays on the
 * way, and reports back. `solids` tells it what stands round the arm.
 */
const create = ({ arm: id }: { arm: string }) => {
  const arm = boot(id);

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
    }

    world.step({ world: arm.world, drive: arm.drive });
    arm.scanned += TICK;

    if (arm.scanned >= SCAN) {
      arm.scanned = 0;
      arm.sight = world.look(arm.world);
    }

    // What the sensors last saw is checked before contacts, so a plan that sets off toward an obstacle they already see is held by them.
    if (arm.state === 'running') {
      watch(arm);
    }

    if (
      arm.state === 'running' &&
      physics.touching({ world: arm.world, target: working(arm) })
    ) {
      touched(arm);
    }

    if (arm.state === 'held' && arm.cause === 'sensor') {
      clear(arm);
    }
  };

  const solids = (next: Solids) => {
    arm.world = physics.build({ solids: next, from: arm.world });
    arm.sight = world.look(arm.world);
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
    solids,
    telemetry,
    tick,
    close: () => {
      physics.free(arm.world);
    },
  };
};

type Controller = ReturnType<typeof create>;

export { create };
export type { Controller };
