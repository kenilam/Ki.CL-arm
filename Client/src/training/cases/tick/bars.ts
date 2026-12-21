import { part as judge } from 'arm/training/cases/judge';
import { part as limiter } from 'arm/training/cases/limiter';
import { part as observation } from 'arm/training/cases/observation';
import { part as suction } from 'arm/training/cases/suction';

import { lift } from './lift';
import type { run } from './run';

const bars = (ran: ReturnType<typeof run>) => {
  return ran.reduce<Record<string, number>>((nearest, { inputs }) => {
    const each = {
      judge: judge.bars(inputs.judge),
      lift: lift(inputs.lift),
      limiter: limiter.bars(inputs.limiter),
      observation: observation.bars(inputs.observation),
      suction: suction.bars(inputs.suction),
    };

    Object.entries(each).forEach(([name, distances]) => {
      Object.entries(distances).forEach(([bar, distance]) => {
        const key = `${name}.${bar}`;

        nearest[key] = Math.min(nearest[key] ?? Infinity, distance);
      });
    });

    return nearest;
  }, {});
};

export { bars };
