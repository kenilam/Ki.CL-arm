import * as physics from 'arm/physics';
import * as arm from 'arm/model/arm';

import { held } from './body';
import { reading } from './reading';
import type { Command, Note } from './types';

const place = (
  world: physics.World,
  { joints }: Extract<Command, { do: 'place' }>
): [string, Note][] => {
  physics.place({ world, joints: arm.joints({ values: joints, grip: 0 }) });

  return [];
};

const grip = (
  world: physics.World,
  { body, payload, note }: Extract<Command, { do: 'grip' }>
): [string, Note][] => {
  const { model } = world;
  const one = held(world, body);
  const size = model.eq_data.length / model.neq;

  physics.grip({ world, id: one.id });
  // The payload is the reference's own switch, so the job can tell the weld from the weight it takes off the motors (D260).
  model.body_gravcomp[one.body] = Number(payload);

  return [
    [
      note,
      {
        weld: Array.from<number>(
          model.eq_data.subarray(one.weld * size + 3, one.weld * size + 10)
        ),
        reading: reading(world, body),
      },
    ],
  ];
};

const release = (
  world: physics.World,
  { body }: Extract<Command, { do: 'release' }>
): [string, Note][] => {
  physics.release({ world, id: held(world, body).id });

  return [];
};

export { grip, place, release };
