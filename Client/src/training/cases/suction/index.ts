import { clearance, NUMBERS, suction } from 'arm/policy';
import type { Part } from 'arm/training/cases/types';
import { CASES } from 'arm/training/constants';

import { noise } from 'arm/training/cases/noise';
import { edges } from './edges';

type Input = Parameters<typeof suction>[0];

/** The most the rules arm's vacuum changes in 32 ms, which the policy's number is a share of (D278). */
const DRAW = NUMBERS.tool.draw * NUMBERS.steps * NUMBERS.tick;

/** Suction's cases (D274): the valve and what it does, from each sample's vacuum as the policy would send it, the rules arm's change in draw over the most it can draw in 32 ms, plus noise, or on a share of them a number drawn evenly (D288), and from the edges. */
const part: Part<Input, ReturnType<typeof suction>> = {
  count: CASES.count,
  candidates: (samples) => {
    return [
      ...samples.map(({ reading, drive, next }) => {
        const drawn = (next.joints.grip - drive.joints.grip) / DRAW;
        const vacuum =
          Math.random() < CASES.even
            ? 2 * Math.random() - 1
            : Math.min(Math.max(drawn + noise(CASES.noise), -1), 1);

        return {
          name: 'sampled',
          input: {
            vacuum,
            open: reading.vacuum > 0,
            holding: reading.holding !== null,
            pad: reading.pad,
            goal: reading.goal,
          },
        };
      }),
      ...edges(samples),
    ];
  },
  bars: (input) => {
    return {
      vacuum: Math.abs(Math.abs(input.vacuum) - NUMBERS.valve),
      clearance:
        input.goal === null
          ? Infinity
          : Math.abs(clearance({ pad: input.pad, goal: input.goal })),
    };
  },
  output: suction,
};

export { part };
