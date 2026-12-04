import { floor } from './floor';

// A pallet's pile is built from its slot and count, so it isn't stored and comes back the same.
type Preset = { id: string } & Parameters<typeof floor>[0];

type Saved = Preset & { name: string };

const A = { q: 0, r: 0 };
const B = { q: 1, r: 0 };
const C = { q: 2, r: 0 };
const ACROSS = { q: 2, r: -1 };

// A belt delivers only to an arm at its end, so each preset has one there.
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

type Shipped = (typeof PRESETS)[number]['id'];

export { floor, PRESETS };
export type { Preset, Saved, Shipped };
