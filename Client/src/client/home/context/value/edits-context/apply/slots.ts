import { childCentre } from 'arm/grid/child';
import { index, SIDES } from 'arm/grid/hex';
import { destination } from 'arm/grid/layout';

import { open } from './open';
import type { Answered } from './types';

type Floor = Pick<Answered, 'stations' | 'structure' | 'targets'>;

// The stations that load pallets: staying, and not an arm at a belt's end (D87).
const loading = ({ stations, structure }: Omit<Floor, 'targets'>) => {
  return stations.filter(({ hex, layout }) => {
    return (
      !structure.leaving.cells.has(index(hex)) &&
      !layout.belts.some(({ end }) => {
        return end;
      })
    );
  });
};

// The free slots a pallet can stand on (D117), each bound where its station's arm sends its cases.
const slots = ({ stations, structure, targets }: Floor) => {
  return loading({ stations, structure }).flatMap((station) => {
    return SIDES.filter((side) => {
      return open({ side, station, stations, targets });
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
