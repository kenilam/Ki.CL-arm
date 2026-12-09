import type { Asked } from './types';
import { ways } from './ways';

/*
 * No way: the obstacles to blame are those that alone stand in the way of
 * a way, so moving any one of them would open it. When none does, they
 * block it together, and every obstacle the ways meet is to blame (D158).
 * Each way is traced, collecting what it meets, rather than searched again
 * without each obstacle; the first look gives a way up once two are in it.
 */
const blame = (asked: Asked) => {
  const alone = ways(asked, 1).filter((found) => {
    return found.size === 1;
  });
  const named = new Set(
    (alone.length ? alone : ways(asked, Infinity)).flatMap((found) => {
      return [...found];
    })
  );

  return asked.surroundings.obstacles
    .filter(({ id }) => {
      return named.has(id);
    })
    .map(({ id }) => {
      return id;
    });
};

export { blame };
