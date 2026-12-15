// Protocol
import type { Box, Walking } from 'arm/protocol';

// Grid
import { SIDES, type Side } from 'arm/grid/hex';
import { type Layout, own, PALLET, slot, type Vector } from 'arm/grid/layout';

// Walker
import { radius } from 'arm/walker/radius';

/** How far past each pallet's edge the camera sees, in metres. */
const MARGIN = 0.15;

type Area = { x: [number, number]; z: [number, number] };

/** What the overhead camera covers of a pallet's place, from above: the pallet and a margin. */
const area = ([x, , z]: Vector): Area => {
  return {
    x: [x - PALLET.size[0] / 2 - MARGIN, x + PALLET.size[0] / 2 + MARGIN],
    z: [z - PALLET.size[2] / 2 - MARGIN, z + PALLET.size[2] / 2 + MARGIN],
  };
};

const meets = ({ x, z }: Area, { min, max }: Pick<Box, 'min' | 'max'>) => {
  return min.x < x[1] && max.x > x[0] && min.z < z[1] && max.z > z[0];
};

/** What the overhead camera covers: every pallet, the buffer and the cell's own empty slots (D243). */
const view = (layout: Layout) => {
  return [
    ...layout.pallets.map(({ at }) => {
      return at;
    }),
    ...(layout.buffer ? [layout.buffer] : []),
    ...SIDES.filter((side) => {
      return own(layout, side);
    }).map(slot),
  ].map(area);
};

/**
 * The obstacles the overhead 3D camera sees before an arm moves: anything
 * over or beside the pallets. The hub starts out knowing these; the arms'
 * own sensors find the rest on the way and report them.
 */
const vision = (layout: Layout, boxes: Box[]) => {
  return boxes
    .filter((box) => {
      return view(layout).some((seen) => {
        return meets(seen, box);
      });
    })
    .map(({ id }) => {
      return id;
    });
};

/** What the camera sees standing on an empty slot: the obstacles, and the walkers, which it sees only as being there, never as something to plan round (D243). */
const onSlot = ({
  side,
  boxes,
  walking,
}: {
  side: Side;
  boxes: Box[];
  walking: Walking[];
}) => {
  const seen = area(slot(side));

  return {
    obstacles: boxes
      .filter((box) => {
        return meets(seen, box);
      })
      .map(({ id }) => {
        return id;
      }),
    walkers: walking
      .filter(({ at, height }) => {
        const reach = radius({ height });

        return meets(seen, {
          min: { x: at.x - reach, y: 0, z: at.z - reach },
          max: { x: at.x + reach, y: height, z: at.z + reach },
        });
      })
      .map(({ id }) => {
        return id;
      }),
  };
};

export { onSlot, vision };
