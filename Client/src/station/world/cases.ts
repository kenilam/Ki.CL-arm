import type { World } from 'arm/station/spec';

const cases = (state: World) => {
  return Object.values(state.cases);
};

export { cases };
