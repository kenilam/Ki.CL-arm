import { mujoco, type World } from 'arm/physics';
import { BAND } from 'arm/training/constants';

import { id, pose } from './body';
import { reading } from './reading';
import type { Command, Note } from './types';

const hold = (
  world: World,
  { seconds, note, body }: Extract<Command, { do: 'hold' }>
): [string, Note][] => {
  const { model, data } = world;
  const steps = Math.round(seconds / model.opt.timestep);
  const unsettled = Array.from({ length: steps }, (_unused, step) => {
    mujoco.mj_step(model, data);

    const off = Array.from<number>(data.ctrl).some((target, joint) => {
      return Math.abs(data.qpos[joint] - target) >= BAND;
    });

    return off ? step + 1 : 0;
  });

  return [
    [
      note,
      {
        joints: Array.from<number>(data.qpos.subarray(0, model.nu)),
        settle: Math.max(0, ...unsettled) * model.opt.timestep,
        pad: pose(world, world.pad),
        ...(body
          ? {
              body: pose(world, id(world, body)),
              reading: reading(world, body),
            }
          : {}),
      },
    ],
  ];
};

export { hold };
