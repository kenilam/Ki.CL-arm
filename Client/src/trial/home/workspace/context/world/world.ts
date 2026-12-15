import type { Box } from 'arm/trial/home/workspace/context/box';
import type { Solid } from 'arm/trial/home/workspace/context/solid';
import type { World } from 'arm/trial/home/workspace/context/spec';

import { fromBox } from './from-box';

const world = (boxes: Box[], obstacles: Solid[]): World => {
  return {
    cases: Object.fromEntries(
      boxes.map((box) => {
        return [box.id, fromBox(box)];
      })
    ),
    obstacles,
  };
};

export { world };
