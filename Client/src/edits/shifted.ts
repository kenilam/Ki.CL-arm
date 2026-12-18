import { index } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Cell } from 'arm/hub';

import { held } from './held';
import type { Known } from './types';

// Whether a change would lay a belt over what a station that stays holds, share a slot it holds with an arm beside it (D244), or move its buffer onto a slot something holds or off cases set aside on it: the buffer always sits where a floor rebuilt from the draft puts it, so the change is refused as the hub refuses it (D162, D168).
const shifted = ({
  floor,
  laid,
}: {
  floor: Pick<Known, 'arms' | 'stations' | 'targets'>;
  laid: { cells: Cell[]; layouts: Map<string, layout.Layout> };
}) => {
  return floor.stations.some((station) => {
    const stays = laid.cells.some(({ arm, hex }) => {
      return arm === station.arm && index(hex) === index(station.hex);
    });

    return (
      stays &&
      layout.clash({
        held: held({ ...floor, station }),
        next: laid.layouts.get(index(station.hex))!,
        now: station.layout,
      }).length > 0
    );
  });
};

export { shifted };
