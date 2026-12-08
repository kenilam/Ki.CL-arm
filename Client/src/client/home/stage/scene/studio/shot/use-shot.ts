import { useMemo, useRef } from 'react';

import { Fiber, THREE } from 'arm/three';

import { type Subject, useHomeContext } from 'arm/client/home/context';

import { encode } from './encode';
import { fitted } from './fitted';
import { snap } from './snap';

// The subject's links take their frames on the first frame after it mounts, so it's drawn on the second.
const READY = 2;

const useShot = ({ subject }: { subject: Subject }) => {
  const { took } = useHomeContext();
  const content = useRef<THREE.Group>(null);
  const frame = useRef(0);
  const taken = useRef(false);
  const scene = useMemo(() => {
    const light = new THREE.DirectionalLight('#ffffff', 1.4);
    const made = new THREE.Scene();

    light.position.set(2, 4, 3);
    made.add(new THREE.AmbientLight('#ffffff', 0.6), light);

    return made;
  }, []);

  // Priority 0 keeps the floor's own render after it: a positive one would stop it.
  Fiber.useFrame(({ gl }) => {
    frame.current += 1;

    if (taken.current || frame.current < READY || !content.current) {
      return;
    }

    taken.current = true;
    scene.updateMatrixWorld();
    took(
      subject,
      encode({
        pixels: snap({ camera: fitted(content.current), gl, scene }),
      })
    );
  });

  return { content, scene };
};

export { useShot };
