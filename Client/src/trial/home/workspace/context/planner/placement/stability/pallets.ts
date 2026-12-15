import {
  BUFFER,
  INCOMING,
  PALLET,
} from 'arm/trial/home/workspace/context/layout';

const PALLETS = [...INCOMING, BUFFER.position].map(([x, , z]) => {
  return {
    x: [x - PALLET.size[0] / 2, x + PALLET.size[0] / 2] as const,
    z: [z - PALLET.size[2] / 2, z + PALLET.size[2] / 2] as const,
  };
});

export { PALLETS };
