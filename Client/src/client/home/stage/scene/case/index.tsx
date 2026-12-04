import React, { useMemo, useRef } from 'react';

import type { Case as Spec } from 'arm/station/spec';

import { Fiber, THREE } from 'arm/three';

const TAPE = 0.06;

const HIGHLIGHT = {
  none: new THREE.Color('#000000'),
  queued: new THREE.Color('#4ac290'),
};

const TAPED = new THREE.MeshStandardMaterial({
  color: '#b86703',
  roughness: 0.5,
});

type Pose = { at: { x: number; y: number; z: number }; yaw: number };

const Case: React.FunctionComponent<{
  spec: Spec;
  pose: () => Pose | null;
  highlight: keyof typeof HIGHLIGHT;
}> = ({ highlight, pose, spec }) => {
  const group = useRef<THREE.Group>(null);
  const cardboard = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#e39b43',
      emissive: HIGHLIGHT.none,
      emissiveIntensity: 0.55,
      roughness: 0.9,
    });
  }, []);

  Fiber.useFrame(() => {
    const now = pose();

    cardboard.emissive.copy(HIGHLIGHT[highlight]);

    if (!group.current) {
      return;
    }

    group.current.visible = now !== null;

    if (!now) {
      return;
    }

    group.current.position.set(now.at.x, now.at.y, now.at.z);
    group.current.rotation.set(0, now.yaw, 0);
  });

  return (
    <group ref={group}>
      <mesh castShadow material={cardboard} receiveShadow>
        <boxGeometry args={spec.size} />
      </mesh>
      <mesh
        castShadow
        material={TAPED}
        position-y={spec.size[1] / 2 + 0.001}
        receiveShadow
      >
        <boxGeometry args={[spec.size[0] + 0.002, 0.002, TAPE]} />
      </mesh>
    </group>
  );
};

export { Case };
