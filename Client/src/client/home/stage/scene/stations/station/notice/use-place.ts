import { useRef, useState } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';
import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';
import { useSaid } from 'arm/client/home/stage/scene/use-said';

// Places the arm's badge over the anchor every frame, as the view turns or the arm is dragged; the badge's bottom edge sits on it. The hint on why a drag left the arm where it is points at the same place (D164).
const usePlace = () => {
  const { notices } = useSceneContext();
  const { station } = useStationContext();
  const anchor = useRef<THREE.Group>(null);
  const [point] = useState(() => {
    return new THREE.Vector3();
  });

  useSaid({
    at: (said) => {
      return !!anchor.current?.getWorldPosition(said);
    },
    id: station.arm,
  });

  Fiber.useFrame(({ camera, size }) => {
    const badge = notices.current.get(station.arm);

    if (!badge || !anchor.current) {
      return;
    }

    anchor.current.getWorldPosition(point).project(camera);

    const x = ((point.x + 1) / 2) * size.width;
    const y = ((1 - point.y) / 2) * size.height;

    badge.style.translate = `${x - badge.offsetLeft - badge.offsetWidth / 2}px ${y - badge.offsetTop - badge.offsetHeight}px`;
    badge.style.visibility = point.z < 1 ? 'visible' : 'hidden';
  });

  return anchor;
};

export { usePlace };
