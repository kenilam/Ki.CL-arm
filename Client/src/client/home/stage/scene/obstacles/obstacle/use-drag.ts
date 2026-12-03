import { useRef } from 'react';

import type { Box } from 'arm/protocol';

import { Fiber, THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

import { onFloor } from './on-floor';
import { step } from './step';
import { useHold } from './use-hold';
import { useMove } from './use-move';
import { useRoom } from 'arm/client/home/stage/scene/obstacles/use-room';

type Event = Fiber.ThreeEvent<PointerEvent>;

// The obstacle follows the pointer across the floor while it's dragged; the view stops turning till it's let go.
const useDrag = ({ id }: Pick<Box, 'id'>) => {
  const box = useFloorContext().obstacles.find((one) => {
    return one.id === id;
  });
  const move = useMove({ id });
  const room = useRoom();
  const hold = useHold();
  // Kept after release, not held, until the hub has the obstacle where it was let go.
  const dragRef = useRef<{
    offset: THREE.Vector3;
    at: THREE.Vector3;
    held: boolean;
  } | null>(null);
  const release = (event: Event) => {
    if (!dragRef.current) {
      return;
    }

    (event.target as Element).releasePointerCapture(event.pointerId);
    move(dragRef.current.at);
    dragRef.current.held = false;
    hold(false);
  };

  return {
    dragRef,
    onPointerDown: (event: Event) => {
      const point = onFloor(event);

      if (!box || !point) {
        return;
      }

      event.stopPropagation();
      (event.target as Element).setPointerCapture(event.pointerId);

      const at = new THREE.Vector3(
        (box.min.x + box.max.x) / 2,
        0,
        (box.min.z + box.max.z) / 2
      );

      dragRef.current = { offset: at.clone().sub(point), at, held: true };
      hold(true);
    },
    onPointerMove: (event: Event) => {
      const point = onFloor(event);

      if (!box || !dragRef.current?.held || !point) {
        return;
      }

      // Toward the pointer as far as it can go; while something is in the way it waits, still held.
      const at = step(
        room(),
        box,
        dragRef.current.at,
        point.add(dragRef.current.offset)
      );

      dragRef.current.at = at;
      move(at);
    },
    onPointerUp: (event: Event) => {
      if (dragRef.current?.held) {
        release(event);
      }
    },
  };
};

export { useDrag };
