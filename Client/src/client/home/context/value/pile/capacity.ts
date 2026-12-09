import { build } from './build';

// The most cases a pile holds: its case sizes come from its seed, so each slot's differs.
const capacity = ({ id, seed }: { id: string; seed?: string }) => {
  return build({ id, seed, count: Infinity }).length;
};

export { capacity };
