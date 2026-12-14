import type { Line } from './types';

// Each arm keeps its newest lines only, and the floor its own (D139, D160).
const KEPT = 500;

const kept = (lines: Line[]) => {
  const counted = new Map<Line['arm'], number>();

  return lines.filter(({ arm }) => {
    const count = (counted.get(arm) ?? 0) + 1;

    counted.set(arm, count);

    return count <= KEPT;
  });
};

export { kept };
