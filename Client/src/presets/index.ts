import { BOTH_SIDES_OF_THE_BELT } from './both-sides-of-the-belt';
import { BUSY_FLOOR } from './busy-floor';
import { floor } from './floor';
import { ONE_PALLET } from './one-pallet';
import { randomSet } from './random-set';
import { SEVERAL_PALLETS } from './several-pallets';

// A belt delivers only to an arm at its end, so each preset has one there.
const PRESETS = [
  ONE_PALLET,
  SEVERAL_PALLETS,
  BOTH_SIDES_OF_THE_BELT,
  BUSY_FLOOR,
];

type Shipped = (typeof PRESETS)[number]['id'];

export {
  BOTH_SIDES_OF_THE_BELT,
  BUSY_FLOOR,
  floor,
  ONE_PALLET,
  PRESETS,
  randomSet,
  SEVERAL_PALLETS,
};
export type { Preset } from './preset';
export type { Shipped };
