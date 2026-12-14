import { built } from './built';
import { mujoco } from './mujoco';
import type { Saved, World } from './types';

/** The world `save` gave, made again on this thread. */
const restore = ({ model: bytes, state, ...rest }: Saved): World => {
  const files = new mujoco.MjVFS();

  files.addBuffer('saved.mjb', bytes);

  const model = mujoco.MjModel.from_binary_path('saved.mjb', files);

  files.delete();

  const data = new mujoco.MjData(model);
  const kind = mujoco.mjtState.mjSTATE_INTEGRATION.value;

  mujoco.mj_setState(model, data, state, kind);
  mujoco.mj_forward(model, data);
  built.count += 1;

  return { ...rest, model, data };
};

export { restore };
