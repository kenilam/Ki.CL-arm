import { createContext } from 'react';

import type { Solid } from 'arm/trial/home/workspace/context';

import type { useSize } from './use-size';

const Context = createContext<
  (Pick<Solid, 'id'> & { size: ReturnType<typeof useSize> }) | null
>(null);

export { Context };
