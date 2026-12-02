import { useEffect, useState } from 'react';

import * as consoles from 'arm/hub/console';

// Opened in the effect, so a mount, unmount and mount again in development gets a live hub each time.
const useConsoleContext = () => {
  const [hub, setHub] = useState<consoles.Console | null>(null);

  useEffect(() => {
    const opened = consoles.open();

    setHub(opened);

    return () => {
      opened.close();
    };
  }, []);

  return { hub };
};

export { useConsoleContext };
