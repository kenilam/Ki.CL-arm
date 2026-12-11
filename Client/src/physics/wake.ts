import type { Solids } from 'arm/protocol';

import { still } from './still';
import type { World } from './types';

// MuJoCo is z up: the arm's x, y and z are its y, z and x.
/**
 * Puts `box` in the world on a parked case body: sized, weighted and with
 * the inertia of a solid box of its mass, as building the world would make
 * it, standing still at its record with gravity on (D184). MuJoCo works out
 * a body's mass, inertia and bounds when it builds the world, and keeps
 * them in several places; each is written here, or the body falls and
 * collides as the box it was built as.
 */
const wake = ({
  world,
  box: { id, min, max, yaw = 0, mass, propped },
}: {
  world: World;
  box: Solids['cases'][number];
}) => {
  const { model, cases, parked } = world;
  const { geom, body, weld } = parked.pop()!;
  const [x, y, z] = propped?.size ?? [
    max.x - min.x,
    max.y - min.y,
    max.z - min.z,
  ];
  const half = [z / 2, x / 2, y / 2];
  const [a, b, c] = half.map((one) => {
    return one * one;
  });
  const inertia = [b + c, a + c, a + b].map((sum) => {
    return (mass * sum) / 3;
  });
  const dof = model.jnt_dofadr[model.body_jntadr[body]];
  const turning =
    inertia.reduce((sum, one) => {
      return sum + 1 / one;
    }, 0) / 3;

  model.geom_size.set(half, geom * 3);
  model.geom_rbound[geom] = Math.hypot(...half);
  model.geom_aabb.set([0, 0, 0, ...half], geom * 6);
  model.bvh_aabb.set([0, 0, 0, ...half], model.body_bvhadr[body] * 6);
  model.body_mass[body] = mass;
  model.body_subtreemass[body] = mass;
  model.body_inertia.set(inertia, body * 3);
  model.body_invweight0.set([1 / mass, turning], body * 2);
  model.dof_invweight0.set(
    [1 / mass, 1 / mass, 1 / mass, turning, turning, turning],
    dof
  );
  model.dof_M0.set([mass, mass, mass, ...inertia], dof);
  model.body_gravcomp[body] = 0;
  still({
    world,
    body,
    centre: {
      x: (min.x + max.x) / 2,
      y: (min.y + max.y) / 2,
      z: (min.z + max.z) / 2,
    },
    yaw,
    quaternion: propped?.quaternion,
  });
  cases.set(geom, { id, body, weld });
};

export { wake };
