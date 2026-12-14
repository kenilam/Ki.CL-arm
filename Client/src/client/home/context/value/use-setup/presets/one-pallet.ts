import type { Preset } from './preset';

const A = { q: 0, r: 0 };
const B = { q: 1, r: 0 };

const ONE_PALLET = {
  id: 'dc5a1a99-385c-451e-964f-f6859c2a3ed8' as const,
  stations: [
    { hex: A, arm: 'arm-a' },
    { hex: B, arm: 'arm-b' },
  ],
  belts: [{ id: 'belt-1', cells: [A, B] }],
  pallets: [{ at: { parent: A, slot: 3 }, to: B, count: 10 }],
  obstacles: [],
} satisfies Preset;

export { ONE_PALLET };
