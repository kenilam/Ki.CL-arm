import type { Joints } from 'arm/protocol';

import { clamp } from './clamp';
import { NAMES } from './constants';
import { gap } from './gap';
import { limits } from './limits';
import type { Drive } from './types';

/**
 * One servo step: each joint moves toward `goal` within its speed and
 * acceleration caps. The goal's own motion since last step is fed forward, so
 * a moving setpoint is tracked without lag; on top of that, each joint closes
 * its gap at the speed it can still brake from, so it arrives without
 * overshoot when the setpoint stops.
 */
const servo = (drive: Drive, goal: Joints, dt: number): Drive => {
  const joints = { ...drive.joints };
  const velocity = { ...drive.velocity };

  for (const name of NAMES) {
    const { speed, accel } = limits(name);
    const left = gap(name, drive.joints[name], goal[name]);
    const feed = drive.goal ? gap(name, drive.goal[name], goal[name]) / dt : 0;
    // No inertia: the joint just goes, as fast as it may. Otherwise it closes the gap at the speed it can still brake from.
    const close =
      accel === Infinity
        ? left / dt
        : Math.sign(left) * Math.sqrt(2 * accel * Math.abs(left));
    const want = clamp(feed + close, speed);
    const next =
      accel === Infinity
        ? want
        : drive.velocity[name] + clamp(want - drive.velocity[name], accel * dt);
    const move = next * dt;

    velocity[name] = next;
    joints[name] = drive.joints[name] + move;
  }

  return { joints, velocity, goal };
};

export { servo };
