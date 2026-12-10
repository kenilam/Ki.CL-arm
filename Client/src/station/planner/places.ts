import type { Belt, Layout } from 'arm/grid/layout';
import { spots } from 'arm/station/placement';
import { place } from 'arm/station/world';
import { BUFFER, type Case, type Spot, type World } from 'arm/station/spec';

import { TRIES } from './constants';
import { drops } from './drops';
import { order } from './order';
import type { Bound } from './types';

/**
 * Up to `TRIES` places a case on the pad could go: drops onto a belt, or
 * places on the buffer or the given spots. Only a case put out of the way
 * must stay out of the way; the one asked for goes where it's bound.
 */
const places = (
  layout: Layout,
  cell: World,
  own: Case,
  to: Bound,
  later: string[],
  target: string
) => {
  const back = { ...cell, cases: { ...cell.cases, [own.id]: own } };
  const clear = (spot: Spot) => {
    return !order(place(back, own.id, spot.at, spot.facing), target).includes(
      own.id
    );
  };
  const found: Spot[] = [];
  const onto =
    to === BUFFER
      ? layout.buffer
        ? [layout.buffer]
        : []
      : Array.isArray(to)
        ? to
        : null;

  for (const spot of onto
    ? spots(layout, back, own.id, later, onto)
    : drops(to as Belt, own)) {
    if (found.length === TRIES) {
      break;
    }
    if (to !== BUFFER || own.id === target || clear(spot)) {
      found.push(spot);
    }
  }

  return { onto, places: found };
};

export { places };
