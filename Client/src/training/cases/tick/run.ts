import { after, before, given } from 'arm/policy';

import type { Chain } from './types';

const run = ({ carried: first, ticks }: Chain) => {
  let carried = first;

  return ticks.map(({ reading, goal, numbers }) => {
    const judged = before({ reading, goal, carried });
    const acted = after({ reading, numbers, carried: judged.carried });
    const inputs = {
      judge: given.judge({ reading, goal, carried }),
      lift: { pad: reading.pad.at, slow: carried.slow },
      observation: given.observation({
        reading,
        goal,
        carried: judged.carried,
      }),
      limiter: given.limiter({ reading, numbers, carried: judged.carried }),
      suction: given.suction({ reading, numbers, carried: judged.carried }),
    };

    carried = acted.carried;

    return { inputs, output: { before: judged, after: acted } };
  });
};

export { run };
