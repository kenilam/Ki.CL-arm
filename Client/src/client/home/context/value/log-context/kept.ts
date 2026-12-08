import type { Line } from './types';

// Each arm keeps its newest lines only (D139).
const KEPT = 500;

const kept = (lines: Line[]) => {
  const counted = new Map<string, number>();

  return lines.filter(({ arm }) => {
    const count = (counted.get(arm) ?? 0) + 1;

    counted.set(arm, count);

    return count <= KEPT;
  });
};

export { kept };
