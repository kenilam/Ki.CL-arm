import * as random from './random';
import type { Walker } from './types';

const create = ({
  id,
  at,
  height,
}: Pick<Walker, 'id' | 'at' | 'height'>): Walker => {
  return {
    id,
    at,
    height,
    heading: 0,
    moving: false,
    state: 'waiting',
    goal: null,
    path: [],
    left: 0,
    leaving: false,
    avoid: [],
    seed: random.seed(id),
    searches: 0,
  };
};

export { create };
