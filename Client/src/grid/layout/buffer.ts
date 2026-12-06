import type { Side } from 'arm/grid/hex';

import { slot } from './slot';
import type { Belt } from './types';
import { under } from './under';

const buffer = ({
  belts,
  shared,
  taken = [],
}: {
  belts: Belt[];
  shared: Side[];
  taken?: Side[];
}) => {
  const clear = ([5, 4, 3, 2, 1, 0] as Side[]).filter((side) => {
    return (
      !taken.includes(side) &&
      !belts.some((belt) => {
        return under(belt, side);
      })
    );
  });
  const side =
    clear.find((one) => {
      return !shared.includes(one);
    }) ?? clear[0];

  return side === undefined ? null : slot(side);
};

export { buffer };
