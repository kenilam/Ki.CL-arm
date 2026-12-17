import { NUMBERS } from 'arm/policy';
import type { Given } from 'arm/policy/observation';
import { CASES } from 'arm/training/constants';
import { turn } from 'arm/training/cases/turn';

import { CASE, SPOT, working } from './base';

/** The pad's across direction, turned 0.4 rad about its face first, and the case's x axis tilted toward the vertical just either side of having a heading (D298): `in` with just enough of it laid flat, `out` with just too little. */
const flat = (rest: Given) => {
  const { pad } = rest.reading;

  return [
    { name: 'in', by: 1 },
    { name: 'out', by: -1 },
  ].flatMap(({ name, by }) => {
    const angle = Math.acos(NUMBERS.observation.flat + by * CASES.edge.flat);

    return [
      {
        name: `pad-flat-${name}`,
        input: {
          ...rest,
          reading: {
            ...rest.reading,
            pad: {
              ...pad,
              quaternion: turn(
                turn(pad.quaternion, { x: 0, y: 0, z: 1 }, 0.4),
                { x: 0, y: 1, z: 0 },
                angle
              ),
            },
          },
        },
      },
      {
        name: `case-flat-${name}`,
        input: working({
          rest,
          stage: 'carrying',
          box: {
            ...CASE,
            quaternion: turn(CASE.quaternion, { x: 0, y: 0, z: 1 }, angle),
          },
          spot: SPOT,
        }),
      },
    ];
  });
};

export { flat };
