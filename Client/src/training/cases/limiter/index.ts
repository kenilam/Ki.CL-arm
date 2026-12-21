import * as arm from 'arm/model/arm';
import { limit, stages } from 'arm/policy';
import { noise } from 'arm/training/cases/noise';
import type { Part } from 'arm/training/cases/types';
import { CASES } from 'arm/training/constants';

import { MOST, SECONDS } from './constants';
import { edges } from './edges';
import { off } from './off';

/** The limiter's cases (D273, D377): from each sample, the rules arm's change in speed that tick over each joint's acceleration cap plus noise as the policy's numbers, its target and change in the last tick as the last ones, the measured angles, and on a share of them the pad held to its speed after a stop (D278), and from the edges. */
const part: Part<Parameters<typeof limit>[0], ReturnType<typeof limit>> = {
  count: CASES.count,
  candidates: (samples) => {
    return [
      ...samples.map(({ reading, drive, next }) => {
        const [from, to] = [drive.joints, next.joints].map(arm.values);
        const change = arm.values(drive.velocity).map((speed) => {
          return speed * SECONDS;
        });

        return {
          name: 'sampled',
          input: {
            action: MOST.map((most, index) => {
              return Math.min(
                Math.max(
                  (to[index] - from[index] - change[index]) / most +
                    noise(CASES.noise),
                  -1
                ),
                1
              );
            }),
            target: from,
            change,
            joints: reading.joints,
            slow: Math.random() < CASES.slow,
          },
        };
      }),
      ...edges(),
    ];
  },
  bars: (input) => {
    const { asked, fastest, capped, room, travel, top, sent, band } =
      stages(input);

    return {
      speed: off(asked, fastest),
      brake: off(capped, room),
      pad: Math.abs(travel - top),
      band: off(sent, band),
    };
  },
  output: limit,
};

export { part };
