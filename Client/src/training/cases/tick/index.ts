import type { Reading } from 'arm/policy';
import type { Part } from 'arm/training/cases/types';
import { CASES } from 'arm/training/constants';

import { bars } from './bars';
import { carried } from './carried';
import { chains } from './chains';
import { edges } from './edges';
import { numbers } from './numbers';
import { run } from './run';
import type { Chain } from './types';

const bare = (reading: Reading): Reading => {
  return {
    ...reading,
    sensors: reading.sensors.map(({ seen }) => {
      return { distances: [], seen };
    }),
    heights: [],
  };
};

const part: Part<Chain, ReturnType<typeof run>[number]['output'][]> = {
  count: CASES.chains.count,
  candidates: (samples) => {
    return [
      ...chains(samples).map((chain) => {
        return {
          name: 'sampled',
          input: {
            slow: Math.random() < CASES.slow,
            carried: carried(chain[0]),
            ticks: chain.map((sample) => {
              return {
                reading: bare(sample.reading),
                goal: sample.goal,
                numbers: numbers(sample),
              };
            }),
          },
        };
      }),
      ...edges(),
    ];
  },
  bars: (chain) => {
    return bars(run(chain));
  },
  output: (chain) => {
    return run(chain).map(({ output }) => {
      return output;
    });
  },
};

export { part };
