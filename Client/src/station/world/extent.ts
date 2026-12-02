import type { Case, Extent } from 'arm/station/spec';

/**
 * A case's box, square to the cell. A case turned by `yaw` takes the box
 * round its turned footprint, so what stands under or beside it stays safe.
 */
const extent = ({ at, size: [w, h, d], yaw }: Case): Extent => {
  const cos = Math.abs(Math.cos(yaw));
  const sin = Math.abs(Math.sin(yaw));
  const x = (w * cos + d * sin) / 2;
  const z = (w * sin + d * cos) / 2;

  return {
    min: { x: at.x - x, y: at.y - h / 2, z: at.z - z },
    max: { x: at.x + x, y: at.y + h / 2, z: at.z + z },
  };
};

export { extent };
