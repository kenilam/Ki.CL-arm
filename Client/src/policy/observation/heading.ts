import { NUMBERS } from 'arm/policy/numbers';
import type { Point } from 'arm/protocol';

/** How long `direction` is laid flat, its vertical part dropped. */
const flat = (direction: Point) => {
  return Math.hypot(direction.x, direction.z);
};

/** Which way `direction` points about the vertical, laid flat, as a case's yaw turns its x axis (D298); 0 when it points straight up or down. */
const heading = (direction: Point) => {
  return flat(direction) < NUMBERS.observation.flat
    ? 0
    : Math.atan2(-direction.z, direction.x);
};

/** A turn as the policy reads it, the sine and cosine of it times the pad's symmetry, so turns a half turn apart read the same (D268). */
const turned = (angle: number) => {
  const times = NUMBERS.tool.symmetry * angle;

  return [Math.sin(times), Math.cos(times)];
};

export { flat, heading, turned };
