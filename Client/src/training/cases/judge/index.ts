import { judge, NUMBERS, weigh } from 'arm/policy';
import type { Given } from 'arm/policy/judge';
import type { Part } from 'arm/training/cases/types';
import { CASES } from 'arm/training/constants';

import { drawn } from 'arm/training/cases/drawn';
import { edges } from './edges';

const { drift, shift, clear, progress } = NUMBERS.judge;

/** How far `value` is from `bar`, or no nearer than anything with nothing to weigh. */
const gap = (value: number | null | undefined, bar: number) => {
  return value === null || value === undefined
    ? Infinity
    : Math.abs(value - bar);
};

/** The judge's cases (D275): from each sample, the arm's record, its goal and the valve as the rules arm had them, with what the judge carried drawn round its bars, and from the edges. */
const part: Part<Given, ReturnType<typeof judge>> = {
  count: CASES.count,
  candidates: (samples) => {
    return [
      ...samples.map(({ reading, goal }) => {
        const input = {
          reading: {
            pad: reading.pad,
            holding: reading.holding,
            goal: reading.goal,
            contacts: reading.contacts,
            sensors: reading.sensors.map(({ seen }) => {
              return { seen };
            }),
          },
          goal,
          open: reading.vacuum > 0,
          event: null,
        };

        return { name: 'sampled', input: { ...input, judged: drawn(input) } };
      }),
      ...edges(),
    ];
  },
  bars: (input) => {
    const weighed = weigh(input);
    const { best } = input.judged;

    return {
      progress:
        weighed.gripped || best === null
          ? Infinity
          : gap(weighed.now, best - progress.margin),
      stalled: gap(weighed.seconds - weighed.since, progress.seconds),
      late: gap(weighed.seconds, progress.late),
      settle: Math.min(
        ...weighed.settle.map((left) => {
          return gap(left, 0);
        })
      ),
      spot: gap(weighed.spot?.distance, drift.distance),
      askew: gap(weighed.spot?.askew, drift.turn),
      resting: gap(weighed.resting?.distance, shift.distance),
      rested: gap(weighed.resting?.turn, shift.turn),
      clear: gap(weighed.clear, clear),
      rest: gap(weighed.rest.distance, drift.distance),
      facing: Math.min(
        gap(weighed.rest.normal, drift.turn),
        gap(weighed.rest.across, drift.turn)
      ),
      still: gap(weighed.still?.distance, shift.distance),
      stilled: gap(weighed.still?.turn, shift.turn),
    };
  },
  output: judge,
};

export { part };
