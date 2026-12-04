import { THREE } from 'arm/three';

import type { sphereOf } from './sphere';

// The angle the view turns to: a little to the front left of the belt, looking down at it from above, as on the owner's picture.
const THETA = THREE.MathUtils.degToRad(197);
const PHI = THREE.MathUtils.degToRad(64);
const HEIGHT = 0.5;

type Props = {
  cover: number;
  size: { height: number; width: number };
  sphere: NonNullable<ReturnType<typeof sphereOf>>;
  view: THREE.PerspectiveCamera;
};

// Far enough back that the circle fits the narrower of the view's two angles, across the room the panel leaves.
const goalOf = ({ cover, size, sphere, view }: Props) => {
  const half = THREE.MathUtils.degToRad(view.fov / 2);
  const across = Math.atan(
    (Math.tan(half) * Math.max(1, size.width - Math.abs(cover))) / size.height
  );

  return {
    at: new THREE.Vector3(sphere.centre.x, HEIGHT, sphere.centre.z),
    radius: sphere.radius / Math.sin(Math.min(half, across)),
    phi: PHI,
    theta: THETA,
  };
};

type Goal = ReturnType<typeof goalOf>;

export { goalOf };
export type { Goal };
