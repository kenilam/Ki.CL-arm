import type { Layout } from 'arm/grid/layout';
import type { Case, Extent, Spot, World } from 'arm/station/spec';

import type { edges } from './edges';

type Edges = ReturnType<typeof edges>;

/** What a search for places works from: the cell, the case to place and the rest, as boxes and as solids it can't pass through. */
type Search = {
  layout: Layout;
  state: World;
  own: Case;
  others: Case[];
  boxes: Extent[];
  solids: Extent[];
  reserved: string[];
};

/** A place with what it's ranked by. */
type Ranked = Spot & { rank: number[] };

export type { Edges, Ranked, Search };
