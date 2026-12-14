import type { Preset } from './preset';

const A = { q: 0, r: 0 };
const B = { q: 1, r: 0 };

const SEVERAL_PALLETS = {
  id: '33a7dd70-45da-4ad5-8608-8f54b2d330f8' as const,
  stations: [
    { hex: A, arm: 'arm-a' },
    { hex: B, arm: 'arm-b' },
  ],
  belts: [{ id: 'belt-1', cells: [A, B] }],
  pallets: [
    { at: { parent: A, slot: 0 }, to: B, count: 2 },
    { at: { parent: A, slot: 3 }, to: B, count: 10 },
    { at: { parent: A, slot: 4 }, to: B, count: 2 },
  ],
  obstacles: [],
} satisfies Preset;

export { SEVERAL_PALLETS };
