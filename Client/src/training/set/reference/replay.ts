import * as physics from 'arm/physics';
import { TICK } from 'arm/physics/constants';
import { NUMBERS } from 'arm/policy';
import { REPLAY } from 'arm/training/constants';
import type { Cell } from 'arm/training/set/cells';

import { built } from './built';
import { moment } from './moment';

const replay = (cell: Cell) => {
  const world = built(cell);
  const { model, data } = world;
  const read = new Map(
    REPLAY.at.map((at) => {
      return [Math.round(at / TICK), at];
    })
  );
  const outputs: ReturnType<typeof moment>[] = [];

  for (let step = 0; step < Math.max(...read.keys()); step += 1) {
    const record = cell.moving[step / NUMBERS.steps];

    if (record) {
      physics.show({ world, cases: record.others });
      physics.walk({ world, walkers: record.walkers });
    }

    physics.stride(world);
    physics.mujoco.mj_step(model, data);

    const at = read.get(step + 1);

    if (at !== undefined) {
      outputs.push(moment({ world, cell, at }));
    }
  }

  physics.free(world);

  return outputs;
};

export { replay };
