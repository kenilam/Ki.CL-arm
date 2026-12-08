import { THREE } from 'arm/three';

import { centre } from 'arm/client/home/stage/scene/centre';

import { clearHeading } from './clear-heading';
import type { framed } from './framed';
import type { Goal, Orbit } from './types';

// How much room the view leaves round what it frames.
const ROOM = 1.1;

// Where the view goes for what's framed: centred on it, fitting it with a little room, and turned to look the way it's framed to be seen, or else to a heading nothing hides it from.
const goalOf = ({
  framing: { box, looking, radius, zoom },
  orbit,
  view,
}: {
  framing: NonNullable<ReturnType<typeof framed>>;
  orbit: Orbit;
  view: { camera: THREE.Camera; scene: THREE.Scene };
}): Goal => {
  const at = centre(box);
  const offset = new THREE.Spherical().setFromVector3(
    view.camera.position.clone().sub(orbit.target)
  );

  return {
    at,
    heading: looking
      ? Math.atan2(looking.from.x - looking.to.x, looking.from.z - looking.to.z)
      : clearHeading({ view, centre: at, offset, box }),
    radius: radius * ROOM,
    zoom,
  };
};

export { goalOf };
