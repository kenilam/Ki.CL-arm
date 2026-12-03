import type { Point } from 'arm/protocol';

/** Turns a point about the vertical axis the way `rotation.y` does. */
const turn = ({ x, y, z }: Point, angle: number): Point => {
  return {
    x: x * Math.cos(angle) + z * Math.sin(angle),
    y,
    z: -x * Math.sin(angle) + z * Math.cos(angle),
  };
};

export { turn };
