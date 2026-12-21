import { begin, NUMBERS, type Reading } from 'arm/policy';
import { CASES } from 'arm/training/constants';

import { TAKE, twice } from './base';

/** A slow start from `rest`, its point just inside and just outside the distance that lifts its cap (D368). */
const lift = (rest: Reading) => {
  const { at } = rest.pad;

  return [
    { name: 'lift-in', by: -1 },
    { name: 'lift-out', by: 1 },
  ].map(({ name, by }) => {
    return {
      name,
      input: twice({
        readings: [rest],
        goal: TAKE,
        numbers: [[0, 0, 0, 0, 0, 0]],
        carried: {
          ...begin(rest),
          slow: {
            ...at,
            x: at.x + NUMBERS.speed.lift + by * CASES.edge.lift,
          },
        },
      }),
    };
  });
};

export { lift };
