import { read } from 'arm/controller/world/read';
import { HOME } from 'arm/model/kinematics';
import * as physics from 'arm/physics';

/** The arm at its rest pose as a world reads it, with nothing in reach. */
const posed = () => {
  const world = physics.build({
    solids: { obstacles: [], pallets: [], belts: [], cases: [] },
    from: null,
  });

  physics.place({ world, joints: HOME });

  const reading = read({ world, vacuum: 0, goal: null });

  physics.free(world);

  return reading;
};

export { posed };
