import type { Room } from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';

/** The floor as the hub has it, for checking where an obstacle may stand. */
const room = (hub: Hub): Room => {
  return {
    stations: [...hub.stations.values()].map((one) => {
      const { cases, outbound } = one.snapshot();

      return {
        hex: one.hex,
        layout: one.layout,
        cases: Object.values(cases),
        outbound,
      };
    }),
    lines: hub.floor,
    targets: hub.board.targets(),
    obstacles: hub.blocks,
  };
};

export { room };
