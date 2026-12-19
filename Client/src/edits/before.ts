import type * as room from 'arm/hub/room';

import type { Known } from './types';

// The floor as the page knows it, as the hub's own check reads it (D166).
const before = ({
  arms,
  lines,
  obstacles,
  stations,
  targets,
}: Pick<
  Known,
  'arms' | 'lines' | 'obstacles' | 'stations' | 'targets'
>): room.Floor => {
  return {
    lines,
    obstacles,
    targets,
    stations: stations.map(({ arm, hex, layout }) => {
      return {
        cases: [],
        outbound: [],
        joints: null,
        ...arms.get(arm),
        arm,
        hex,
        layout,
      };
    }),
  };
};

export { before };
