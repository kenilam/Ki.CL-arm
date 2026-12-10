import { useMemo, useRef } from 'react';

import type { Case } from 'arm/station/spec';

import { Fiber, THREE } from 'arm/three';

const HIGHLIGHT = {
  none: new THREE.Color('#000000'),
  queued: new THREE.Color('#4ac290'),
};

type Pose = { at: { x: number; y: number; z: number }; yaw: number };

const useCase = ({
  highlight,
  pose,
  propped,
  ...spec
}: Case & { highlight: keyof typeof HIGHLIGHT; pose: () => Pose | null }) => {
  const group = useRef<THREE.Group>(null);
  const cardboard = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#e39b43',
      emissive: HIGHLIGHT[highlight],
      emissiveIntensity: 0.55,
      roughness: 0.9,
    });
  }, [highlight]);

  Fiber.useFrame(() => {
    const now = pose();

    if (!group.current) {
      return;
    }

    group.current.visible = now !== null;

    if (!now) {
      return;
    }

    group.current.position.set(now.at.x, now.at.y, now.at.z);

    // A case propped on an edge is drawn at its own turn and sizes inside the box its record has (D178).
    if (propped) {
      const { x, y, z, w } = propped.quaternion;

      group.current.quaternion.set(x, y, z, w);

      return;
    }

    group.current.rotation.set(0, now.yaw, 0);
  });

  return { ...spec, size: propped?.size ?? spec.size, cardboard, group };
};

export { useCase };
