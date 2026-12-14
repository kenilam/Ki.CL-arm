import { THREE } from 'arm/three';

import type { Moving, Ref } from './types';

// Held where the pointer met it at `point`, by its anchor at `from`.
const grab = ({
  event: {
    nativeEvent: { clientX, clientY },
  },
  from,
  id,
  kind,
  moving,
  point,
  unit,
}: Pick<Moving, 'id' | 'kind' | 'unit'> & {
  event: { nativeEvent: Moving['press'] };
  from: { x: number; z: number };
  moving: Ref;
  point: THREE.Vector3;
}) => {
  const anchor = new THREE.Vector3(from.x, 0, from.z);

  moving.current = {
    kind,
    id,
    unit,
    from: anchor,
    at: anchor.clone(),
    grip: anchor.clone().sub(point),
    press: { clientX, clientY },
    state: 'held',
  };
};

// Where the pointer at `point` has it now.
const drag = ({ moving, point }: { moving: Ref; point: THREE.Vector3 }) => {
  const now = moving.current;

  if (now?.state === 'held') {
    now.at.copy(point).add(now.grip);
  }
};

// Let go on `to`, it waits there while the hub takes it; with nowhere to go, or on its own spot, it goes back.
const letGo = ({ moving, to }: { moving: Ref; to: THREE.Vector3 | null }) => {
  const now = moving.current;

  if (now?.state !== 'held') {
    return null;
  }

  if (!to || to.distanceTo(now.from) < 1e-3) {
    now.state = 'back';

    return null;
  }

  now.at.copy(to);
  now.state = 'sent';

  return now;
};

export { drag, grab, letGo };
