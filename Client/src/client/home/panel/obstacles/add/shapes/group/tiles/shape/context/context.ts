import { createContext } from 'react';

import type { useShape } from './use-shape';

const Context = createContext<ReturnType<typeof useShape> | null>(null);

export { Context };
