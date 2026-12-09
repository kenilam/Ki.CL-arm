import type { Room } from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';

/** The floor as the hub has it, for checking where an obstacle may stand and what a change would put in one. */
const room = (hub: Hub): Room => {
  return {
    stations: [...hub.stations.values()].map((one) => {
      const { cases, joints, outbound } = one.snapshot();

      return {
        arm: one.id,
        hex: one.hex,
        layout: one.layout,
        cases: Object.values(cases),
        outbound,
        joints,
      };
    }),
    lines: hub.floor,
    targets: hub.board.targets(),
    obstacles: hub.blocks,
    bounds: hub.bounds,
  };
};

export { room };
