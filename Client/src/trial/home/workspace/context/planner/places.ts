import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { Case, World } from 'arm/trial/home/workspace/context/spec';
import { place } from 'arm/trial/home/workspace/context/world';

import { TRIES } from './constants';
import { drops } from './drops';
import { order } from './order';
import { spots } from './placement';
import type { Move } from './types';

const places = (
  cell: World,
  own: Case,
  to: Move['to'],
  later: string[],
  target: string
) => {
  const back = { ...cell, cases: { ...cell.cases, [own.id]: own } };
  const clear = (spot: { at: Point; turned: boolean }) => {
    return !order(place(back, own.id, spot.at, spot.turned), target).includes(
      own.id
    );
  };
  const found: { at: Point; turned: boolean }[] = [];

  for (const spot of to === 'belt' ? drops(own) : spots(back, own.id, later)) {
    if (found.length === TRIES) {
      break;
    }
    if (to === 'belt' || clear(spot)) {
      found.push(spot);
    }
  }

  return found;
};

export { places };
