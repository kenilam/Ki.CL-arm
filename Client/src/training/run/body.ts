import { mujoco, type World } from 'arm/physics';

import type { Pose } from './types';

const id = ({ model }: World, name: string) => {
  const at = mujoco.mj_name2id(model, mujoco.mjtObj.mjOBJ_BODY.value, name);

  if (at < 0) {
    throw new Error(`The world has no body ${name}`);
  }

  return at;
};

const pose = ({ data }: World, at: number): Pose => {
  return {
    at: Array.from<number>(data.xpos.subarray(at * 3, at * 3 + 3)),
    turn: Array.from<number>(data.xquat.subarray(at * 4, at * 4 + 4)),
  };
};

const held = (world: World, name: string) => {
  const at = id(world, name);
  const found = [...world.cases.values()].find(({ body }) => {
    return body === at;
  });

  if (!found) {
    throw new Error(`${name} holds no case`);
  }

  return found;
};

export { held, id, pose };
