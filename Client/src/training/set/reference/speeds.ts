import type * as physics from 'arm/physics';
import type { Point } from 'arm/protocol';
import type { Cell } from 'arm/training/set/cells';

// MuJoCo is z up: its x, y and z are the arm's z, x and y.
const turned = ({ x, y, z }: Point) => {
  return [z, x, y];
};

const speeds = ({
  world: { model, data, cases: held },
  cases,
}: {
  world: physics.World;
  cases: Cell['world']['cases'];
}) => {
  const bodies = new Map(
    [...held.values()].map(({ id, body }) => {
      return [id, body];
    })
  );

  cases.forEach(({ id, velocity, spin }) => {
    const body = bodies.get(id)!;
    const dof = model.jnt_dofadr[model.body_jntadr[body]];
    const axes = data.xmat.subarray(body * 9, body * 9 + 9);
    const about = turned(spin);
    // A free body's spin is kept about its own axes, so it's turned into them.
    const local = [0, 1, 2].map((column) => {
      return [0, 1, 2].reduce((sum, row) => {
        return sum + axes[row * 3 + column] * about[row];
      }, 0);
    });

    data.qvel.set([...turned(velocity), ...local], dof);
  });
};

export { speeds };
