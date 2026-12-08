import type { consoles } from 'arm/hub';

import { useKept } from './use-kept';
import { useOrigins } from './use-origins';
import { useSearch } from './use-search';
import { useStore } from './use-store';

// The log's runs, the playing one and those kept from before, and its search, which the address holds.
const useLogContext = (hub: consoles.Console) => {
  const { begin, log, set, write } = useStore();

  useKept({ log, set });

  return { begin, log, write, ...useOrigins(hub), ...useSearch(hub) };
};

export { useLogContext };
export type { From, Line, Run } from './types';
