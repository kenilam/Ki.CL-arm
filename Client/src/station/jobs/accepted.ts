import * as physics from 'arm/physics';
import { meeting } from 'arm/station/motion';
import { known, type Station } from 'arm/station/state';

/** Whether the planner takes the arm's pose as it stands, with its load: clear of its margin round everything it knows of, as any pose of a plan is (D176). */
const accepted = (station: Station) => {
  const { telemetry, holding, scratch } = station;

  if (!telemetry) {
    return false;
  }

  const cases = Object.values(station.cases);

  physics.arrange({ world: scratch, cases });

  const { blocked, obstacles } = meeting({
    joints: telemetry.joints,
    carried: holding
      ? {
          id: holding.id,
          yaw: 0,
          offset: { x: 0, y: -holding.size[1] / 2, z: 0 },
          size: holding.size,
        }
      : undefined,
    surroundings: { scratch, obstacles: known(station), cases },
    contact: station.touching,
  });

  return !blocked && !obstacles.length;
};

export { accepted };
