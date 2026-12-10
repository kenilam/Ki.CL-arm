import { childCentre } from 'arm/grid/child';
import { centre } from 'arm/grid/hex';
import { onLine } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';
import type { Other, Station } from 'arm/station';

/** A turn of `yaw` about the vertical. */
const about = (yaw: number) => {
  return { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) };
};

/**
 * Every case on the floor where it stands, in the floor's frame, with the
 * station whose world holds it, or none for the hub's own (D178): what each
 * station holds, where its world last said, the riders along their belts,
 * the piles on pallets no station holds, and the loose cases the hub holds.
 */
const everything = (hub: Hub): (Other & { owner: Station | null })[] => {
  const stations = [...hub.stations.values()];
  const owned = new Set(
    stations.flatMap((one) => {
      const { cases, holding } = one.snapshot();

      return [...Object.keys(cases), ...(holding ? [holding.id] : [])];
    })
  );
  const held = stations.flatMap((one) => {
    const { x, z } = centre(one.hex);

    return one.cases().map((each) => {
      return {
        ...each,
        at: { x: each.at.x + x, y: each.at.y, z: each.at.z + z },
        owner: one,
      };
    });
  });
  const riding = hub.floor.flatMap((line) => {
    return hub.riders
      .get(line.id)!
      .map(({ id, own: { size }, at, lateral, yaw }) => {
        const { x, z } = onLine(line, at, lateral);

        return {
          id,
          size,
          at: { x, y: line.height + size[1] / 2, z },
          quaternion: about(yaw),
          resting: false,
          owner: null,
        };
      });
  });
  const piled = hub.board.targets().flatMap((target) => {
    const { x, z } = childCentre(target.at);

    return target.cases
      .filter(({ id }) => {
        return !owned.has(id);
      })
      .map(({ id, size, at, yaw }) => {
        return {
          id,
          size,
          at: { x: at.x + x, y: at.y, z: at.z + z },
          quaternion: about(yaw),
          resting: true,
          owner: null,
        };
      });
  });

  const loose = [...hub.loose.values()].map(
    ({ own: { id, size, at, yaw } }) => {
      return {
        id,
        size,
        at,
        quaternion: about(yaw),
        resting: true,
        owner: null,
      };
    }
  );

  return [...held, ...riding, ...piled, ...loose];
};

export { everything };
