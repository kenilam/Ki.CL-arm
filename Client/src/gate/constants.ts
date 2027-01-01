import {
  BOTH_SIDES_OF_THE_BELT,
  BUSY_FLOOR,
  ONE_PALLET,
  type Preset,
  SEVERAL_PALLETS,
} from 'arm/presets';

/** Every shipped preset, by the name its run of the gate is asked for under. */
const FLOORS: Record<string, Preset> = {
  'one-pallet': ONE_PALLET,
  'several-pallets': SEVERAL_PALLETS,
  'both-sides-of-the-belt': BOTH_SIDES_OF_THE_BELT,
  'busy-floor': BUSY_FLOOR,
};

/** How the gate plays (D375): the seeds each preset's set of cases is drawn from, the most floor time in seconds a seed plays, and how long the rules floor has to have had nothing left to do before it ends, longer than the 3 s a refused case waits to be tried again. */
const PLAY = { seeds: [1, 2, 3, 4, 5], seconds: 600, settled: 5 };

/** How far the policy may fall short of the rules floor, as a share of its count (D375): at least so many cases done, and at most so much time a case, so many stops and so many give-ups. */
const MARGINS = { done: 0.95, pace: 1.1, stops: 1, givenUp: 1 };

export { FLOORS, MARGINS, PLAY };
