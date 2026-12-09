import { createContext } from 'react';

import type { useValue } from './use-value';

const Context = createContext<ReturnType<typeof useValue> | null>(null);

export { Context };
