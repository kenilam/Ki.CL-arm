import { useRef } from 'react';

import type { Box } from 'arm/protocol';

import { THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { centred } from 'arm/client/home/stage/scene/obstacles/centred';
import { step } from 'arm/client/home/stage/scene/obstacles/step';

import { useHold } from './use-hold';

// The obstacle while it's held, by its body on the floor or by an anchor: where it's drawn, kept after release until the hub has it there (D68).
const useHeld = ({ id }: Pick<Box, 'id'>) => {
  const { obstacles, place, room } = useHomeContext();
  const { hold } = useHold();
  const box = obstacles.find((one) => {
    return one.id === id;
  });
  const dragRef = useRef<{ at: THREE.Vector3; held: boolean } | null>(null);
  const centre = (one: Box) => {
    return new THREE.Vector3(
      (one.min.x + one.max.x) / 2,
      (one.min.y + one.max.y) / 2,
      (one.min.z + one.max.z) / 2
    );
  };

  return {
    box,
    dragRef,
    grab: () => {
      if (!box) {
        return null;
      }

      dragRef.current = { at: centre(box), held: true };
      hold(true);

      return dragRef.current.at.clone();
    },
    // Toward `to` as far as it can go; while something is in the way it waits, still held (D69).
    move: (to: THREE.Vector3) => {
      if (!box || !dragRef.current?.held) {
        return;
      }

      dragRef.current.at = step({
        room: room(),
        box,
        from: dragRef.current.at,
        to,
      });
      place(centred({ box, at: dragRef.current.at }));
    },
    release: () => {
      if (!box || !dragRef.current?.held) {
        return;
      }

      place(centred({ box, at: dragRef.current.at }));
      dragRef.current.held = false;
      hold(false);
    },
    centre,
  };
};

export { useHeld };
