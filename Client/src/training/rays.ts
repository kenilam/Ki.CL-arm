import * as physics from 'arm/physics';
import type { Solids } from 'arm/protocol';
import { run } from 'arm/training/run';

import { pick } from './pick';
import { fresh } from './scene';

const named = ({ model }: physics.World, geom: number) => {
  const { mujoco } = physics;
  const { mjOBJ_BODY, mjOBJ_GEOM } = mujoco.mjtObj;
  const name = mujoco.mj_id2name(model, mjOBJ_GEOM.value, geom);

  // For a geom with no name, MuJoCo's WebAssembly build gives the first bytes of its memory rather than null.
  return mujoco.mj_name2id(model, mjOBJ_GEOM.value, name) === geom
    ? name
    : mujoco.mj_id2name(model, mjOBJ_BODY.value, model.geom_bodyid[geom]);
};

/** The height rays the policy reads (D281), cast while the arm holds the top case up off its pile, so the arm and the case it holds are left out. */
const rays = ({ solids, world }: { solids: Solids; world: physics.World }) => {
  const carrying = fresh({ solids });
  const all = pick({ world, payload: true });
  const commands = all.slice(
    0,
    all.findIndex((command) => {
      return command.do === 'hold' && command.note === 'carried';
    }) + 1
  );

  run({ world: carrying, commands });

  const hits = physics.heights(carrying).map(({ geom, height }) => {
    return geom < 0
      ? { hit: null, height: null }
      : { hit: named(carrying, geom), height };
  });

  physics.free(carrying);

  return { commands, hits };
};

export { rays };
