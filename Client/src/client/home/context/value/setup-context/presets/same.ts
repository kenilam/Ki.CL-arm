import { childIndex } from 'arm/grid/child';
import { index } from 'arm/grid/hex';

import type { floor } from './floor';

type Setup = Parameters<typeof floor>[0];

const listed = (values: string[]) => {
  return values.toSorted().join(';');
};

const described = ({ belts, obstacles, pallets, stations }: Setup) => {
  return [
    listed(
      stations.map(({ hex }) => {
        return index(hex);
      })
    ),
    listed(
      belts.map(({ cells }) => {
        return cells.map(index).join(' ');
      })
    ),
    listed(
      pallets.map(({ at, count, to }) => {
        return [childIndex(at), index(to), count].join(' ');
      })
    ),
    listed(
      obstacles.map(({ max, min, yaw = 0 }) => {
        return [min.x, min.y, min.z, max.x, max.y, max.z, yaw].join(' ');
      })
    ),
  ].join('|');
};

// Two setups are the same when they hold the same things at the same places, each pallet with the count it was set to; ids and the order things were added in don't count (D119).
const same = (a: Setup, b: Setup) => {
  return described(a) === described(b);
};

export { same };
