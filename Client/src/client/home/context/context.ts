import { createContext } from 'react';

import type { useValue } from './value';

// Made in a module of its own, which a change to the provider never reloads, so every part keeps reading the provider's context through a hot reload.
const Context = createContext<ReturnType<typeof useValue> | null>(null);

export { Context };
