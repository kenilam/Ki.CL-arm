import { NUMBERS } from 'arm/policy';
import { CASES } from 'arm/training/constants';
import { posed } from 'arm/training/cases/posed';
import { turn } from 'arm/training/cases/turn';

import { SIDES } from './base';
import { resting } from './resting';

const { drift, shift } = NUMBERS.judge;
const { distance: metres, turn: radians } = CASES.edge;

/** The pad's own axes its face points and runs across, in the quaternion's frame. */
const NORMAL = { x: 0, y: 0, z: 1 };
const ACROSS = { x: 1, y: 0, z: 0 };

/** Going to rest's edges, from the pad as a world reads it at the rest pose: just within or past 1 cm and 2° of it, its face and its side, a half turn of roll, and a tick's shift from a tick ago (D295). */
const rest = () => {
  const { pad } = posed();
  const tilted = (axis: typeof NORMAL, angle: number) => {
    return { ...pad, quaternion: turn(pad.quaternion, axis, angle) };
  };
  const moved = (by: number) => {
    return { ...pad, at: { ...pad.at, x: pad.at.x + by } };
  };

  return [
    { name: 'rest', input: resting({ pad }) },
    {
      name: 'rest-half-roll',
      input: resting({ pad: tilted(NORMAL, Math.PI) }),
    },
    ...SIDES.flatMap(({ name, by }) => {
      return [
        {
          name: `rest-${name}`,
          input: resting({ pad: moved(drift.distance + by * metres) }),
        },
        {
          name: `facing-normal-${name}`,
          input: resting({ pad: tilted(ACROSS, drift.turn + by * radians) }),
        },
        {
          name: `facing-across-${name}`,
          input: resting({ pad: tilted(NORMAL, drift.turn + by * radians) }),
        },
        {
          name: `still-${name}`,
          input: resting({ pad, before: moved(shift.distance + by * metres) }),
        },
        {
          name: `stilled-${name}`,
          input: resting({
            pad,
            before: tilted(ACROSS, shift.turn + by * radians),
          }),
        },
      ];
    }),
  ];
};

export { rest };
