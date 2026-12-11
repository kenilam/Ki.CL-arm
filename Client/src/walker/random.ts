import type { Walker } from './types';

/** Seeded from the id, so the same floor walks the same way on any machine (D177). */
const seed = (id: Walker['id']) => {
  return [...id].reduce((hash, char) => {
    return Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  }, 2166136261);
};

const draw = (walker: Pick<Walker, 'seed'>) => {
  walker.seed = (walker.seed + 0x6d2b79f5) >>> 0;

  const mixed = Math.imul(walker.seed ^ (walker.seed >>> 15), walker.seed | 1);
  const more = mixed ^ (mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61));

  return ((more ^ (more >>> 14)) >>> 0) / 4294967296;
};

const between = ({
  walker,
  range: [low, high],
}: {
  walker: Pick<Walker, 'seed'>;
  range: [number, number];
}) => {
  return low + (high - low) * draw(walker);
};

export { between, draw, seed };
