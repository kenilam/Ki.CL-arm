import { clearance } from 'arm/policy';
import type { Sample } from 'arm/training/cases/sample';

/** The sample where the pad presses most squarely on its goal's case, before it holds it. */
const pressed = (samples: Sample[]) => {
  const best = samples
    .filter(({ reading }) => {
      return reading.goal !== null && reading.holding === null;
    })
    .map(({ reading }) => {
      return {
        pad: reading.pad,
        goal: reading.goal!,
        room: clearance({ pad: reading.pad, goal: reading.goal! }),
      };
    })
    .toSorted((one, other) => {
      return other.room - one.room;
    })[0];

  if (!best || best.room < 0) {
    throw new Error('No sample has the pad pressing on its goal case');
  }

  return best;
};

export { pressed };
