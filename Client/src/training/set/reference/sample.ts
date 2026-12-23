import { NUMBERS } from 'arm/policy';
import { floor } from 'arm/presets';
import { RECIPES, REPLAY } from 'arm/training/constants';
import { play } from 'arm/training/set/cells';
import { needs } from 'arm/training/set/needs';
import { most } from 'arm/training/set/stock';

import { ARM, FLOOR } from './floor';

const SECONDS = 30;

const sample = () => {
  const records = Math.ceil(REPLAY.at.at(-1)! / (NUMBERS.steps * NUMBERS.tick));
  const queue: string[] = [];
  const built = floor({
    preset: FLOOR,
    pick: (ids) => {
      queue.push(...ids);

      return ids;
    },
  });
  const cells = play({
    floor: built,
    from: { floor: { preset: FLOOR.id }, queue, build: 0 },
    seconds: SECONDS,
    marks: [],
  })
    .filter(({ origin, job }) => {
      return origin.arm === ARM && origin.time === job.start;
    })
    .slice(0, REPLAY.cells)
    .map((cell) => {
      return { ...cell, moving: cell.moving.slice(0, records) };
    });
  const stock = most(cells.map(needs));
  const missing = Object.entries(stock)
    .filter(([, count]) => {
      return typeof count === 'number'
        ? count === 0
        : count.length < RECIPES.obstacles.cone.sizes.length;
    })
    .map(([kind]) => {
      return kind;
    });

  if (cells.length < REPLAY.cells || missing.length) {
    throw new Error(
      `The reference floor's first ${cells.length} cells hold no ${missing.join(', ')}`
    );
  }

  return cells;
};

export { sample };
