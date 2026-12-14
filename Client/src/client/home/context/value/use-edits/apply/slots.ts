import { type Child, childCentre, childIndex } from 'arm/grid/child';
import { index, SIDES } from 'arm/grid/hex';
import { destination } from 'arm/grid/layout';
import * as room from 'arm/hub/room';

import { before } from './before';

import { open } from './open';
import type { Known } from './types';

type Floor = Pick<
  Known,
  'arms' | 'lines' | 'obstacles' | 'stations' | 'structure' | 'targets'
>;

// The stations that load pallets: staying, and not an arm at a belt's end (D87).
const loading = ({
  stations,
  structure,
}: Pick<Floor, 'stations' | 'structure'>) => {
  return stations.filter(({ hex, layout }) => {
    return (
      !structure.leaving.cells.has(index(hex)) &&
      !layout.belts.some(({ end }) => {
        return end;
      })
    );
  });
};

// The free slots a pallet can stand on (D117), clear of every obstacle (D166), each bound where its station's arm sends its cases. A pallet is checked by its own outline, since its pile stays on it.
const slots = (floor: Floor) => {
  const { stations, structure, targets } = floor;
  const was = before(floor);
  const clear = (at: Child) => {
    return !room.overlapped(was, {
      ...was,
      targets: [...was.targets, { id: childIndex(at), at, cases: [] }],
    });
  };

  return loading({ stations, structure }).flatMap((station) => {
    return SIDES.filter((side) => {
      return (
        open({ side, station, stations, targets }) &&
        clear({ parent: station.hex, slot: side })
      );
    }).map((side) => {
      const at = { parent: station.hex, slot: side };

      return {
        at,
        centre: childCentre(at),
        to: destination({ ...station.layout, hex: station.hex }),
      };
    });
  });
};

export { loading, slots };
