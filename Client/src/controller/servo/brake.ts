import { clamp } from './clamp';
import { NAMES } from './constants';
import { limits } from './limits';
import type { Drive } from './types';

/** One step of braking: every joint sheds speed as fast as it may, and the goal is forgotten. */
const brake = (drive: Drive, dt: number): Drive => {
  const joints = { ...drive.joints };
  const velocity = { ...drive.velocity };

  for (const name of NAMES) {
    const { accel } = limits(name);
    const next =
      accel === Infinity
        ? 0
        : drive.velocity[name] - clamp(drive.velocity[name], accel * dt);

    velocity[name] = next;
    joints[name] = drive.joints[name] + next * dt;
  }

  return { joints, velocity, goal: null };
};

export { brake };
