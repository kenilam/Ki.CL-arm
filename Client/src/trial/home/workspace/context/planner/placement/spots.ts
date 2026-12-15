import type { World } from 'arm/trial/home/workspace/context/spec';
import { cases, extent } from 'arm/trial/home/workspace/context/world';

import { before } from './before';
import { levels } from './levels';
import { onBuffer } from './on-buffer';
import { ranked } from './ranked';
import type { Spot } from './types';

const spots = (state: World, id: string, reserved: string[] = []): Spot[] => {
  const own = state.cases[id];

  if (!own) {
    return [];
  }

  const others = cases(state).filter((other) => {
    return other.id !== id;
  });
  const boxes = others.map(extent);
  const loaded = others.filter(onBuffer).map(extent);
  const search = {
    state,
    own,
    boxes,
    loaded,
    solids: [...boxes, ...state.obstacles],
    levels: levels(loaded),
    reserved,
  };

  return [false, true]
    .flatMap((turned) => {
      return ranked(search, turned);
    })
    .sort((a, b) => {
      return before(a.rank, b.rank);
    })
    .map(({ at, buries, turned }) => {
      return { at, buries, turned };
    });
};

export { spots };
