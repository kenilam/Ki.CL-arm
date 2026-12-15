import { childIndex } from 'arm/grid/child';
import { index } from 'arm/grid/hex';

import type { floor } from 'arm/presets';

type Setup = Parameters<typeof floor>[0]['preset'];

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
      pallets.map(({ at, count, seed, to }) => {
        return [childIndex(at), index(to), count, seed].join(' ');
      })
    ),
    listed(
      obstacles.map(({ max, min, shape, yaw = 0 }) => {
        return [shape, min.x, min.y, min.z, max.x, max.y, max.z, yaw].join(' ');
      })
    ),
  ].join('|');
};

// Two setups are the same when they hold the same things at the same places, each pallet with the count it was set to and the slot its pile came from when it was moved; ids and the order things were added in don't count (D119, D155).
const same = (a: Setup, b: Setup) => {
  return described(a) === described(b);
};

export { same };
