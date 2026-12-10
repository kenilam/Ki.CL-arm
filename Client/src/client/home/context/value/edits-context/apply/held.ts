import { index, neighbour, opposite, SIDES } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import type { Known } from './types';

// The slots something stands on at a station, as the station counts them (D168): a pallet on the slot or across the edge from it, a pallet the arm has set out, or a case it last reported there.
const held = ({
  arms,
  station: {
    arm,
    hex,
    layout: { belts },
  },
  targets,
}: Pick<Known, 'arms' | 'targets'> & {
  station: Pick<Known['stations'][number], 'arm' | 'hex' | 'layout'>;
}) => {
  const carried = arms.get(arm);

  return layout.held({
    belts,
    cases: carried?.cases ?? [],
    outbound: carried?.outbound ?? [],
    pallets: SIDES.filter((side) => {
      const places = [
        { parent: hex, slot: side },
        { parent: neighbour(hex, side), slot: opposite(side) },
      ];

      return targets.some(({ at }) => {
        return places.some(({ parent, slot }) => {
          return index(at.parent) === index(parent) && at.slot === slot;
        });
      });
    }),
  });
};

export { held };
