import { THREE, type Fiber } from 'arm/three';

import type { Point } from 'arm/trial/home/workspace/context';

/**
 * Up moves it away from the viewer and right to their right, whichever way
 * they've turned the view: the camera's heading on the floor, squared to the
 * nearer of the cell's axes, so an arrow key always moves it along one of
 * the arrows drawn round it.
 */
const ways = ({
  camera,
  shiftKey,
}: Pick<Fiber.RootState, 'camera'> & Pick<KeyboardEvent, 'shiftKey'>): Record<
  KeyboardEvent['key'],
  Point
> => {
  const { x, z } = camera.getWorldDirection(new THREE.Vector3());
  const [ahead, across]: Point[] =
    Math.abs(x) > Math.abs(z)
      ? [
          { x: Math.sign(x), y: 0, z: 0 },
          { x: 0, y: 0, z: Math.sign(x) },
        ]
      : [
          { x: 0, y: 0, z: Math.sign(z) },
          { x: -Math.sign(z), y: 0, z: 0 },
        ];
  const up: Point = { x: 0, y: 1, z: 0 };
  const back = (way: Point) => {
    return { x: -way.x, y: -way.y, z: -way.z };
  };

  return shiftKey
    ? { ArrowUp: up, ArrowDown: back(up) }
    : {
        ArrowUp: ahead,
        ArrowDown: back(ahead),
        ArrowRight: across,
        ArrowLeft: back(across),
      };
};

export { ways };
