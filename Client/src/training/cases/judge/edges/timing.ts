import { NUMBERS } from 'arm/policy';
import type { Given } from 'arm/policy/judge';
import { CASES } from 'arm/training/constants';

import { SET, settled, SIDES, TICK } from './base';

const { progress } = NUMBERS.judge;
const { distance: metres, time } = CASES.edge;

/** The case half a metre from its spot. */
const AWAY = { ...SET, at: { ...SET.at, x: 0.5 } };

/** The timing's edges, the case half a metre from its spot: the distance just bettering the best by 2 cm or not, with 6 s since it was set; no progress just under or past 5 s; and the time just under or past 20 s (D293). */
const timing = () => {
  const seconds = 10;
  const now = seconds + TICK;

  return SIDES.flatMap(({ name, by }) => {
    const waiting = (judged: Partial<Given['judged']>) => {
      return settled({
        reading: { goal: AWAY },
        judged: { seconds, best: 0.5, ...judged },
      });
    };

    return [
      {
        name: `progress-${name}`,
        input: waiting({
          best: 0.5 + progress.margin - by * metres,
          since: now - 6,
        }),
      },
      {
        name: `stalled-${name}`,
        input: waiting({ since: now - progress.seconds - by * time }),
      },
      {
        name: `late-${name}`,
        input: waiting({
          seconds: progress.late - TICK + by * time,
          since: progress.late - 1,
        }),
      },
    ];
  });
};

export { timing };
