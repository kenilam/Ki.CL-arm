import { mujoco } from './mujoco';
import type { World } from './types';

/** Stands every case welded to the pad where its weld holds it, for an arm placed by hand: what the pad holds goes with it. */
const carry = (world: World) => {
  const { model, data, cases, pad } = world;
  const stride = model.eq_data.length / model.neq;
  const buffers = [3, 4].map((size) => {
    return new mujoco.DoubleBuffer(size);
  });
  const [at, turn] = buffers;

  [...cases.values()]
    .filter(({ weld }) => {
      return data.eq_active[weld];
    })
    .forEach(({ body, weld }) => {
      const held = model.eq_data.subarray(weld * stride, weld * stride + 10);

      mujoco.mju_mulPose(
        at,
        turn,
        Array.from<number>(data.xpos.subarray(pad * 3, pad * 3 + 3)),
        Array.from<number>(data.xquat.subarray(pad * 4, pad * 4 + 4)),
        Array.from<number>(held.subarray(3, 6)),
        Array.from<number>(held.subarray(6, 10))
      );
      data.qpos.set(
        [...at.GetView(), ...turn.GetView()],
        model.jnt_qposadr[model.body_jntadr[body]]
      );
    });
  buffers.forEach((buffer) => {
    return buffer.delete();
  });
};

export { carry };
