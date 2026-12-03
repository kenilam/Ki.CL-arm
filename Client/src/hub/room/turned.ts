import type { Box } from 'arm/protocol';

/** `box` a quarter turn about its centre: obstacles stand square to the floor, so its width and depth swap. */
const turned = (box: Box): Box => {
  const x = (box.min.x + box.max.x) / 2;
  const z = (box.min.z + box.max.z) / 2;
  const half = {
    x: (box.max.z - box.min.z) / 2,
    z: (box.max.x - box.min.x) / 2,
  };

  return {
    ...box,
    min: { ...box.min, x: x - half.x, z: z - half.z },
    max: { ...box.max, x: x + half.x, z: z + half.z },
  };
};

export { turned };
