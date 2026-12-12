import type { Walker } from 'arm/walker/types';

const advance = ({
  walker,
  distance,
}: {
  walker: Walker;
  distance: number;
}) => {
  let left = distance;

  while (left > 0 && walker.path.length) {
    const [to] = walker.path;
    const [dx, dz] = [to.x - walker.at.x, to.z - walker.at.z];
    const length = Math.hypot(dx, dz);

    if (length > 0) {
      walker.heading = Math.atan2(dx, dz);
    }

    if (length <= left) {
      walker.at = to;
      walker.path = walker.path.slice(1);
      left -= length;
      continue;
    }

    walker.at = {
      x: walker.at.x + (dx * left) / length,
      z: walker.at.z + (dz * left) / length,
    };
    left = 0;
  }

  walker.moving = true;
};

export { advance };
