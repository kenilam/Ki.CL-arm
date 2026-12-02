import type { Point } from 'arm/protocol';
import type { World } from 'arm/station/spec';

/** The cell with `id` moved so its centre is at `at`. Nothing else changes. */
const move = (state: World, id: string, at: Point): World => {
  return {
    ...state,
    cases: { ...state.cases, [id]: { ...state.cases[id], at } },
  };
};

export { move };
