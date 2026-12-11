import { createContext } from 'react';

import type { useGraph } from './use-graph';

const Context = createContext<ReturnType<typeof useGraph> | null>(null);

export { Context };
