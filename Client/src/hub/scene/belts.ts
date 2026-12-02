import type { Box } from 'arm/protocol';
import { type Layout, onBelt } from 'arm/grid/layout';
import { DECK } from 'arm/station/constants';

/**
 * The belt under each spot in the arm's cell where a case stands on it: the pick zone at the end of a
 * line, and this arm's drops. A square of the belt's width there, its top at the belt's height. The
 * whole run is not sent: a straight belt on a slant would be a box across half the cell.
 */
const belts = ({ belts: lines }: Layout): Box[] => {
  return lines.flatMap((belt) => {
    return [
      ...(belt.end ? [['pick', belt.pick]] : []),
      ...belt.drops.map((at, index) => {
        return [`drop-${index}`, at];
      }),
    ].map(([name, distance]) => {
      const { x, z } = onBelt(belt, distance as number);
      const half = belt.width / 2;

      return {
        id: `belt:${belt.id}:${name}`,
        min: { x: x - half, y: belt.height - DECK, z: z - half },
        max: { x: x + half, y: belt.height, z: z + half },
      };
    });
  });
};

export { belts };
