import type { MainModule } from '@mujoco/mujoco';

/** MuJoCo once `load` has finished, so a thread that never steps a world never fetches it. */
let mujoco: MainModule;

const load = async () => {
  const { default: loadMujoco } = await import('@mujoco/mujoco');

  mujoco ??= await loadMujoco();
};

export { load, mujoco };
