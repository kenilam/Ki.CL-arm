import { TICK } from './constants';
import type { World } from './types';

/** Carries each person walking near the arm along their velocity for one step (D188). */
const stride = ({ data, walkers, walking }: World) => {
  walking.forEach(({ index, velocity }) => {
    const at = walkers[index].mocap * 3;

    velocity.forEach((speed, axis) => {
      data.mocap_pos[at + axis] += speed * TICK;
    });
  });
};

export { stride };
