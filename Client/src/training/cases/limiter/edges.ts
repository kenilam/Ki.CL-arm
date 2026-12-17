import { NUMBERS } from 'arm/policy';
import { CASES } from 'arm/training/constants';

import { along } from './along';
import { SECONDS, STILL } from './constants';
import { joint } from './joint';
import { steady } from './steady';

/**
 * The cases at the limiter's edges (D269), from the rest pose: for each
 * joint its change in speed just inside and outside what its acceleration
 * allows, its last change just inside and outside the room before each of
 * its limits, and its target just inside and outside the band, and the pad
 * moving just under and over each of its top speeds.
 */
const edges = () => {
  const { pad } = CASES.edge;
  const joints = NUMBERS.joints.filter(({ type }) => {
    return type !== 'fixed';
  });
  const sides = [
    { name: 'in', by: -1 },
    { name: 'out', by: 1 },
  ];

  return [
    { name: 'still', input: steady(STILL) },
    ...joints.flatMap(({ limit }, index) => {
      return joint({ limit, index, sides });
    }),
    ...[
      { name: 'fast', slow: false, top: NUMBERS.speed.fast },
      { name: 'manual', slow: true, top: NUMBERS.speed.manual },
    ].flatMap(({ name, slow, top }) => {
      return sides.map(({ name: side, by }) => {
        return {
          name: `pad-${name}-${side}`,
          input: { ...steady(along(top * SECONDS + by * pad)), slow },
        };
      });
    }),
  ];
};

export { edges };
