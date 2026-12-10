import type { Solids } from 'arm/protocol';
import { MARGIN } from 'arm/model/body/constants';
import * as physics from 'arm/physics';

/** The cell in MuJoCo with `solids`, made for the planner to try poses in, keeping `MARGIN` clear (`physics.probe`); `from` is the one it replaces. */
const scratch = ({
  solids,
  from,
}: {
  solids: Solids;
  from: physics.World | null;
}) => {
  const world = physics.build({ solids, from });

  physics.probe({ world, margin: MARGIN });

  return world;
};

export { scratch };
