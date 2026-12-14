import { useEffect, useState } from 'react';

import * as consoles from 'arm/hub/console';
import * as browser from 'arm/hub/console/browser';

// Made once, so every part listens and sends from the first render; the worker runs while the page is mounted.
const useConsoleContext = () => {
  const [hub] = useState(() => {
    return consoles.create({ start: browser.start, open: browser.open });
  });

  useEffect(() => {
    return hub.connect();
  }, [hub]);

  return { hub };
};

export { useConsoleContext };
