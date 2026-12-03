import type { Box } from 'arm/protocol';
import { centre } from 'arm/grid/hex';
import * as body from 'arm/model/body';

import type { Room } from './types';

/** Whether any arm, as it is posed now, stands in `box`: its links, wrist and gripper, in its own cell's frame. */
const posed = ({ stations }: Room, box: Box) => {
  return stations.some(({ hex, joints }) => {
    if (!joints) {
      return false;
    }

    const { x, z } = centre(hex);
    const local = {
      ...box,
      min: { ...box.min, x: box.min.x - x, z: box.min.z - z },
      max: { ...box.max, x: box.max.x - x, z: box.max.z - z },
    };

    return body.hitting(joints, undefined, [local], 0).length > 0;
  });
};

export { posed };
