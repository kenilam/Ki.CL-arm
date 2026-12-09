import { createContext } from 'react';

import type { Case } from 'arm/station/spec';

const Context = createContext<{ cases: Case[] } | null>(null);

export { Context };
