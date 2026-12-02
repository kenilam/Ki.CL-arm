import type { Box } from 'arm/protocol';
import { type Layout, PALLET } from 'arm/grid/layout';
import { DECK } from 'arm/station/constants';

/** Every pallet in a layout as a box in the arm's frame, deck included: the buffer and the ones on slots. */
const pallets = ({ buffer, pallets: standing }: Layout): Box[] => {
  return [
    ...standing.map(({ id, at }) => {
      return { id, at };
    }),
    ...(buffer ? [{ id: 'buffer', at: buffer }] : []),
  ].map(({ id, at: [x, y, z] }) => {
    return {
      id: `pallet:${id}`,
      min: { x: x - PALLET.size[0] / 2, y, z: z - PALLET.size[2] / 2 },
      max: {
        x: x + PALLET.size[0] / 2,
        y: y + DECK,
        z: z + PALLET.size[2] / 2,
      },
    };
  });
};

export { pallets };
