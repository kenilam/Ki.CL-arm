import type { Placement } from 'arm/protocol';

import type { World } from './types';

// MuJoCo is z up: its x, y and z are the arm's z, x and y, for a turn's axis as for a point.
/** Where each case body of the world stands, with its sizes, in the arm's frame. */
const placements = ({ model, data, cases }: World): Placement[] => {
  return [...cases].map(([geom, { id, body }]) => {
    const at = model.jnt_qposadr[model.body_jntadr[body]];
    const [px, py, pz, w, qx, qy, qz] = data.qpos.subarray(at, at + 7);
    const [hx, hy, hz] = model.geom_size.subarray(geom * 3, geom * 3 + 3);

    return {
      id,
      size: [hy * 2, hz * 2, hx * 2],
      at: { x: py, y: pz, z: px },
      quaternion: { x: qy, y: qz, z: qx, w },
    };
  });
};

export { placements };
