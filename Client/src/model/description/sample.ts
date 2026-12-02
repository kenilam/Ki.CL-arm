import { movable, type Description } from 'arm/model/description';

const random = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

const sample = (description: Description, count: number, seed = 7) => {
  const next = random(seed);

  return Array.from({ length: count }, () => {
    return movable(description).map(({ limit }) => {
      const lower = limit?.lower ?? -Math.PI;
      const upper = limit?.upper ?? Math.PI;

      return lower + (upper - lower) * next();
    });
  });
};

export { sample };
