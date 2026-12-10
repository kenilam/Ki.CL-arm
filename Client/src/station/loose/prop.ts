import * as physics from 'arm/physics';
import type { Placement } from 'arm/protocol';
import type { Case } from 'arm/station/spec';
import { note, type Station } from 'arm/station/state';

/** A case propped on an edge keeps its own turn, inside the box round it, and stays where it is: the arm can't pick it, which the log says once (D178). */
const prop = (station: Station, own: Case, pose: Placement) => {
  const { min, max } = physics.level(pose);
  const { propped: _was, ...rest } = own;

  station.cases = {
    ...station.cases,
    [own.id]: {
      ...rest,
      at: pose.at,
      size: [max.x - min.x, max.y - min.y, max.z - min.z],
      yaw: 0,
      propped: { size: pose.size, quaternion: pose.quaternion },
    },
  };

  if (station.noted.has(own.id)) {
    return;
  }

  station.noted.add(own.id);
  note(station, 'propped', 'warning', { case: own.id });
};

export { prop };
