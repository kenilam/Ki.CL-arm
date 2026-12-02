import type { World } from 'arm/station/spec';

/** The cell with `id` gone, as a case set on the belt leaves it. */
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
