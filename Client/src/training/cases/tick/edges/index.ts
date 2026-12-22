import { begin } from 'arm/policy';
import { posed } from 'arm/training/cases/posed';

import { above, CASE, TAKE, twice } from './base';
import { lift } from './lift';
import { release } from './release';

const edges = () => {
  const rest = { ...posed(), goal: CASE };
  const pressed = { ...rest, pad: above(0.005) };
  const set = { ...rest, pad: above(0.06), holding: CASE.id };
  const still = [0, 0, 0, 0, 0, 0];

  return [
    {
      name: 'missed',
      input: twice({
        readings: [rest],
        goal: TAKE,
        numbers: [[...still.slice(0, 5), 2], still],
      }),
    },
    {
      name: 'grip',
      input: twice({
        readings: [pressed, { ...pressed, holding: CASE.id }],
        goal: TAKE,
        numbers: [[...still.slice(0, 5), 2]],
      }),
    },
    ...release(set),
    {
      name: 'cut',
      input: twice({
        readings: [rest],
        goal: TAKE,
        numbers: [[0, 1, 1, 0, 0, 0]],
        carried: { ...begin(rest), change: [0, 0.05, 0.05, 0, 0] },
      }),
    },
    ...lift(rest),
    {
      name: 'held',
      input: twice({
        readings: [rest],
        goal: TAKE,
        numbers: [[3, -3, 2, -2, 1.5, -4]],
      }),
    },
  ];
};

export { edges };
