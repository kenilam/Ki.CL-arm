import type { World } from './types';

/** Gives back what `world` holds in MuJoCo's memory, which no garbage collector reaches. */
const free = ({ model, data }: World) => {
  data.delete();
  model.delete();
};

export { free };
