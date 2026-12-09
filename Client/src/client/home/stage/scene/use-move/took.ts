import { childIndex } from 'arm/grid/child';

import type { Landing } from './movers';

// What a move takes, by its id once it's taken: a pallet under its new slot's id, an arm or a belt, with its unit, under its own (D167).
const took = (change: Landing['change']) => {
  return change.type === 'move-pallet' ? childIndex(change.at) : change.id;
};

export { took };
