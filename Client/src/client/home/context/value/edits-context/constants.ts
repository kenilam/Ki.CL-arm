import type { Answered, Change } from './apply';

// The floor before the hub's first answer: nothing on it.
const UNANSWERED: Answered = {
  lines: [],
  stations: [],
  structure: {
    cells: [],
    lines: [],
    leaving: { cells: new Set(), lines: new Set() },
  },
  targets: [],
  obstacles: [],
};

// The changes made from a control that flashes red when they're refused, as an obstacle's turn does (D116), or by a drag that springs back and flashes on the floor (D121); every other refusal goes to the bell.
const FLASHED: Change['type'][] = [
  'length-belt',
  'move-pallet',
  'relocate',
  'turn-belt',
];

export { FLASHED, UNANSWERED };
