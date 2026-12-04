import type { Preset } from './types';

const A = { q: 0, r: 0 };
const B = { q: 1, r: 0 };
const C = { q: 2, r: 0 };
const ACROSS = { q: 2, r: -1 };

// The presets that come with the page. A belt delivers only to an arm at its end, so each has one there to take the cases off.
const PRESETS = [
  {
    id: 'one-pallet' as const,
    stations: [
      { hex: A, arm: 'arm-a' },
      { hex: B, arm: 'arm-b' },
    ],
    belts: [{ id: 'belt-1', cells: [A, B] }],
    pallets: [{ at: { parent: A, slot: 3 }, to: B, count: 12 }],
    obstacles: [],
  },
  {
    id: 'several-pallets' as const,
    stations: [
      { hex: A, arm: 'arm-a' },
      { hex: B, arm: 'arm-b' },
    ],
    belts: [{ id: 'belt-1', cells: [A, B] }],
    pallets: [
      { at: { parent: A, slot: 0 }, to: B, count: 8 },
      { at: { parent: A, slot: 3 }, to: B, count: 12 },
      { at: { parent: A, slot: 4 }, to: B, count: 6 },
    ],
    obstacles: [],
  },
  {
    id: 'both-sides' as const,
    stations: [
      { hex: A, arm: 'arm-a' },
      { hex: ACROSS, arm: 'arm-b' },
      { hex: C, arm: 'arm-c' },
    ],
    belts: [{ id: 'belt-1', cells: [A, B, C] }],
    pallets: [
      { at: { parent: A, slot: 3 }, to: C, count: 12 },
      { at: { parent: ACROSS, slot: 2 }, to: C, count: 4 },
    ],
    obstacles: [],
  },
] satisfies Preset[];

// The ids of the presets that come with the page, which name them in the words.
type Shipped = (typeof PRESETS)[number]['id'];

export { PRESETS };
export type { Shipped };
export { floor } from './floor';
export type { Preset, Saved } from './types';
