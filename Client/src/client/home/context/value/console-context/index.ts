import { useEffect, useState } from 'react';

import * as consoles from 'arm/hub/console';
import * as browser from 'arm/hub/console/browser';

import { useRemote } from './remote';

// Made once, so every part listens and sends from the first render; the worker runs while the page is mounted, and remote mode moves the floor to our machines and back (D211).
const useConsoleContext = () => {
  const [hub] = useState(() => {
    return consoles.create({ start: browser.start, open: browser.open });
  });

  useEffect(() => {
    return hub.connect();
  }, [hub]);

  return { hub, remote: useRemote(hub) };
};

export { useConsoleContext };
