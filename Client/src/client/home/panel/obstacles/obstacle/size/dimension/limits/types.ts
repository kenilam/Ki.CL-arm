type Dimension = 'width' | 'height' | 'depth' | 'radius';

type Reach = Partial<Record<'x' | 'z', { low: number; high: number }>>;

export type { Dimension, Reach };
