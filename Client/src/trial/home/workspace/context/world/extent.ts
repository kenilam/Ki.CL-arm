import type { Case, Extent } from 'arm/trial/home/workspace/context/spec';

const extent = ({ at, size: [w, h, d] }: Case): Extent => {
  return {
    min: { x: at.x - w / 2, y: at.y - h / 2, z: at.z - d / 2 },
    max: { x: at.x + w / 2, y: at.y + h / 2, z: at.z + d / 2 },
  };
};

export { extent };
