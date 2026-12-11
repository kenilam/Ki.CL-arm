import { createContext } from 'react';

import type { useAsking } from './use-asking';

const Context = createContext<ReturnType<typeof useAsking> | null>(null);

export { Context };
