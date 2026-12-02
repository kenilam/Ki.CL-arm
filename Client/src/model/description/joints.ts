import type { Description } from 'arm/model/description';

const movable = ({ description }: { description: Description }) => {
  return description.joints.filter(({ type }) => {
    return type !== 'fixed';
  });
};

const within = ({
  description,
  values,
}: {
  description: Description;
  values: number[];
}) => {
  return movable({ description }).every(({ limit }, index) => {
    const value = values[index];

    return (
      Number.isFinite(value) &&
      (limit?.lower === undefined || value >= limit.lower - 1e-9) &&
      (limit?.upper === undefined || value <= limit.upper + 1e-9)
    );
  });
};

const clamp = ({
  description,
  values,
}: {
  description: Description;
  values: number[];
}) => {
  return movable({ description }).map(({ limit }, index) => {
    return Math.min(
      limit?.upper ?? Infinity,
      Math.max(limit?.lower ?? -Infinity, values[index])
    );
  });
};

const middle = ({ description }: { description: Description }) => {
  return movable({ description }).map(({ limit }) => {
    return ((limit?.lower ?? 0) + (limit?.upper ?? 0)) / 2;
  });
};

const sample = ({
  description,
  count,
  seed = 7,
}: {
  description: Description;
  count: number;
  seed?: number;
}) => {
  let state = seed;

  return Array.from({ length: count }, () => {
    return movable({ description }).map(({ limit }) => {
      const lower = limit?.lower ?? -Math.PI;
      const upper = limit?.upper ?? Math.PI;

      state = (state * 1664525 + 1013904223) % 4294967296;

      return lower + (upper - lower) * (state / 4294967296);
    });
  });
};

export { clamp, middle, movable, sample, within };
