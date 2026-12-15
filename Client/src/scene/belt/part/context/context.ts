import { createContext } from 'react';

import type { Part } from 'arm/scene/belt/parts';

type Value = Part & { turn: number };

const Context = createContext<Value | null>(null);

export { Context, type Value };
