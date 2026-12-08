import React from 'react';

import { Fiber } from 'arm/three';

import type { Subject as Spec } from 'arm/client/home/context';

import { Subject } from './subject';
import { useShot } from './use-shot';

const Shot: React.FunctionComponent<{ subject: Spec }> = ({ subject }) => {
  const { content, scene } = useShot({ subject });

  return Fiber.createPortal(
    <group ref={content}>
      <Subject subject={subject} />
    </group>,
    scene
  );
};

export { Shot };
