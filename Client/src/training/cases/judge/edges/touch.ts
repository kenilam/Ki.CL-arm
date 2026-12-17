import { CASES } from 'arm/training/constants';

import { SET, settled, SIDES, SPOT } from './base';

const { distance: metres } = CASES.edge;
const PICKED = { x: 1, y: 0.5, z: 1 };

/** The touches' edges: the carried case on the pile just within or past its height of where it was picked up or of its spot (D296); the links or the pad on the pile, the pad on its case, a sighting known or not, and a missed pick (D275). */
const touch = () => {
  const carried = (at: typeof PICKED) => {
    return settled({
      open: true,
      reading: {
        holding: 'c1',
        goal: { ...SET, at },
        contacts: [[{ kind: 'carried' }, { kind: 'pile' }]],
      },
      judged: { picked: PICKED },
    });
  };
  const height = SET.size[1];

  return [
    ...SIDES.flatMap(({ name, by }) => {
      return [
        {
          name: `settle-picked-${name}`,
          input: carried({ ...PICKED, y: PICKED.y + height + by * metres }),
        },
        {
          name: `settle-spot-${name}`,
          input: carried({ ...SPOT.at, y: SPOT.at.y + height + by * metres }),
        },
      ];
    }),
    {
      name: 'touch-links',
      input: settled({
        reading: { contacts: [[{ kind: 'arm' }, { kind: 'pile' }]] },
      }),
    },
    {
      name: 'touch-pad',
      input: settled({
        reading: { contacts: [[{ kind: 'pad' }, { kind: 'pile' }]] },
      }),
    },
    {
      name: 'pad-on-case',
      input: settled({
        reading: { contacts: [[{ kind: 'pad' }, { kind: 'goal' }]] },
      }),
    },
    {
      name: 'seen-known',
      input: settled({ reading: { sensors: [{ seen: ['o1'] }] } }),
    },
    {
      name: 'seen-unknown',
      input: settled({ reading: { sensors: [{ seen: ['w1'] }] } }),
    },
    { name: 'missed', input: settled({ event: 'missed' }) },
  ];
};

export { touch };
