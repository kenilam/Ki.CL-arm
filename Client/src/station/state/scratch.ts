import type { Box, Solids } from 'arm/protocol';
import { MARGIN } from 'arm/model/body/constants';
import * as physics from 'arm/physics';

/** The cell in MuJoCo with `solids` and the cases other worlds hold standing still (`fixed`), made for the planner to try poses in, keeping `MARGIN` clear (`physics.probe`); `from` is the one it replaces. */
const scratch = ({
  solids,
  fixed = [],
  from,
}: {
  solids: Solids;
  fixed?: Box[];
  from: physics.World | null;
}) => {
  const world = physics.build({ solids, fixed, from });

  physics.probe({ world, margin: MARGIN });

  return world;
};

export { scratch };
