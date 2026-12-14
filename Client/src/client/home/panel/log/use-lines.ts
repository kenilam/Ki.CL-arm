import { useSyncExternalStore } from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { useMatch } from './use-match';

// The playing run's lines that show, and the past runs with a line that shows (D143).
const useLines = () => {
  const { log } = useHomeContext();
  const { filtered, match } = useMatch();
  const { live, past } = useSyncExternalStore(log.subscribe, log.read);

  return {
    filtered,
    lines: match(live?.lines ?? []),
    past: past.filter((run) => {
      return match(run.lines).length;
    }),
  };
};

export { useLines };
