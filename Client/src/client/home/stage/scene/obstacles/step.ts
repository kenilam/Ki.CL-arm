import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { THREE } from 'arm/three';

import { centred } from './centred';

// How finely the way between two pointer positions is checked, in metres: thinner than any pallet or case.
const STRIDE = 0.05;

/** How far `box` gets from `from` toward `to` before something stands in its way (D69); an arm already in it doesn't hold it back. */
const step = ({
  room,
  box,
  from,
  to,
}: {
  room: place.Room;
  box: Box;
  from: THREE.Vector3;
  to: THREE.Vector3;
}) => {
  const steps = Math.max(1, Math.ceil(from.distanceTo(to) / STRIDE));
  let at = from.clone();

  for (let index = 1; index <= steps; index++) {
    const next = from.clone().lerp(to, index / steps);

    if (!place.moves(room, centred({ box, at }), centred({ box, at: next }))) {
      return at;
    }

    at = next;
  }

  return at;
};

export { step };
