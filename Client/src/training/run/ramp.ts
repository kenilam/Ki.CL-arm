import { mujoco, type World } from 'arm/physics';

import type { Command, Note } from './types';

const ramp = (
  { model, data }: World,
  { joints, seconds }: Extract<Command, { do: 'ramp' }>
): [string, Note][] => {
  const from = Array.from<number>(data.ctrl);
  const steps = Math.round(seconds / model.opt.timestep);

  if (!steps) {
    data.ctrl.set(joints);

    return [];
  }

  Array.from({ length: steps }, (_unused, step) => {
    const share = (step + 1) / steps;

    data.ctrl.set(
      from.map((value, joint) => {
        return value + (joints[joint] - value) * share;
      })
    );
    mujoco.mj_step(model, data);
  });

  return [];
};

export { ramp };
