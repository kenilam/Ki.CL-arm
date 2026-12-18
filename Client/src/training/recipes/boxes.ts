import type { Obstacle, Shape } from 'arm/protocol';

import type { Step } from './types';

type Drawn = Pick<Step, 'draw'> & { settings: Step['settings']['obstacles'] };

type Sized = { size: [number, number, number]; yaw: number };

const SIZES = {
  block: ({ draw, settings: { block } }) => {
    return {
      size: [
        draw.between(block.side),
        draw.between(block.side),
        draw.between(block.side),
      ],
      yaw: draw.between([0, Math.PI]),
    };
  },
  post: ({ draw, settings: { post } }) => {
    const across = draw.between(post.across);

    return {
      size: [across, draw.between(post.height), across],
      yaw: draw.between([0, Math.PI]),
    };
  },
  wall: ({ draw, settings: { wall } }) => {
    return {
      size: [
        draw.between(wall.length),
        draw.between(wall.height),
        draw.between(wall.thickness),
      ],
      yaw: draw.between([0, Math.PI]),
    };
  },
  cone: ({ draw, settings: { cone } }) => {
    const { radius, height } = draw.pick(cone.sizes);

    return { size: [2 * radius, height, 2 * radius], yaw: 0 };
  },
} satisfies Record<Exclude<Shape, 'walker'>, (drawn: Drawn) => Sized>;

const box = ({
  shape,
  id,
  ...drawn
}: Drawn & { shape: keyof typeof SIZES; id: string }): Obstacle => {
  const {
    size: [w, h, d],
    yaw,
  } = SIZES[shape](drawn);

  return {
    id,
    shape,
    min: { x: -w / 2, y: 0, z: -d / 2 },
    max: { x: w / 2, y: h, z: d / 2 },
    yaw,
  };
};

export { box };
