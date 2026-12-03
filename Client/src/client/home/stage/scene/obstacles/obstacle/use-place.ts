import { useRef } from 'react';

import type { Box } from 'arm/protocol';

import { Fiber, type THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

// Where the obstacle is drawn: under the pointer while it's dragged, where the hub has it otherwise.
const usePlace = (
  { id }: Pick<Box, 'id'>,
  dragRef: React.RefObject<{ at: THREE.Vector3; held: boolean } | null>
) => {
  const { obstacles } = useFloorContext();
  const mesh = useRef<THREE.Mesh>(null);

  Fiber.useFrame(() => {
    const box = obstacles.find((one) => {
      return one.id === id;
    });

    if (!mesh.current || !box) {
      return;
    }

    const y = (box.min.y + box.max.y) / 2;
    const centre = {
      x: (box.min.x + box.max.x) / 2,
      z: (box.min.z + box.max.z) / 2,
    };

    // Let go and caught up with: the hub's place is drawn again.
    if (
      dragRef.current &&
      !dragRef.current.held &&
      Math.hypot(
        dragRef.current.at.x - centre.x,
        dragRef.current.at.z - centre.z
      ) < 1e-3
    ) {
      dragRef.current = null;
    }

    const at = dragRef.current?.at;

    mesh.current.position.set(at ? at.x : centre.x, y, at ? at.z : centre.z);
  });

  return mesh;
};

export { usePlace };
