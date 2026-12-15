import type { Outbound } from 'arm/hub';

import * as corners from 'arm/scene/fit/corners';

type Props = Pick<Extract<Outbound, { type: 'layouts' }>, 'lines' | 'stations'>;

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
