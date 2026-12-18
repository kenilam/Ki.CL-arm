import { BUSY_FLOOR, type Preset } from 'arm/presets';
import type { Obstacle } from 'arm/protocol';
import { RECIPES } from 'arm/training/constants';

const ARM = 'arm-a';

const CONES = [
  { x: 0.54, z: -2.03 },
  { x: 1.61, z: -1.45 },
  { x: -1.97, z: 0.72 },
];

const PLACED: Obstacle[] = [
  {
    id: 'post',
    shape: 'post',
    min: { x: -2.17, y: 0, z: -0.82 },
    max: { x: -1.97, y: 2, z: -0.62 },
  },
  {
    id: 'wall',
    shape: 'wall',
    min: { x: -2.49, y: 0, z: -1.48 },
    max: { x: -0.49, y: 1.2, z: -1.33 },
  },
  ...RECIPES.obstacles.cone.sizes.map(({ radius, height }, index) => {
    const { x, z } = CONES[index];

    return {
      id: `cone-${index}`,
      shape: 'cone' as const,
      min: { x: x - radius, y: 0, z: z - radius },
      max: { x: x + radius, y: height, z: z + radius },
    };
  }),
];

const FLOOR: Preset = {
  ...BUSY_FLOOR,
  id: 'reference',
  obstacles: [...BUSY_FLOOR.obstacles, ...PLACED],
};

export { ARM, FLOOR };
