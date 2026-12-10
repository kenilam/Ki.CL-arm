import type { Placement } from 'arm/protocol';
import * as physics from 'arm/physics';
import { SHIFT } from 'arm/physics/constants';

/** The world's cases that moved or turned past `SHIFT` since `said` last had them, or that it doesn't have yet, written into `said`; a case gone from the world is forgotten. */
const moved = ({
  world,
  said,
}: {
  world: physics.World;
  said: Map<string, Placement>;
}) => {
  const now = physics.placements(world);
  const ids = new Set(
    now.map(({ id }) => {
      return id;
    })
  );

  [...said.keys()].forEach((id) => {
    if (!ids.has(id)) {
      said.delete(id);
    }
  });

  return now.filter((one) => {
    const before = said.get(one.id);
    const { x, y, z, w } = one.quaternion;
    const shifted =
      !before ||
      Math.hypot(
        one.at.x - before.at.x,
        one.at.y - before.at.y,
        one.at.z - before.at.z
      ) > SHIFT.distance ||
      2 *
        Math.acos(
          Math.min(
            1,
            Math.abs(
              x * before.quaternion.x +
                y * before.quaternion.y +
                z * before.quaternion.z +
                w * before.quaternion.w
            )
          )
        ) >
        SHIFT.turn;

    if (shifted) {
      said.set(one.id, one);
    }

    return shifted;
  });
};

export { moved };
