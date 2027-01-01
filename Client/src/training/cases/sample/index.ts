import { floor, PRESETS, randomSet } from 'arm/presets';

import { SAMPLE } from 'arm/training/constants';

import { play } from './play';

/** Records of rules arms at work on every shipped preset, each built `SAMPLE.builds` times with a random set of its cases queued, as the page queues one (D283). */
const sample = () => {
  return PRESETS.flatMap((preset) => {
    return Array.from({ length: SAMPLE.builds }, () => {
      return play({
        floor: floor({ preset, pick: randomSet(Math.random) }),
        ...SAMPLE,
      });
    }).flat();
  });
};

export { sample };
export type { Sample } from './types';
