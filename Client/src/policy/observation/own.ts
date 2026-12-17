import { JOINTS } from 'arm/policy/joints';
import { NUMBERS } from 'arm/policy/numbers';
import { link } from 'arm/policy/vectors';
import type { Point } from 'arm/protocol';

import { heading, turned } from './heading';
import type { Given } from './types';

/** A place over the pad's highest reach hand down (D299). */
const placed = ({ x, y, z }: Point) => {
  const { place } = NUMBERS.observation;

  return [x / place, y / place, z / place];
};

/**
 * The arm's own state (D268), 25 numbers for the `arm` model: each limited
 * joint's angle over its limits to −1..1 and each continuous one as a sine
 * and cosine, the speeds over their top speeds, the pad's place and its
 * facing (D298), the vacuum, whether it holds a case, and the last action,
 * each joint's change over its top move and the vacuum number.
 */
const own = ({ reading, last }: Pick<Given, 'reading' | 'last'>) => {
  return [
    ...JOINTS.flatMap(({ lower, upper }, index) => {
      const angle = reading.joints[index];

      return Number.isFinite(lower)
        ? [(2 * (angle - lower)) / (upper - lower) - 1]
        : [Math.sin(angle), Math.cos(angle)];
    }),
    ...JOINTS.map(({ velocity }, index) => {
      return reading.speeds[index] / velocity;
    }),
    ...placed(reading.pad.at),
    ...turned(heading(link(reading.pad.quaternion, NUMBERS.tool.across))),
    reading.vacuum,
    Number(reading.holding !== null),
    ...JOINTS.map(({ move }, index) => {
      return last.change[index] / move;
    }),
    last.vacuum,
  ];
};

export { own, placed };
