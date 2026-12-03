// Protocol
import type { Box, Command, Telemetry } from 'arm/protocol';

// Model
import { bearing, forward } from 'arm/model/kinematics';

// Partials
import { command } from './commands';
import { clear, run } from './run';
import { distances } from './sensors';
import { brake } from './servo';
import { boot } from './state';

/**
 * One arm's controller box. It takes plans from the hub, drives the joints
 * toward each instruction in turn at a fixed tick, reads its own sensors on
 * the way, and reports back. It knows the arm's geometry and nothing about
 * the cell: `feed` tells it what is physically around it, standing in for
 * what the sensors would meet on a real arm.
 */
const create = ({ arm: id }: { arm: string }) => {
  const arm = boot(id);

  /** One servo tick of `dt` seconds. Held or idle, the joints brake; stopped, nothing moves. */
  const tick = (dt: number) => {
    arm.clock += dt;

    if (arm.state === 'running') {
      run(arm, dt);

      return;
    }

    if (arm.state === 'stopped') {
      return;
    }

    arm.drive = brake(arm.drive, dt);

    if (arm.state === 'held' && arm.cause === 'sensor') {
      clear(arm);
    }
  };

  const feed = (boxes: Box[]) => {
    arm.boxes = boxes;
  };

  /** The reports since last asked. */
  const drain = () => {
    const out = arm.reports;

    arm.reports = [];

    return out;
  };

  const telemetry = (): Telemetry => {
    return {
      type: 'telemetry',
      arm: id,
      at: arm.clock,
      state: arm.state,
      // The last accepted, not the plan under way: it survives a reset, so a new hub can number its plans after it.
      revision: arm.revision || null,
      step: arm.step,
      joints: arm.drive.joints,
      pad: { at: forward(arm.drive.joints), facing: bearing(arm.drive.joints) },
      holding: arm.holding,
      target: null,
      sensors: distances(arm.drive.joints, arm.boxes),
    };
  };

  return {
    arm: id,
    command: (received: Command) => {
      return command(arm, received);
    },
    drain,
    feed,
    telemetry,
    tick,
  };
};

type Controller = ReturnType<typeof create>;

export { create };
export type { Controller };
