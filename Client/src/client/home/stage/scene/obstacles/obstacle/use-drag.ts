import { useRef } from 'react';

import type { Box } from 'arm/protocol';

import { Fiber, THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

import { useMove } from './use-move';

const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

type Event = Fiber.ThreeEvent<PointerEvent>;

// The obstacle follows the pointer across the floor while it's dragged; the view stops turning till it's let go.
const useDrag = ({ id }: Pick<Box, 'id'>) => {
  const box = useFloorContext().obstacles.find((one) => {
    return one.id === id;
  });
  const get = Fiber.useThree((state) => {
    return state.get;
  });
  const move = useMove({ id });
  // Kept after release, not held, until the hub has the obstacle where it was let go.
  const dragRef = useRef<{
    offset: THREE.Vector3;
    at: THREE.Vector3;
    held: boolean;
  } | null>(null);
  const floor = (event: Event) => {
    return event.ray.intersectPlane(FLOOR, new THREE.Vector3());
  };
  const hold = (on: boolean) => {
    const { controls } = get() as unknown as {
      controls: { enabled: boolean } | null;
    };

    if (controls) {
      controls.enabled = !on;
    }

    document.body.style.cursor = on ? 'grabbing' : 'grab';
  };

  return {
    dragRef,
    onPointerDown: (event: Event) => {
      const point = floor(event);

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
      const point = floor(event);

      if (!dragRef.current?.held || !point) {
        return;
      }

      dragRef.current.at = point.add(dragRef.current.offset);
      move(dragRef.current.at);
    },
    onPointerUp: (event: Event) => {
      if (!dragRef.current?.held) {
        return;
      }

      (event.target as Element).releasePointerCapture(event.pointerId);
      move(dragRef.current.at);
      dragRef.current.held = false;
      hold(false);
    },
  };
};

export { useDrag };
