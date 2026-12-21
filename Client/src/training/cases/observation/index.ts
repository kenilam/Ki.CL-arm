import * as arm from 'arm/model/arm';
import { axes, flat, NUMBERS, observe } from 'arm/policy';
import { SECONDS } from 'arm/policy/joints';
import type { Given } from 'arm/policy/observation';
import { link } from 'arm/policy/vectors';
import type { Part } from 'arm/training/cases/types';
import { CASES } from 'arm/training/constants';

import { edges } from './edges';

/** The most the rules arm's vacuum changes in 32 ms, which the policy's number is a share of (D278). */
const DRAW = NUMBERS.tool.draw * SECONDS;

/** How far a direction laid flat is from having a heading (D298). */
const off = (direction: Parameters<typeof flat>[0]) => {
  return Math.abs(flat(direction) - NUMBERS.observation.flat);
};

/** The observation's cases (D268, D278): from each sample, the arm's record and goal as the rules arm had them, the slow cap on in a share of them (D368), and as the last action its servo's change in the last tick and its change in draw over the most it can draw, and from the edges. Its bars are where the pad's across direction and the goal case's x axis, laid flat, start to have a heading. */
const part: Part<Given, ReturnType<typeof observe>> = {
  count: CASES.count,
  candidates: (samples) => {
    return [
      ...samples.map(({ reading, goal, drive }) => {
        return {
          name: 'sampled',
          input: {
            reading: {
              joints: reading.joints,
              speeds: reading.speeds,
              pad: reading.pad,
              vacuum: reading.vacuum,
              holding: reading.holding,
              goal: reading.goal,
            },
            goal: { stage: goal.stage, spot: goal.spot },
            slow: Math.random() < CASES.slow,
            last: {
              change: arm.values(drive.velocity).map((speed) => {
                return speed * SECONDS;
              }),
              vacuum: Math.min(
                Math.max((drive.velocity.grip * SECONDS) / DRAW, -1),
                1
              ),
            },
          },
        };
      }),
      ...edges(),
    ];
  },
  bars: ({ reading: { pad, goal } }) => {
    return {
      pad: off(link(pad.quaternion, NUMBERS.tool.across)),
      case: goal ? off(axes(goal.quaternion)[0]) : Infinity,
    };
  },
  output: observe,
};

export { part };
