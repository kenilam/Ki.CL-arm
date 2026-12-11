import type { Solids } from 'arm/protocol';

import { GROUPS } from './constants';

// MuJoCo is z up: the arm's x, y and z are its y, z and x.
/** A case as a body of its own, free to fall, its frame at its centre; `parked`, held up with gravity off till a case is put on it. */
const body = ({
  box: { min, max, yaw = 0, mass, propped },
  name,
  parked = false,
}: {
  box: Solids['cases'][number];
  name: string;
  parked?: boolean;
}) => {
  const centre = [
    (min.z + max.z) / 2,
    (min.x + max.x) / 2,
    (min.y + max.y) / 2,
  ];
  const [x, y, z] = propped?.size ?? [
    max.x - min.x,
    max.y - min.y,
    max.z - min.z,
  ];
  const turn = propped
    ? `quat="${[propped.quaternion.w, propped.quaternion.z, propped.quaternion.x, propped.quaternion.y].join(' ')}"`
    : `euler="0 0 ${yaw}"`;

  return `<body name="${name}" pos="${centre.join(' ')}" ${turn}${parked ? ' gravcomp="1"' : ''}><freejoint/><geom type="box" group="${GROUPS.standing}" size="${[z / 2, x / 2, y / 2].join(' ')}" mass="${mass}"/></body>`;
};

export { body };
