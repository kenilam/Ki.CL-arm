import type { Joints } from 'arm/protocol';

/** The pad's heading on the floor plan, the way `rotation.y` turns. */
const bearing = ({ yaw, roll }: Joints) => {
  return yaw + roll;
};

export { bearing };
