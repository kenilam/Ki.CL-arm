import type { Obstacle } from 'arm/protocol';

type Dimension = 'width' | 'height' | 'depth' | 'radius';

type Reach = Partial<Record<'x' | 'z', { low: number; high: number }>>;

/** `box` as the visitor put it, and `standing` where it stands now: a walker has walked on since (D188). */
type Props = {
  box: Obstacle;
  standing: Obstacle;
  dimension: Dimension;
  reach: Reach;
};

export type { Dimension, Props, Reach };
