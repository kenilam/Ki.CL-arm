import { createContext } from 'react';

import type { useKind } from './use-kind';

const Context = createContext<ReturnType<typeof useKind> | null>(null);

export { Context };
