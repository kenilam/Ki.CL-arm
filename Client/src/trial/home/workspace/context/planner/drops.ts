import { CONVEYOR } from 'arm/trial/home/workspace/context/layout';
import type { Case } from 'arm/trial/home/workspace/context/spec';

const drops = (one: Case) => {
  return CONVEYOR.drops.map((z) => {
    return {
      at: { x: CONVEYOR.x, y: CONVEYOR.height + one.size[1] / 2, z },
      buries: [] as string[],
      // The belt runs along z: a case longer across x turns to lie along it.
      turned: one.size[0] > one.size[2],
    };
  });
};

export { drops };
