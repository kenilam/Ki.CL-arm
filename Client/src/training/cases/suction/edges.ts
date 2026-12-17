import { NUMBERS } from 'arm/policy';
import { CASES } from 'arm/training/constants';
import type { Sample } from 'arm/training/cases/sample';

import { moves } from './moves';
import { pressed } from './pressed';
import { until } from './until';

/**
 * The cases at suction's edges (D269), from the sample where the pad presses
 * most squarely on its goal's case: the pad moved off it, across, along and
 * tilted each way until it is `CASES.edge.clearance` inside or outside the
 * bar, and the vacuum's number either side of the valve's.
 */
const edges = (samples: Sample[]) => {
  const { pad, goal } = pressed(samples);
  const opening = { vacuum: 1, open: false, holding: false, pad, goal };
  const holding = { ...opening, open: true, holding: true };
  const { clearance: room, vacuum: off } = CASES.edge;
  const { valve } = NUMBERS;

  return [
    { name: 'square', input: opening },
    ...Object.entries(moves(pad)).flatMap(([name, move]) => {
      return [
        {
          name: `${name}-in`,
          input: { ...opening, pad: until({ move, goal, target: room }) },
        },
        {
          name: `${name}-out`,
          input: { ...opening, pad: until({ move, goal, target: -room }) },
        },
      ];
    }),
    { name: 'no-goal', input: { ...opening, goal: null } },
    { name: 'valve-opens', input: { ...opening, vacuum: valve + off } },
    { name: 'valve-stays-shut', input: { ...opening, vacuum: valve - off } },
    { name: 'valve-shuts', input: { ...holding, vacuum: -valve - off } },
    { name: 'valve-stays-open', input: { ...holding, vacuum: -valve + off } },
    { name: 'shut-empty', input: { ...holding, holding: false, vacuum: -1 } },
  ];
};

export { edges };
