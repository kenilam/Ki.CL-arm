import type { Layout, Vector } from 'arm/grid/layout';
import { cases, extent } from 'arm/station/world';
import type { Spot, World } from 'arm/station/spec';

import { before } from './before';
import { key } from './key';
import { onPallet } from './on-pallet';

/**
 * Safe places on `pallets` for case `id`, best first: the first pallet
 * before the next, on each the lowest level first, then the snuggest,
 * packed against walls and neighbours, filling from the far side. Candidates
 * stand flush against a wall or a case on each axis, turned either way, on
 * the boards or on a case's top. A place over a `reserved` case, one still
 * to be picked up, lists it in `buries` and comes after every place that
 * buries nothing.
 */
const spots = (
  layout: Layout,
  state: World,
  id: string,
  reserved: string[] = [],
  pallets: Vector[] = layout.buffer ? [layout.buffer] : []
): Spot[] => {
  const own = state.cases[id];

  if (!own) {
    return [];
  }

  const others = cases(state).filter((other) => {
    return other.id !== id;
  });
  const boxes = others.map(extent);
  const search = {
    layout,
    state,
    own,
    others,
    boxes,
    solids: [...boxes, ...state.obstacles],
    reserved,
  };
  // A spot beside a case and one against an edge often land on the same point: each place once, so the tries aren't spent on one.
  const seen = new Set<string>();

  return pallets
    .flatMap((pallet, order) => {
      return onPallet(search, pallet, order);
    })
    .sort((a, b) => {
      return before(a.rank, b.rank);
    })
    .map(({ at, buries, facing }) => {
      return { at, buries, facing };
    })
    .filter((spot) => {
      return !seen.has(key(spot)) && seen.add(key(spot));
    });
};

export { spots };
