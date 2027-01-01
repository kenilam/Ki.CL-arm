import type { Joints } from 'arm/protocol';
import * as servo from 'arm/controller/servo';
import { bearing, forward } from 'arm/model/kinematics';
import * as physics from 'arm/physics';

import type { Arm, Saved } from './types';

/**
 * The controller a copy gave, its world left out, taken over at `joints`,
 * where the arm's newest telemetry had it (D207, D209): held as a
 * protective stop leaves it, its move dropped, saying why once it ticks.
 * Its world has only the case the pad holds, gripped where it hung as the
 * copy was taken and carried to `joints`; the station's solids build it
 * again with the rest at once, that case's weight included.
 */
const takeover = ({
  saved,
  joints,
  network,
}: {
  saved: Saved;
  joints: Joints;
  network: Arm['network'];
}): Arm => {
  const held = saved.holding ? saved.said.get(saved.holding) : undefined;
  const half = held?.size.map((size) => {
    return size / 2;
  });
  const world = physics.build({
    solids: {
      obstacles: [],
      pallets: [],
      belts: [],
      cases:
        held && half
          ? [
              {
                id: held.id,
                mass: 1,
                min: {
                  x: held.at.x - half[0],
                  y: held.at.y - half[1],
                  z: held.at.z - half[2],
                },
                max: {
                  x: held.at.x + half[0],
                  y: held.at.y + half[1],
                  z: held.at.z + half[2],
                },
                propped: { size: held.size, quaternion: held.quaternion },
              },
            ]
          : [],
    },
    from: null,
  });

  physics.place({ world, joints: saved.drive.joints });

  if (held) {
    physics.grip({ world, id: held.id });
  }

  physics.place({ world, joints });

  return {
    ...saved,
    world,
    network,
    state: 'held',
    cause: 'takeover',
    stopping: ['takeover'],
    plan: null,
    pending: null,
    segment: null,
    following: null,
    drive: servo.rest(joints),
    goal: joints,
    setpoint: { at: forward(joints), facing: bearing(joints) },
  };
};

export { takeover };
