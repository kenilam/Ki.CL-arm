import type { Joints } from 'arm/protocol';

const NAMES = ['yaw', 'shoulder', 'elbow', 'wrist', 'roll', 'grip'] as const;

const ZERO: Joints = {
  yaw: 0,
  shoulder: 0,
  elbow: 0,
  wrist: 0,
  roll: 0,
  grip: 0,
};

export { NAMES, ZERO };
