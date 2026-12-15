import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import { EDGES } from './edges';

const onBuffer = ({ at }: { at: Point }) => {
  return (
    at.x > EDGES.x[0] &&
    at.x < EDGES.x[1] &&
    at.z > EDGES.z[0] &&
    at.z < EDGES.z[1]
  );
};

export { onBuffer };
