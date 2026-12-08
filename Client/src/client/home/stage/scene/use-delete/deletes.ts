import type { useHomeContext } from 'arm/client/home/context';

type Floor = Pick<
  ReturnType<typeof useHomeContext>,
  'lines' | 'stations' | 'targets'
>;

// The change each card's delete button makes, for whichever of a station's arm, a pallet or a belt `id` is.
const DELETES = [
  ({ stations }: Floor, id: string) => {
    const found = stations.find(({ arm }) => {
      return arm === id;
    });

    return found ? ({ type: 'delete-station', hex: found.hex } as const) : null;
  },
  ({ targets }: Floor, id: string) => {
    const found = targets.some((target) => {
      return target.id === id;
    });

    return found ? ({ type: 'delete-pallet', id } as const) : null;
  },
  ({ lines }: Floor, id: string) => {
    const found = lines.some((line) => {
      return line.id === id;
    });

    return found ? ({ type: 'delete-belt', id } as const) : null;
  },
];

export { DELETES };
