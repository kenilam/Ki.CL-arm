import { centre, RADIUS } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import type { landings } from 'arm/edits';
import { corners } from 'arm/scene';

import type { useHomeContext } from 'arm/client/home/context';

type Spots = ReturnType<typeof useHomeContext>['spots'];

type Point = [number, number, number];

// Above the slots' own outlines, so the spot's shows over them.
const LIFT = 0.006;

// Each side as its own pair of ends, so several outlines draw as one set of segments.
const edges = (points: Point[]) => {
  return points.slice(1).flatMap((point, at) => {
    return [points[at], point];
  });
};

// The floor a belt covers.
const covers = (drawn: layout.Line) => {
  const middle = layout.onLine(drawn, (drawn.start + drawn.end) / 2);
  const along = (drawn.end - drawn.start) / 2;
  const across = drawn.width / 2;
  const [cos, sin] = [Math.cos(drawn.heading), Math.sin(drawn.heading)];

  return [
    [-along, -across],
    [along, -across],
    [along, across],
    [-along, across],
    [-along, -across],
  ].map(([u, v]) => {
    return [
      middle.x + u * cos - v * sin,
      LIFT,
      middle.z + u * sin + v * cos,
    ] as Point;
  });
};

// Where a dragged pallet, belt or unit would land (D117, D121, D125).
const OUTLINES = {
  pallet: ({ centre: at }: Pick<Spots['pallet'][number], 'centre'>) => {
    return edges(
      corners({ radius: layout.FINE / (Math.sqrt(3) / 2), at, lift: LIFT })
    );
  },
  belt: ({ drawn }: Pick<Spots['belt'][number], 'drawn'>) => {
    return edges(covers(drawn));
  },
  unit: ({
    cells,
    drawn,
  }: Pick<
    NonNullable<ReturnType<ReturnType<typeof landings.unit>>>,
    'cells' | 'drawn'
  >) => {
    return [
      ...cells.flatMap(({ hex }) => {
        return edges(corners({ radius: RADIUS, at: centre(hex), lift: LIFT }));
      }),
      ...drawn.flatMap((one) => {
        return edges(covers(one));
      }),
    ];
  },
};

export { OUTLINES };
