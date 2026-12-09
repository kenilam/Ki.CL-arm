import { createContext } from 'react';

import type { useHomeContext } from 'arm/client/home/context';

type Station = ReturnType<typeof useHomeContext>['stations'][number];

const Context = createContext<{ end: string | null; station: Station } | null>(
  null
);

export { Context, type Station };
