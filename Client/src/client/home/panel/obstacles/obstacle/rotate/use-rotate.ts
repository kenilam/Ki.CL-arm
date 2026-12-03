import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext, useRoom } from 'arm/client/home/context';

// A quarter turn about the obstacle's centre, refused, like a size, when the turned obstacle wouldn't fit where it stands: against a belt, a pallet, a case, an arm or another obstacle (D69). The hub checks it again.
const useRotate = ({ id }: Pick<Box, 'id'>) => {
  const { obstacles, place: put, turn, turns } = useFloorContext();
  const room = useRoom();
  const box = obstacles.find((one) => {
    return one.id === id;
  });

  if (!box) {
    return null;
  }

  const turned = place.turned(box);

  return {
    angle: ((turns[id] ?? 0) % 4) * 90,
    // How far the icon has turned in all, which only ever grows, so it never spins back from 270 to 0.
    spin: (turns[id] ?? 0) * 90,
    fits: place.fits(room(), turned),
    rotate: () => {
      put(turned);
      turn({ id });
    },
  };
};

export { useRotate };
