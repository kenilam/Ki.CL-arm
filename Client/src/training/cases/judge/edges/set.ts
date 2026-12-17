import { NUMBERS, yawed } from 'arm/policy';
import { CASES } from 'arm/training/constants';

import { PAD, SET, settled, SIDES, SPOT } from './base';

const { drift, shift, clear } = NUMBERS.judge;
const { distance: metres, turn: radians } = CASES.edge;

/** The set-down's edges: the case just within or past 1 cm and 2° of its spot, a tick's shift from where it was, and the pad 5 cm clear of it (D294); and done stopped by the valve open, the case held or never gripped. */
const set = () => {
  return [
    { name: 'done', input: settled() },
    ...SIDES.flatMap(({ name, by }) => {
      const away = {
        ...SET,
        at: { ...SET.at, x: drift.distance + by * metres },
      };
      const turned = {
        ...SET,
        quaternion: yawed(SPOT.yaw + drift.turn + by * radians),
      };
      const top = SET.at.y + SET.size[1] / 2;

      return [
        { name: `spot-${name}`, input: settled({ reading: { goal: away } }) },
        {
          name: `askew-${name}`,
          input: settled({ reading: { goal: turned } }),
        },
        {
          name: `resting-${name}`,
          input: settled({
            judged: {
              last: {
                pad: PAD,
                goal: {
                  ...SET,
                  at: { ...SET.at, x: shift.distance + by * metres },
                },
              },
            },
          }),
        },
        {
          name: `rested-${name}`,
          input: settled({
            judged: {
              last: {
                pad: PAD,
                goal: {
                  ...SET,
                  quaternion: yawed(SPOT.yaw + shift.turn + by * radians),
                },
              },
            },
          }),
        },
        {
          name: `clear-${name}`,
          input: settled({
            reading: {
              pad: { ...PAD, at: { ...PAD.at, y: top + clear - by * metres } },
            },
          }),
        },
      ];
    }),
    { name: 'valve-open', input: settled({ open: true }) },
    {
      name: 'still-held',
      input: settled({ open: true, reading: { holding: 'c1' } }),
    },
    { name: 'never-gripped', input: settled({ judged: { picked: null } }) },
  ];
};

export { set };
