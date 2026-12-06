import { type Hex, index, neighbour, opposite, SIDES } from 'arm/grid/hex';
import { destination, free } from 'arm/grid/layout';

import * as pile from 'arm/client/home/context/value/pile';

import { COUNT } from './constants';
import type { Answered, Applied } from './types';

// On the first free slot, its own before those it shares with a neighbour: nothing stands there or across the edge from it.
const addPallet = ({
  change: { hex },
  edit,
  floor: { stations, structure, targets },
}: {
  change: { type: 'add-pallet'; hex: Hex };
  edit: number;
  floor: Answered;
}): Applied => {
  const key = index(hex);
  const station = stations.find((one) => {
    return index(one.hex) === key;
  });

  if (!station || structure.leaving.cells.has(key)) {
    return { reason: 'gone' };
  }

  const { shared } = station.layout;
  const slot = [
    ...SIDES.filter((side) => {
      return !shared.includes(side);
    }),
    ...shared,
  ].find((side) => {
    const across = { parent: neighbour(hex, side), slot: opposite(side) };
    const facing = stations.find((one) => {
      return index(one.hex) === index(across.parent);
    });

    return (
      free(station.layout, side) &&
      (!facing || free(facing.layout, across.slot)) &&
      ![{ parent: hex, slot: side }, across].some((place) => {
        return targets.some(({ at }) => {
          return (
            index(at.parent) === index(place.parent) && at.slot === place.slot
          );
        });
      })
    );
  });

  if (slot === undefined) {
    return { reason: 'no_slot' };
  }

  return {
    message: {
      type: 'place',
      edit,
      target: pile.pallet({
        at: { parent: hex, slot },
        to: destination({ ...station.layout, hex }),
        count: COUNT,
      }),
    },
  };
};

export { addPallet };
