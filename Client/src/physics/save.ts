import { mujoco } from './mujoco';
import type { Saved, World } from './types';

/**
 * What it takes to make `world` again exactly, on this thread or another:
 * MuJoCo's model as it stands, with every change made to it since it was
 * built, such as a weld's gravity compensation or a walker's size, and
 * everything its next step starts from.
 */
const save = (world: World): Saved => {
  const { model, data, ...rest } = world;
  const kind = mujoco.mjtState.mjSTATE_INTEGRATION.value;
  const bytes = new mujoco.Uint8Buffer(Number(mujoco.mj_sizeModel(model)));
  const state = new mujoco.DoubleBuffer(mujoco.mj_stateSize(model, kind));

  mujoco.mj_saveModel(model, null, bytes);
  mujoco.mj_getState(model, data, state, kind);

  const saved = {
    ...structuredClone(rest),
    model: new Uint8Array(bytes.GetView()),
    state: Array.from<number>(state.GetView()),
  };

  bytes.delete();
  state.delete();

  return saved;
};

export { save };
