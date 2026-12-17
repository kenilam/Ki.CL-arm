import { NUMBERS } from 'arm/policy';

import { GROUPS } from './constants';
import { mujoco } from './mujoco';
import type { World } from './types';

const { start, radius, step, offset } = NUMBERS.heights;

const span = Math.ceil(radius / step);

const LINE = Array.from({ length: 2 * span + 1 }, (_unused, index) => {
  return offset + (index - span) * step;
});

/** Where each height ray stands, in MuJoCo's axes, a row at a time across the disc the pad can reach hand down, fixed to the base (D272). */
const POINTS = LINE.flatMap((y) => {
  return LINE.filter((x) => {
    return Math.hypot(x, y) <= radius;
  }).map((x) => {
    return [x, y];
  });
});

const SEEN = [0, 1, 2, 3, 4, 5].map((group) => {
  return Number(group !== GROUPS.arm);
});

/** What each height ray meets first on its way down from `start`, the arm and the case it holds left out (D268, D280): the geom, or -1, and its height. */
const heights = ({ model, data }: World) => {
  const geom = new mujoco.IntBuffer(1);
  const hits = POINTS.map(([x, y]) => {
    const distance = mujoco.mj_ray(
      model,
      data,
      [x, y, start],
      [0, 0, -1],
      SEEN,
      true,
      -1,
      geom,
      null
    );
    const [hit] = geom.GetView();

    return { geom: hit, height: hit < 0 ? 0 : start - distance };
  });

  geom.delete();

  return hits;
};

export { heights, POINTS };
