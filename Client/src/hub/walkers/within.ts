import type { Walking } from 'arm/protocol';
import { centre, type Hex } from 'arm/grid/hex';
import * as obstacles from 'arm/hub/obstacles';
import type { Hub } from 'arm/hub/state';
import * as walker from 'arm/walker';

/**
 * The walkers within reach of the arm at `hex`, in its frame, each with the
 * velocity its world carries it along through the tick, where the hub's
 * step takes it after (D188). One that won't move this tick, paused, held
 * or dragged, stands.
 */
const within = (hub: Hub, hex: Hex): Walking[] => {
  const { x, z } = centre(hex);
  const moving = hub.playing && !hub.held;

  return [...hub.walkers.values()]
    .filter((one) => {
      return obstacles.near(hex, [walker.body(one)]);
    })
    .map(({ id, at, height, heading, moving: walking }) => {
      const speed = moving && walking && id !== hub.dragging ? walker.SPEED : 0;

      return {
        id,
        at: { x: at.x - x, z: at.z - z },
        height,
        velocity: {
          x: speed * Math.sin(heading),
          z: speed * Math.cos(heading),
        },
      };
    });
};

export { within };
