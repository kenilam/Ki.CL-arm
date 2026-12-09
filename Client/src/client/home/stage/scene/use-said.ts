import { useState } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

// While the reason a drag stays is about `id`, the hint's anchor goes over the point `at` gives, every frame as the view turns, and the hint opens once it's there (D164).
const useSaid = ({
  at,
  id,
}: {
  at: (point: THREE.Vector3) => boolean;
  id: string;
}) => {
  const { anchor, placed, stays } = useSceneContext();
  const [point] = useState(() => {
    return new THREE.Vector3();
  });

  Fiber.useFrame(({ camera, size }) => {
    const node = anchor.current;

    if (!node || stays?.id !== id || !at(point)) {
      return;
    }

    point.project(camera);
    node.style.setProperty('left', `${((point.x + 1) / 2) * size.width}px`);
    node.style.setProperty('top', `${((1 - point.y) / 2) * size.height}px`);

    if (!stays.placed) {
      placed(stays.since);
    }
  });
};

export { useSaid };
