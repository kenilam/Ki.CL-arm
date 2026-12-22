import { begin, type Reading } from 'arm/policy';

import { CARRY, CASE, twice } from './base';

/** A case let go on the pile, done on the next tick, and one let go with nothing under it, which fails there as dropped (D393). */
const release = (set: Reading) => {
  const chain = (name: string, contacts: Reading['contacts']) => {
    return {
      name,
      input: twice({
        readings: [set, { ...set, holding: null, contacts }],
        goal: CARRY,
        numbers: [
          [0, 0, 0, 0, 0, -2],
          [0, 0, 0, 0, 0, 0],
        ],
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
    };
  };

  return [
    chain('release', [[{ kind: 'goal' }, { kind: 'pile' }]]),
    chain('dropped', []),
  ];
};

export { release };
