import type { THREE } from 'arm/three';

import { framed, outlined } from './framed';
import { goalOf } from './goal';
import { inView } from './in-view';
import type { Orbit } from './types';

// Where the view goes after a move: nowhere while what it took is still on the screen, beside the panel, and otherwise to that part with its whole unit (D167).
const refit = ({
  cover,
  floor,
  id,
  orbit,
  view,
  width,
}: {
  cover: number;
  floor: Omit<Parameters<typeof framed>[0], 'moving' | 'selected'>;
  id: string;
  orbit: Orbit;
  view: { camera: THREE.Camera; scene: THREE.Scene };
  width: number;
}) => {
  const points = outlined({ ...floor, id });

  if (inView({ camera: view.camera, cover, points, width })) {
    return null;
  }

  const framing = framed({ ...floor, moving: true, selected: id });

  return framing ? goalOf({ framing, orbit, view }) : null;
};

export { refit };
