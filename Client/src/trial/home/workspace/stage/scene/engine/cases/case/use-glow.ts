import { useMemo, useState } from 'react';

import { Fiber, THREE } from 'arm/three';

import type { Box } from 'arm/trial/home/workspace/context';

import { useEngineContext } from 'arm/trial/home/workspace/stage/scene/engine/context';

import { tokenColor } from 'arm/trial/home/workspace/stage/scene/token-color';

const CARDBOARD = tokenColor('orange-300');

const GLOW = {
  belt: new THREE.Color(tokenColor('green-300')),
  buffer: new THREE.Color(tokenColor('yellow-500')),
  none: new THREE.Color(tokenColor('black-pure')),
  stuck: new THREE.Color(tokenColor('red-600')),
};

const BLINK = { count: 4, delay: 1500, period: 900 };

const useGlow = (box: Box) => {
  const {
    conductor: { state },
    hint,
  } = useEngineContext();

  const [born] = useState(() => {
    return performance.now();
  });

  const cardboard = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: CARDBOARD,
      emissive: GLOW.none,
      emissiveIntensity: 0.55,
      roughness: 0.9,
    });
  }, []);

  Fiber.useFrame(() => {
    const current = state.job;
    const asked = state.targets.includes(box.id) || current?.target === box.id;
    const moving = state.clearing.has(box.id);
    const age = performance.now() - born - BLINK.delay;
    const blink =
      hint === box.id &&
      age > 0 &&
      age < BLINK.count * BLINK.period &&
      !state.targets.length &&
      !current;

    if (blink) {
      const pulse = (1 - Math.cos((age / BLINK.period) * Math.PI * 2)) / 2;

      cardboard.emissive.copy(GLOW.belt).multiplyScalar(pulse);

      return;
    }

    cardboard.emissive.copy(
      state.parked.has(box.id)
        ? GLOW.stuck
        : asked
          ? GLOW.belt
          : moving
            ? GLOW.buffer
            : GLOW.none
    );
  });

  return cardboard;
};

export { useGlow };
