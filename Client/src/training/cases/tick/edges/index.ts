import { begin } from 'arm/policy';
import { posed } from 'arm/training/cases/posed';

import { above, CARRY, CASE, TAKE, twice } from './base';
import { lift } from './lift';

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
    {
      name: 'release',
      input: twice({
        readings: [set, { ...set, holding: null }],
        goal: CARRY,
        numbers: [[...still.slice(0, 5), -2], still],
        carried: {
          ...begin(set),
          open: true,
          judged: {
            seconds: 2,
            best: 0.1,
            since: 1,
            picked: CASE.at,
            last: { pad: set.pad, goal: CASE },
          },
        },
      }),
    },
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
