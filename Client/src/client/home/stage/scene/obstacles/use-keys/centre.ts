import type { Box } from 'arm/protocol';

import { THREE } from 'arm/three';

const centre = ({ min, max }: Box) => {
  return new THREE.Vector3(
    (min.x + max.x) / 2,
    (min.y + max.y) / 2,
    (min.z + max.z) / 2
  );
};

export { centre };
