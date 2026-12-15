import { createContext } from 'react';

import type { useCase } from './use-case';

const Context = createContext<ReturnType<typeof useCase> | null>(null);

export { Context };
