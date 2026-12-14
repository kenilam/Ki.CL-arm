import { THREE } from 'arm/three';

import { centre } from 'arm/client/home/stage/scene/centre';

import { clearHeading } from './clear-heading';
import type { framed } from './framed';
import type { Goal, Orbit } from './types';

// Where the view goes for what's framed: turned to look the way it's framed to be seen, or else to a heading nothing hides it from, to fit its boxes.
const goalOf = ({
  framing: { box, looking, turned },
  orbit,
  view,
}: {
  framing: NonNullable<ReturnType<typeof framed>>;
  orbit: Orbit;
  view: { camera: THREE.Camera; scene: THREE.Scene };
}): Goal => {
  const offset = new THREE.Spherical().setFromVector3(
    view.camera.position.clone().sub(orbit.target)
  );

  return {
    boxes: turned,
    heading: looking
      ? Math.atan2(looking.from.x - looking.to.x, looking.from.z - looking.to.z)
      : clearHeading({ view, centre: centre(box), offset, box }),
  };
};

export { goalOf };
