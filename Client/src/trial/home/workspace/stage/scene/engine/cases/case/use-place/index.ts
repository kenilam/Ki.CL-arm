import { useCallback, useRef } from 'react';

import type { RapierRigidBody } from '@react-three/rapier';

import { Fiber, THREE } from 'arm/three';

import type { Box } from 'arm/trial/home/workspace/context';

import { useEngineContext } from 'arm/trial/home/workspace/stage/scene/engine/context';

import { pose } from './pose';

const usePlace = (box: Box) => {
  const {
    conductor: { state },
    joints,
    track,
  } = useEngineContext();

  const body = useRef<RapierRigidBody>(null);
  const visual = useRef<THREE.Group>(null);

  Fiber.useFrame(() => {
    const target = body.current;

    if (!target) {
      return;
    }

    const placed = pose({ box, joints: joints.current, state });

    if (!placed) {
      return;
    }

    const { at, yaw } = placed;

    // Drawn straight from the engine, so it moves with the pad this frame.
    visual.current?.position.set(at.x, at.y, at.z);
    visual.current?.rotation.set(0, yaw, 0);

    // Its body only carries the collider the obstacle checks use; a frame late there doesn't show.
    target.setNextKinematicTranslation(at);
    target.setNextKinematicRotation(
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
    );
  });

  const ref = useCallback(
    (next: RapierRigidBody | null) => {
      body.current = next;

      return next ? track(box.id, { body: next, box }) : undefined;
    },
    [box, track]
  );

  return { ref, visual };
};

export { usePlace };
