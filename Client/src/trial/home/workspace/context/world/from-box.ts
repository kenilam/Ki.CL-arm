import type { Box } from 'arm/trial/home/workspace/context/box';
import type { Case } from 'arm/trial/home/workspace/context/spec';

const fromBox = ({ id, mass, position, size, yaw }: Box): Case => {
  const turned = Math.abs(Math.sin(yaw)) > 0.5;
  const [width, height, depth] = size;

  return {
    id,
    mass,
    size: turned ? [depth, height, width] : [width, height, depth],
    at: { x: position[0], y: position[1], z: position[2] },
  };
};

export { fromBox };
