import * as chain from 'arm/model/description/chain';
import * as matrix from 'arm/model/description/chain/matrix';
import type { Asked } from 'arm/model/solvers';

const measure = ({
  description,
  target: { at, facing },
  values,
}: Omit<Asked, 'seed'> & { values: number[] }) => {
  const { link, xyz, normal, across, symmetry } = description.tool;
  const frame = chain.frames({ description, values })[link];
  const [x, y, z] = matrix.apply({ matrix: frame, point: xyz });
  const [nx, ny] = matrix.turn({ matrix: frame, direction: normal });
  const [ax, ay] = matrix.turn({ matrix: frame, direction: across });
  const period = (2 * Math.PI) / symmetry;
  // The floor's facing turns the way three.js rotation.y does, so the across axis's heading is negated.
  const turn = -Math.atan2(ax, ay) - facing;

  return [
    at.z - x,
    at.x - y,
    at.y - z,
    nx,
    ny,
    turn - period * Math.round(turn / period),
  ];
};

export { measure };
