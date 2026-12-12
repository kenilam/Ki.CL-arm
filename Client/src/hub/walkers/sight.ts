import { index } from 'arm/grid/hex';
import * as obstacles from 'arm/hub/obstacles';
import type { Hub } from 'arm/hub/state';
import { extent } from 'arm/station/world';
import type { Sight } from 'arm/walker';

/**
 * What every walker sees this tick, before the others: the floor without
 * the walkers, with the loose cases the hub holds standing on it (D178), and
 * the cells of the units standing by (D187). A case in a grip moves with its
 * arm, so the walkers meet it as they meet the arm's links.
 */
const sight = (hub: Hub): Omit<Sight, 'walkers'> => {
  const floor = obstacles.room(hub);

  return {
    room: {
      ...floor,
      stations: floor.stations.map((one) => {
        const holding = hub.stations.get(index(one.hex))?.snapshot().holding;

        return {
          ...one,
          cases: one.cases.filter(({ id }) => {
            return id !== holding?.id;
          }),
        };
      }),
      obstacles: [
        ...hub.blocks,
        ...[...hub.loose.values()].map(({ own }) => {
          return { id: own.id, ...extent(own) };
        }),
      ],
    },
    closed: new Set(
      hub.cells
        .filter(({ arm }) => {
          return hub.waiting.has(arm);
        })
        .map(({ hex }) => {
          return index(hex);
        })
    ),
  };
};

export { sight };
