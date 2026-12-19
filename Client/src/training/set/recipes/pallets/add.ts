import * as edits from 'arm/edits';
import { childIndex } from 'arm/grid/child';
import { type Hex, index, SIDES } from 'arm/grid/hex';
import * as pile from 'arm/pile';

import { known } from 'arm/training/set/recipes/known';
import type { Recipe, Step } from 'arm/training/set/recipes/types';

const FAR = [1000, 9999] as const;

const add = ({
  made,
  draw,
  hex,
}: Pick<Step, 'made' | 'draw'> & { hex: Hex }): Recipe | null => {
  const floor = known(made);
  const free = edits.slots(floor).filter(({ at }) => {
    return index(at.parent) === index(hex);
  });

  if (!free.length) {
    return null;
  }

  const { at } = draw.pick(free);
  const applied = edits.apply({
    change: { type: 'add-pallet', at },
    edit: 0,
    floor,
  });

  if ('reason' in applied || applied.message.type !== 'place') {
    return null;
  }

  const seed = childIndex({
    parent: { q: draw.whole(FAR), r: draw.whole(FAR) },
    slot: draw.pick(SIDES),
  });
  const count = draw.whole([1, pile.capacity({ id: childIndex(at), seed })]);

  return {
    ...made,
    pallets: [
      ...made.pallets,
      { at, to: applied.message.target.to, count, seed },
    ],
  };
};

export { add };
