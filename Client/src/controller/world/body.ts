import type { Solids } from 'arm/protocol';

import { GROUPS } from './constants';

// MuJoCo is z up: the arm's x, y and z are its y, z and x.
/** A case as a body of its own, free to fall, its frame at its centre. */
const body = ({
  box: { min, max, yaw = 0, mass },
  name,
}: {
  box: Solids['cases'][number];
  name: string;
}) => {
  const centre = [
    (min.z + max.z) / 2,
    (min.x + max.x) / 2,
    (min.y + max.y) / 2,
  ];
  const half = [(max.z - min.z) / 2, (max.x - min.x) / 2, (max.y - min.y) / 2];

  return `<body name="${name}" pos="${centre.join(' ')}" euler="0 0 ${yaw}"><freejoint/><geom type="box" group="${GROUPS.standing}" size="${half.join(' ')}" mass="${mass}"/></body>`;
};

export { body };
