import type { Box } from 'arm/protocol';

/** Every box that moved, came or went between `was` and `now`, at both its places. */
const changed = (was: Box[], now: Box[]) => {
  const key = ({ id, min, max, yaw }: Box) => {
    return [id, min.x, min.y, min.z, max.x, max.y, max.z, yaw ?? 0].join();
  };
  const before = new Set(was.map(key));
  const after = new Set(now.map(key));

  return [
    ...was.filter((box) => {
      return !after.has(key(box));
    }),
    ...now.filter((box) => {
      return !before.has(key(box));
    }),
  ];
};

export { changed };
