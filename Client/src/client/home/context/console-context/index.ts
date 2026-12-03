import { useEffect, useState } from 'react';

import * as consoles from 'arm/hub/console';

// Made once, so every part listens and sends from the first render; the worker runs while the page is mounted.
const useConsoleContext = () => {
  const [hub] = useState(consoles.create);

  useEffect(() => {
    return hub.connect();
  }, [hub]);

  return { hub };
};

export { useConsoleContext };
