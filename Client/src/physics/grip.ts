import { GROUPS } from './constants';
import { mujoco } from './mujoco';
import type { World } from './types';

const pose = ({ data }: World, body: number) => {
  return {
    at: Array.from<number>(data.xpos.subarray(body * 3, body * 3 + 3)),
    turn: Array.from<number>(data.xquat.subarray(body * 4, body * 4 + 4)),
  };
};

/**
 * Welds case `id` to the pad as it stands against it. Its weight comes off
 * the motors, as a real arm's controller is told its payload, so the joints
 * settle where they're sent with a case as without one. It joins the arm's
 * ray group while it's held (D268).
 */
const grip = ({ world, id }: { world: World; id: string }) => {
  const { model, data, cases, pad } = world;
  const held = [...cases.values()].find((one) => {
    return one.id === id;
  });

  if (!held) {
    return;
  }

  const from = pose(world, pad);
  const to = pose(world, held.body);
  const buffers = [3, 4, 3, 4].map((size) => {
    return new mujoco.DoubleBuffer(size);
  });
  const [at, turn, relative, turned] = buffers;

  mujoco.mju_negPose(at, turn, from.at, from.turn);
  mujoco.mju_mulPose(
    relative,
    turned,
    Array.from(at.GetView()),
    Array.from(turn.GetView()),
    to.at,
    to.turn
  );
  // A weld's numbers start with its anchor, then the pose it holds, then its torque scale; how many each has differs between MuJoCo's versions.
  model.eq_data.set(
    [0, 0, 0, ...relative.GetView(), ...turned.GetView(), 1],
    held.weld * (model.eq_data.length / model.neq)
  );
  data.eq_active[held.weld] = 1;
  model.body_gravcomp[held.body] = 1;
  model.geom_group[model.body_geomadr[held.body]] = GROUPS.arm;
  buffers.forEach((buffer) => {
    return buffer.delete();
  });
};

export { grip };
