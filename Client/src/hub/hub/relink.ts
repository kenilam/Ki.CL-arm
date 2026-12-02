import type { Link } from 'arm/protocol';
import * as arms from 'arm/hub/arms';
import type { Hub } from 'arm/hub/state';

/** Puts `arm` on `to` instead of the link it has now. */
const create = (hub: Hub) => {
  return {
    relink: (arm: string, to: Link) => {
      return arms.relink(hub, arm, to);
    },
  };
};

export { create };
