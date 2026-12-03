import { useEffect, useRef } from 'react';

import type { useConsoleContext } from 'arm/client/home/context/console-context';

// Read every frame by each obstacle's glow, so a ref: each refused case, by arm, with the obstacles in its way.
const useRefusalsContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const refusals = useRef(new Map<string, string[]>());

  useEffect(() => {
    return hub?.listen((message) => {
      if (message.type !== 'event') {
        return;
      }

      const { arm, event } = message;

      if (event.type === 'refuse') {
        refusals.current.set(`${arm}:${event.target}`, event.across);

        return;
      }

      if (event.type === 'unpark') {
        refusals.current.delete(`${arm}:${event.target}`);
      }
    });
  }, [hub]);

  return { refusals };
};

export { useRefusalsContext };
