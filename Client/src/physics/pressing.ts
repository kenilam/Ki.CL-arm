import { STROKE } from './constants';
import { mujoco } from './mujoco';
import type { World } from './types';

/** Whether the pad presses on case `target`, in the world as a body of its own: a face of the pad within the cup's `STROKE` of it (D176). */
const pressing = ({
  world: { model, data, cases, pad },
  target,
}: {
  world: World;
  target: string;
}) => {
  const aimed = [...cases].find(([, { id }]) => {
    return id === target;
  })?.[0];

  if (aimed === undefined) {
    return false;
  }

  return Array.from({ length: model.ngeom }, (_unused, geom) => {
    return geom;
  }).some((geom) => {
    return (
      model.geom_bodyid[geom] === pad &&
      mujoco.mj_geomDistance(model, data, geom, aimed, STROKE, null) <= STROKE
    );
  });
};

export { pressing };
