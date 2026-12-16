import type { Point } from 'arm/protocol';
import { mujoco, type World } from 'arm/physics';
import * as arm from 'arm/model/arm';
import { solve } from 'arm/model/kinematics';
import type { Command } from 'arm/training/run';

import { LIFT, SECONDS } from './constants';

const reach = (at: Point, facing: number) => {
  const joints = solve(at, 0, facing);

  if (!joints) {
    throw new Error(`The arm can't reach ${JSON.stringify(at)}`);
  }

  return arm.values(joints);
};

const pick = ({ world, payload }: { world: World; payload: boolean }) => {
  const [top] = world.solids.cases.toSorted((one, other) => {
    return other.max.y - one.max.y;
  });
  const { body: at } = [...world.cases.values()].find(({ id }) => {
    return id === top.id;
  })!;
  const body = mujoco.mj_id2name(
    world.model,
    mujoco.mjtObj.mjOBJ_BODY.value,
    at
  );
  const centre = {
    x: (top.min.x + top.max.x) / 2,
    y: top.max.y,
    z: (top.min.z + top.max.z) / 2,
  };
  const down = reach(centre, top.yaw ?? 0);
  const up = reach({ ...centre, y: centre.y + LIFT }, top.yaw ?? 0);
  const commands: Command[] = [
    { do: 'place', joints: down },
    { do: 'hold', seconds: SECONDS.settle, note: 'pressed', body },
    { do: 'grip', body, payload, note: 'gripped' },
    { do: 'ramp', joints: up, seconds: SECONDS.move },
    { do: 'hold', seconds: SECONDS.hold, note: 'carried', body },
    { do: 'ramp', joints: down, seconds: SECONDS.move },
    { do: 'hold', seconds: SECONDS.down, note: 'down', body },
    { do: 'release', body },
    { do: 'hold', seconds: SECONDS.rest, note: 'released', body },
  ];

  return commands;
};

export { pick };
