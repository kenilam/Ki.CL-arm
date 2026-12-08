import type { Target } from 'arm/hub/board';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

/** Moves pallets together, all of them or none (D113). */
const create = (hub: Hub) => {
  return {
    move: (
      moves: {
        from: string;
        target: Omit<Target, 'claimed' | 'leaving' | 'version'>;
      }[]
    ) => {
      return targets.move(hub, moves);
    },
  };
};

export { create };
