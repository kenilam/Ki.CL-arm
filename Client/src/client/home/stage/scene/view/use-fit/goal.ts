import { THREE } from 'arm/three';

import { distance } from 'arm/client/home/stage/scene/view/distance';

import type { sphereOf } from './sphere';

// The angle the view turns to: from the arms' side of the belt, a little to its left, looking down from above, so the arms stand in front of it, as on the owner's picture.
const THETA = THREE.MathUtils.degToRad(17);
const PHI = THREE.MathUtils.degToRad(64);
const HEIGHT = 0.5;

type Props = {
  cover: number;
  size: { height: number; width: number };
  sphere: NonNullable<ReturnType<typeof sphereOf>>;
  view: THREE.PerspectiveCamera;
};

// Far enough back that the circle fits the view, across the room the panel leaves.
const goalOf = ({ cover, size, sphere, view }: Props) => {
  return {
    at: new THREE.Vector3(sphere.centre.x, HEIGHT, sphere.centre.z),
    radius: distance({ cover, radius: sphere.radius, size, view }),
    phi: PHI,
    theta: THETA,
  };
};

type Goal = ReturnType<typeof goalOf>;

export { goalOf };
export type { Goal };
