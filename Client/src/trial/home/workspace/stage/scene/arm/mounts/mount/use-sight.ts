import { useMemo, useRef } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { tokenColor } from 'arm/trial/home/workspace/stage/scene/token-color';

const IDLE = new THREE.Color(tokenColor('black-500'));
const ALERT = new THREE.Color(tokenColor('red-600'));

const useSight = (id: string) => {
  const { seeing } = useStageContext();

  const puck = useMemo(() => {
    return new THREE.MeshStandardMaterial({ color: IDLE, emissive: IDLE });
  }, []);
  const view = useRef<THREE.Mesh>(null);

  Fiber.useFrame(() => {
    const on = seeing.current.has(id);

    puck.emissive.copy(on ? ALERT : IDLE);

    if (view.current) {
      view.current.visible = on;
    }
  });

  return { puck, view };
};

export { ALERT, useSight };
