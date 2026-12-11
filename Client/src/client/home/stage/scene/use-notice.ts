import { type RefObject, useState } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

// Places the badge of `id` over `anchor` every frame, as the view turns or what it's over moves; the badge's bottom edge sits on it (D142).
const useNotice = ({
  anchor,
  id,
}: {
  anchor: RefObject<THREE.Object3D | null>;
  id: string;
}) => {
  const { notices } = useSceneContext();
  const [point] = useState(() => {
    return new THREE.Vector3();
  });

  Fiber.useFrame(({ camera, size }) => {
    const badge = notices.current.get(id);

    if (!badge || !anchor.current) {
      return;
    }

    anchor.current.getWorldPosition(point).project(camera);

    const x = ((point.x + 1) / 2) * size.width;
    const y = ((1 - point.y) / 2) * size.height;

    badge.style.translate = `${x - badge.offsetLeft - badge.offsetWidth / 2}px ${y - badge.offsetTop - badge.offsetHeight}px`;
    badge.style.visibility = point.z < 1 ? 'visible' : 'hidden';
  });
};

export { useNotice };
