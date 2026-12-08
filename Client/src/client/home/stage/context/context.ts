import { createContext } from 'react';

import type { useValue } from './use-value';

// Made in a module of its own, as the home's is, so every part keeps reading the provider's context through a hot reload.
const Context = createContext<ReturnType<typeof useValue> | null>(null);

export { Context };
