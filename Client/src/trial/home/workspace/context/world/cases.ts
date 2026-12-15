import type { World } from 'arm/trial/home/workspace/context/spec';

const cases = (state: World) => {
  return Object.values(state.cases);
};

export { cases };
