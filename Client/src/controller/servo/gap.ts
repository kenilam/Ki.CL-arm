import type { Joints } from 'arm/protocol';
import { nearest, shortest } from 'arm/model/kinematics';

/** The turn from `from` to `to` for a joint: the short way round for the turret, and for the pad's roll, which lines up the same either way round. */
const gap = (name: keyof Joints, from: number, to: number) => {
  return name === 'yaw'
    ? shortest(from, to)
    : name === 'roll'
      ? nearest(from, to)
      : to - from;
};

export { gap };
