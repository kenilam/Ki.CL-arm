import type { World } from './types';

/** How many bytes MuJoCo's heap on this thread holds. Every world on a thread lives on it, and each array a world hands out is a view on it. */
const heap = ({ data }: World): number => {
  return data.qpos.buffer.byteLength;
};

export { heap };
