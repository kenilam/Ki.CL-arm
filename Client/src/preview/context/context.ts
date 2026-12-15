import { createContext } from 'react';

import type { useResizeObserver } from 'design/hooks';

type Value = Record<
  'below' | 'beside',
  ReturnType<typeof useResizeObserver<HTMLDivElement>>
>;

const Context = createContext<Value | null>(null);

export { Context, type Value };
