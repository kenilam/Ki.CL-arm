import type { Solids } from 'arm/protocol';
import * as physics from 'arm/physics';

const FILE = '/scene.xml';

type Built = {
  solids: Solids;
  spares?: number;
  walkers?: number;
  pool?: number;
};

const fresh = ({ solids, spares = 0, walkers = 0, pool }: Built) => {
  return physics.build({ solids, from: null, spares, walkers, pool });
};

const scene = (built: Built) => {
  const world = fresh(built);
  const { mujoco } = physics;

  mujoco.mj_saveLastXML(FILE, world.model);

  const xml = new TextDecoder().decode(mujoco.FS.readFile(FILE));

  mujoco.FS.unlink(FILE);

  return { world, xml, qpos: Array.from<number>(world.data.qpos) };
};

export { fresh, scene };
export type { Built };
