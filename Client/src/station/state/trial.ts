import type { Solids } from 'arm/protocol';
import * as physics from 'arm/physics';

/** The cell in MuJoCo with `solids`, made for the planner to try set-down spots in, with the arm left out (`physics.withdraw`); `from` is the one it replaces. */
const trial = ({
  solids,
  from,
}: {
  solids: Solids;
  from: physics.World | null;
}) => {
  const world = physics.build({ solids, from });

  physics.withdraw({ world });

  return world;
};

export { trial };
