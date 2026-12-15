import type { World } from 'arm/trial/home/workspace/context/spec';

const remove = (state: World, id: string): World => {
  return {
    ...state,
    cases: Object.fromEntries(
      Object.entries(state.cases).filter(([key]) => {
        return key !== id;
      })
    ),
  };
};

export { remove };
