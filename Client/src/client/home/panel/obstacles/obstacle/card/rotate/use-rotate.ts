import type { ButtonProps } from 'design/components';

import * as place from 'arm/hub/room';

import { useHomeContext } from 'arm/client/home/context';

import { useBlocked } from 'arm/client/home/panel/use-blocked';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

const DEGREES = 180 / Math.PI;

const useRotate = () => {
  const { id } = useObstacleContext();
  const { obstacles, place: put, room } = useHomeContext();
  const blocked = useBlocked();
  const box = obstacles.find((one) => {
    return one.id === id;
  });

  if (!box) {
    return null;
  }

  // The yaw keeps counting past a full turn, so the icon keeps turning the same way round.
  const spin = Math.round((box.yaw ?? 0) * DEGREES);

  return {
    angle: ((spin % 360) + 360) % 360,
    blocked,
    spin,
    onClick: (() => {
      const turned = place.turned(box);

      if (place.fits(room(), turned)) {
        put(turned);

        return;
      }

      blocked.flash();
    }) satisfies ButtonProps['onClick'],
  };
};

export { useRotate };
