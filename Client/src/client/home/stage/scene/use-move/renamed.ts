import { childIndex } from 'arm/grid/child';
import { index } from 'arm/grid/hex';
import * as structures from 'arm/hub/structure';

import type { useSceneContext } from 'arm/client/home/stage/scene/context';

import type { Landing } from './movers';

// What the selected pallet is called once a move is taken: its new slot's id, whether it moved alone or with its arm's unit, whose pallets keep their sides (D121, D125).
const renamed = ({
  change,
  floor,
  selected,
}: {
  change: Landing['change'];
  floor: ReturnType<typeof useSceneContext>['answered'];
  selected: string | null;
}) => {
  const target = floor.targets.find(({ id }) => {
    return id === selected;
  });

  if (!target) {
    return null;
  }

  if (change.type === 'move-pallet') {
    return change.id === target.id ? childIndex(change.at) : null;
  }

  const landed = structures.landing(
    { ...floor.structure, floor: floor.lines },
    change
  );
  const parent =
    'reason' in landed ? undefined : landed.hexes.get(index(target.at.parent));

  return parent ? childIndex({ parent, slot: target.at.slot }) : null;
};

export { renamed };
