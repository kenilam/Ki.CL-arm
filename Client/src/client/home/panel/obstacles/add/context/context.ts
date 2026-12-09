import { createContext } from 'react';

import type { useFits } from './use-fits';

const Context = createContext<{ fits: ReturnType<typeof useFits> } | null>(
  null
);

export { Context };
