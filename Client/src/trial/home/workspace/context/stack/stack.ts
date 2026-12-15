import type { Box } from 'arm/trial/home/workspace/context/box';
import { INCOMING } from 'arm/trial/home/workspace/context/layout';

import { one } from './one';
import type { Pile } from './types';

/**
 * The incoming stacks, `stacks` of them, each from its own seed so no two
 * are alike.
 */
const stack = (pile: Pile, stacks = 1): Box[] => {
  return INCOMING.slice(0, stacks).flatMap((position, index) => {
    return one(
      { ...pile, seed: pile.seed + index * 101 },
      position,
      index ? `${index}-` : ''
    );
  });
};

export { stack };
