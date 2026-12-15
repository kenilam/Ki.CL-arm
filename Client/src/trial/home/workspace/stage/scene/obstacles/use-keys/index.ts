import { useEffect } from 'react';

import { Fiber } from 'arm/three';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { useNudge } from 'arm/trial/home/workspace/stage/scene/obstacles/use-nudge';

import { ways } from './ways';

const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

const useKeys = () => {
  const { select, selected, withdraw } = useStageContext();
  const camera = Fiber.useThree((state) => {
    return state.camera;
  });
  const nudge = useNudge();

  useEffect(() => {
    if (!selected) {
      return;
    }

    const press = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        select(null);

        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        select(null);
        withdraw(selected);

        return;
      }

      if (!KEYS.includes(event.key)) {
        return;
      }

      event.preventDefault();

      const way = ways({ camera, shiftKey: event.shiftKey })[event.key];

      if (way) {
        nudge(selected, way);
      }
    };

    window.addEventListener('keydown', press);

    return () => {
      return window.removeEventListener('keydown', press);
    };
  }, [camera, nudge, select, selected, withdraw]);
};

export { useKeys };
