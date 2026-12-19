import * as physics from 'arm/physics';
import type { Cell } from 'arm/training/set/cells';

const label = ({
  world,
  cell,
  geom,
}: {
  world: physics.World;
  cell: Cell;
  geom: number;
}) => {
  const { model, cases, obstacles, spares, shown } = world;
  const { mujoco } = physics;
  const spare = spares.findIndex((one) => {
    return one.geom === geom;
  });
  const name = mujoco.mj_id2name(model, mujoco.mjtObj.mjOBJ_GEOM.value, geom);
  const [kind, index] = name.split('-');
  const standing: Record<string, { id: string }[]> = {
    pallet: cell.world.pallets,
    belt: cell.world.belts,
  };

  return (
    cases.get(geom)?.id ??
    obstacles.get(geom) ??
    [...shown].find(([, at]) => {
      return at === spare;
    })?.[0] ??
    standing[kind]?.[Number(index)]?.id ??
    name
  );
};

export { label };
