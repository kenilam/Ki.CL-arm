import { THREE } from 'arm/three';

import { aim } from 'arm/client/home/stage/scene/view/aim';

// The angle the view turns to: from the arms' side of the belt, a little to its left, looking down from above, so the arms stand in front of it, as on the owner's picture.
const THETA = THREE.MathUtils.degToRad(17);
const PHI = THREE.MathUtils.degToRad(64);

type Props = Omit<Parameters<typeof aim>[0], 'phi' | 'theta'>;

// Turned to that angle, and as near as the floor fits the room the panel leaves (D220).
const goalOf = (props: Props) => {
  return {
    ...aim({ ...props, phi: PHI, theta: THETA }),
    phi: PHI,
    theta: THETA,
  };
};

type Goal = ReturnType<typeof goalOf>;

export { goalOf };
export type { Goal };
