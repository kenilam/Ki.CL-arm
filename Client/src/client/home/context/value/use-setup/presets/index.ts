import { BOTH_SIDES_OF_THE_BELT } from './both-sides-of-the-belt';
import { BUSY_FLOOR } from './busy-floor';
import { floor } from './floor';
import { ONE_PALLET } from './one-pallet';
import { SEVERAL_PALLETS } from './several-pallets';

// A belt delivers only to an arm at its end, so each preset has one there.
const PRESETS = [
  ONE_PALLET,
  SEVERAL_PALLETS,
  BOTH_SIDES_OF_THE_BELT,
  BUSY_FLOOR,
];

type Shipped = (typeof PRESETS)[number]['id'];

export { floor, PRESETS };
export { same } from './same';
export type { Preset, Saved } from './preset';
export type { Shipped };
