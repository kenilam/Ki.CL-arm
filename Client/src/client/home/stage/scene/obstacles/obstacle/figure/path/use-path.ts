import { type ComponentRef, useRef } from 'react';

import { type Drei, Fiber } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';
import { useFigureContext } from 'arm/client/home/stage/scene/obstacles/obstacle/figure/context';

// Just over the floor, so the line isn't lost in it.
const LIFT = 0.02;

// The way the walker means to go, from where it's drawn to its goal; nothing while it stands with nowhere to go.
const usePath = () => {
  const { walkers } = useHomeContext();
  const { box } = useObstacleContext();
  const { place } = useFigureContext();
  const line = useRef<ComponentRef<typeof Drei.Line>>(null);

  Fiber.useFrame(() => {
    const one = box ? walkers.read().get(box.id) : undefined;
    const from = place.current?.position;

    if (!line.current || !one || !from) {
      return;
    }

    line.current.visible = one.path.length > 0;

    if (!line.current.visible) {
      return;
    }

    line.current.geometry.setPositions(
      [from, ...one.path].flatMap(({ x, z }) => {
        return [x, LIFT, z];
      })
    );
  });

  return { lift: LIFT, line };
};

export { usePath };
