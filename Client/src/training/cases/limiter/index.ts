import * as arm from 'arm/model/arm';
import { limit, stages } from 'arm/policy';
import { noise } from 'arm/training/cases/noise';
import type { Part } from 'arm/training/cases/types';
import { CASES } from 'arm/training/constants';

import { MOVE, SECONDS } from './constants';
import { edges } from './edges';
import { off } from './off';

/** The limiter's cases (D273): from each sample, the rules arm's move that tick over each joint's top move plus noise as the policy's numbers, its target and change in the last tick as the last ones, the measured angles, and on a share of them the pad held to its speed after a stop (D278), and from the edges. */
const part: Part<Parameters<typeof limit>[0], ReturnType<typeof limit>> = {
  count: CASES.count,
  candidates: (samples) => {
    return [
      ...samples.map(({ reading, drive, next }) => {
        const [from, to] = [drive.joints, next.joints].map(arm.values);

        return {
          name: 'sampled',
          input: {
            action: MOVE.map((move, index) => {
              return Math.min(
                Math.max(
                  (to[index] - from[index]) / move + noise(CASES.noise),
                  -1
                ),
                1
              );
            }),
            target: from,
            change: arm.values(drive.velocity).map((speed) => {
              return speed * SECONDS;
            }),
            joints: reading.joints,
            slow: Math.random() < CASES.slow,
          },
        };
      }),
      ...edges(),
    ];
  },
  bars: (input) => {
    const { asked, allowed, accelerated, room, travel, top, sent, band } =
      stages(input);

    return {
      accel: off(asked, allowed),
      brake: off(accelerated, room),
      pad: Math.abs(travel - top),
      band: off(sent, band),
    };
  },
  output: limit,
};

export { part };
