import type { Box } from 'arm/protocol';

// MuJoCo is z up: the arm's x, y and z are its y, z and x, and a yaw turns round its z.
/** Where an obstacle's body stands in MuJoCo, at its box's centre, and how it's turned. */
const stands = ({ min, max, yaw = 0 }: Box) => {
  return {
    pos: [(min.z + max.z) / 2, (min.x + max.x) / 2, (min.y + max.y) / 2],
    quat: [Math.cos(yaw / 2), 0, 0, Math.sin(yaw / 2)],
  };
};

export { stands };
