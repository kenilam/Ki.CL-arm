import type { Box, Joints } from 'arm/protocol';
import { centre } from 'arm/grid/hex';
import * as body from 'arm/model/body';

import { enclose } from './enclose';
import type { Room } from './types';

// Each arm's pose, worked out once for each set of joints it reports: a single placement check tests many boxes against the same pose.
const POSES = new WeakMap<Joints, ReturnType<typeof body.pose>>();

const poseOf = (joints: Joints) => {
  const known = POSES.get(joints);

  if (known) {
    return known;
  }

  const pose = body.pose(joints, undefined, 0);

  POSES.set(joints, pose);

  return pose;
};

/** The arms that, as they are posed now, stand in `box`: their links, wrists and grippers, each in its own cell's frame. */
const posed = <
  Station extends Pick<Room['stations'][number], 'hex' | 'joints'>,
>(
  { stations }: { stations: Station[] },
  box: Box
) => {
  return stations.filter(({ hex, joints }) => {
    if (!joints) {
      return false;
    }

    const { x, z } = centre(hex);
    const local = {
      ...box,
      min: { ...box.min, x: box.min.x - x, z: box.min.z - z },
      max: { ...box.max, x: box.max.x - x, z: box.max.z - z },
    };
    const { box: around, meet } = poseOf(joints);
    const bound = enclose(local);
    const near =
      bound.min.x < around.max.x &&
      bound.max.x > around.min.x &&
      bound.min.y < around.max.y &&
      bound.max.y > around.min.y &&
      bound.min.z < around.max.z &&
      bound.max.z > around.min.z;

    return near && meet(local);
  });
};

export { posed };
