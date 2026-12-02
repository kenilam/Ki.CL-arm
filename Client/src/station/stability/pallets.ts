import { type Layout, PALLET } from 'arm/grid/layout';

/** Every pallet's edges from above: the incoming ones and the buffer. */
const pallets = ({ buffer, pallets: incoming }: Layout) => {
  return [
    ...incoming.map(({ at }) => {
      return at;
    }),
    ...(buffer ? [buffer] : []),
  ].map(([x, , z]) => {
    return {
      x: [x - PALLET.size[0] / 2, x + PALLET.size[0] / 2] as const,
      z: [z - PALLET.size[2] / 2, z + PALLET.size[2] / 2] as const,
    };
  });
};

export { pallets };
