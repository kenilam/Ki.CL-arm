import { BUFFER, PALLET } from 'arm/trial/home/workspace/context/layout';

const EDGES = {
  x: [
    BUFFER.position[0] - PALLET.size[0] / 2,
    BUFFER.position[0] + PALLET.size[0] / 2,
  ],
  z: [
    BUFFER.position[2] - PALLET.size[2] / 2,
    BUFFER.position[2] + PALLET.size[2] / 2,
  ],
} as const;

export { EDGES };
