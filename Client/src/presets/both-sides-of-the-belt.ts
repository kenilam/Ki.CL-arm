import type { Preset } from './preset';

const A = { q: 0, r: 0 };
const B = { q: 1, r: 0 };
const C = { q: 2, r: 0 };
const ACROSS = { q: 2, r: -1 };

const BOTH_SIDES_OF_THE_BELT = {
  id: 'e8cd1563-7827-4f35-803c-dd941f5b4c53' as const,
  stations: [
    { hex: A, arm: 'arm-a' },
    { hex: ACROSS, arm: 'arm-b' },
    { hex: C, arm: 'arm-c' },
  ],
  belts: [{ id: 'belt-1', cells: [A, B, C] }],
  pallets: [
    { at: { parent: A, slot: 3 }, to: C, count: 10 },
    { at: { parent: ACROSS, slot: 2 }, to: C, count: 4 },
  ],
  obstacles: [],
} satisfies Preset;

export { BOTH_SIDES_OF_THE_BELT };
