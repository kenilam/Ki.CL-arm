import { useEffect, useMemo, useRef } from 'react';

import { Fiber, THREE } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';
import { figure } from 'arm/client/home/shapes';

import { centre } from 'arm/client/home/stage/scene/centre';
import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { pace } from './pace';
import { turn } from './turn';

// How fast the drawn walker closes on where the hub last said it stood, per second.
const CATCH = 10;

// A walker goes where the hub walks it, eased since the hub's word comes from another thread at its own rate, and where the visitor drags it while it's held (D188).
const useFigure = () => {
  const { walkers } = useHomeContext();
  const { box, dragRef, material } = useObstacleContext();
  const place = useRef<THREE.Group>(null);
  const drawn = useMemo(() => {
    return figure(material);
  }, [material]);
  const stride = useRef({ phase: 0, swing: 0, placed: false });

  useEffect(() => {
    return () => {
      drawn.group.traverse((one) => {
        if (one instanceof THREE.Mesh) {
          one.geometry.dispose();
        }
      });
    };
  }, [drawn]);

  Fiber.useFrame((_, delta) => {
    const group = place.current;
    const one = box ? walkers.read().get(box.id) : undefined;

    if (!group || !box) {
      return;
    }

    const share = stride.current.placed ? Math.min(1, delta * CATCH) : 1;
    const from = group.position.clone();
    const held = dragRef.current;
    const to =
      held?.at ??
      (one ? new THREE.Vector3(one.at.x, 0, one.at.z) : centre(box));

    group.position.set(
      from.x + (to.x - from.x) * (held ? 1 : share),
      0,
      from.z + (to.z - from.z) * (held ? 1 : share)
    );

    if (one && !held) {
      turn({ group, heading: one.heading, share });
    }

    // Let go: it eases on from where it was dropped toward where the hub says it stands.
    if (held && !held.held) {
      dragRef.current = null;
    }

    stride.current.placed = true;
    pace({
      limbs: drawn.limbs,
      stride: stride.current,
      walked: from.distanceTo(group.position),
      walking: !!one?.moving && !held,
      share,
    });
  });

  return { drawn, place };
};

export { useFigure };
