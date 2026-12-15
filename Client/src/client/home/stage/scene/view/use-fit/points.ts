import type { useHomeContext } from 'arm/client/home/context';

import * as corners from 'arm/client/home/stage/scene/view/corners';

type Props = Pick<ReturnType<typeof useHomeContext>, 'lines' | 'stations'>;

// Every station's corners and every belt's, which the view fits a new floor to (D220).
const pointsOf = (floor: Props) => {
  return [
    ...floor.stations.flatMap(({ arm }) => {
      return corners.station(floor, arm) ?? [];
    }),
    ...floor.lines.flatMap(({ id }) => {
      return corners.belt(floor, id) ?? [];
    }),
  ];
};

export { pointsOf };
