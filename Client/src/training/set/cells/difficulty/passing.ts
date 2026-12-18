import * as obstacles from 'arm/hub/obstacles';
import * as walker from 'arm/walker';

import type { Cell } from 'arm/training/set/cells/types';

const BASE = { x: 0, z: 0 };

/** What came into the arm's reach by itself over `moving` (D312, D313): how many of the other arms' cases and how many walkers, each once, and how near the nearest walker came to the base along the floor. */
const passing = (moving: Cell['moving']) => {
  const walkers = moving.flatMap((record) => {
    return record.walkers;
  });
  const gaps = walkers.map(({ id, at, height }) => {
    const box = walker.body({ id, at, height });

    return obstacles.far({ base: BASE, box });
  });
  const others = moving.flatMap((record) => {
    return record.others.map(({ id }) => {
      return id;
    });
  });

  return {
    others: new Set(others).size,
    walkers: {
      passing: new Set(
        walkers.map(({ id }) => {
          return id;
        })
      ).size,
      nearest: gaps.length ? Math.min(...gaps) : null,
    },
  };
};

export { passing };
