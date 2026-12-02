import React, { useMemo, useRef } from 'react';

import { Fiber, THREE } from 'arm/three';

import { GLOW, MATERIAL } from 'arm/client/home/stage/scene/context/materials';

import { useCaseContext } from './context';

const TAPE = 0.06;

const Case: React.FunctionComponent = () => {
  const { glow, own, pose } = useCaseContext();
  const group = useRef<THREE.Group>(null);
  const cardboard = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: MATERIAL.cardboard,
      emissive: GLOW.none,
      emissiveIntensity: 0.55,
      roughness: 0.9,
    });
  }, []);

  Fiber.useFrame(() => {
    const now = pose();

    cardboard.emissive.copy(GLOW[glow()]);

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
        <boxGeometry args={own.size} />
      </mesh>
      <mesh
        castShadow
        material={MATERIAL.tape}
        position-y={own.size[1] / 2 + 0.001}
        receiveShadow
      >
        <boxGeometry args={[own.size[0] + 0.002, 0.002, TAPE]} />
      </mesh>
    </group>
  );
};

export { Case };
export { CaseProvider, type Pose } from './context';
