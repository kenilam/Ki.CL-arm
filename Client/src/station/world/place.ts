import type { Point } from 'arm/protocol';
import type { World } from 'arm/station/spec';

/**
 * The cell with `id` set down with its centre at `at`, the pad facing
 * `facing`. Set down square, a case turned a quarter swaps its sides; any
 * other turn is kept as its yaw.
 */
const place = <Cell extends Pick<World, 'cases'>>(
  state: Cell,
  id: string,
  at: Point,
  facing: number
): Cell => {
  const own = state.cases[id];
  const [w, h, d] = own.size;
  const quarter = Math.round(facing / (Math.PI / 2));
  const square = Math.abs(facing - quarter * (Math.PI / 2)) < 1e-6;
  const turned = square && quarter % 2 !== 0;

  return {
    ...state,
    cases: {
      ...state.cases,
      [id]: {
        ...own,
        at,
        size: turned ? [d, h, w] : [w, h, d],
        yaw: square ? 0 : facing,
      },
    },
  };
};

export { place };
