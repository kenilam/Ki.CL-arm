import type { Answered } from './apply';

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
};

export { UNANSWERED };
