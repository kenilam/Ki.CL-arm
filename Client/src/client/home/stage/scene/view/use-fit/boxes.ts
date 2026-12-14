import type { useHomeContext } from 'arm/client/home/context';

import { belt, station } from 'arm/client/home/stage/scene/view/boxes';

type Props = Pick<ReturnType<typeof useHomeContext>, 'lines' | 'stations'>;

// Every station's box and every belt's, which the view fits a new floor to (D220).
const boxesOf = (floor: Props) => {
  return [
    ...floor.stations.flatMap(({ arm }) => {
      return station(floor, arm) ?? [];
    }),
    ...floor.lines.flatMap(({ id }) => {
      return belt(floor, id) ?? [];
    }),
  ];
};

export { boxesOf };
