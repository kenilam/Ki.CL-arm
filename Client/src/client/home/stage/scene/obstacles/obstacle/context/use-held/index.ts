import { useRef } from 'react';

import type { Obstacle } from 'arm/protocol';

import { THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { centre } from 'arm/client/home/stage/scene/centre';
import { centred } from 'arm/client/home/stage/scene/obstacles/centred';
import { step } from 'arm/client/home/stage/scene/obstacles/step';
import { useHold } from 'arm/client/home/stage/scene/use-hold';

const useHeld = ({ id }: Pick<Obstacle, 'id'>) => {
  const { drag, obstacles, place, room, standing } = useHomeContext();
  const { hold } = useHold();
  const box = obstacles.find((one) => {
    return one.id === id;
  });
  const dragRef = useRef<{ at: THREE.Vector3; held: boolean } | null>(null);

  return {
    box,
    dragRef,
    // From where it stands now: a walker, where it has walked to (D188).
    grab: () => {
      if (!box) {
        return null;
      }

      dragRef.current = { at: centre(standing(box)), held: true };
      hold(true);
      drag(box.id);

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
      drag(null);
    },
  };
};

export { useHeld };
