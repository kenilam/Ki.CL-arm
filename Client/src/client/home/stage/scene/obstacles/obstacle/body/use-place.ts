import { useRef } from 'react';

import { Fiber, type THREE } from 'arm/three';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

// Where the obstacle is drawn, and turned as far as it is: where it's held while it's held, where the hub has it otherwise.
const usePlace = () => {
  const { box, centre, dragRef } = useObstacleContext();
  const mesh = useRef<THREE.Mesh>(null);

  Fiber.useFrame(() => {
    if (!mesh.current || !box) {
      return;
    }

    const there = centre(box);

    // Let go and caught up with: the hub's place is drawn again.
    if (
      dragRef.current &&
      !dragRef.current.held &&
      dragRef.current.at.distanceTo(there) < 1e-3
    ) {
      dragRef.current = null;
    }

    mesh.current.position.copy(dragRef.current?.at ?? there);
    mesh.current.rotation.y = box.yaw ?? 0;
  });

  return mesh;
};

export { usePlace };
