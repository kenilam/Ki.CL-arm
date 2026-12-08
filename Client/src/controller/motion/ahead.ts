import type { Instruction } from 'arm/protocol';

import { distance } from './distance';

/** How far a swing goes on past instruction `step` through the swings after it, before the pad stands still. */
const ahead = (instructions: Instruction[], step: number) => {
  let total = 0;

  for (let at = step; at + 1 < instructions.length; at += 1) {
    const now = instructions[at];
    const next = instructions[at + 1];

    if (
      now.do !== 'move' ||
      next.do !== 'move' ||
      now.ease !== 'swing' ||
      next.ease !== 'swing'
    ) {
      break;
    }

    total += distance(now.to.at, next.to.at);
  }

  return total;
};

export { ahead };
