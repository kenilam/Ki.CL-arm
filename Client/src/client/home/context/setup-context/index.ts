import { useEffect, useState } from 'react';

import type { useConsoleContext } from 'arm/client/home/context/console-context';

import { SETUPS } from './setups';

const useSetupContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const [setup] = useState(SETUPS[0]);

  useEffect(() => {
    hub?.send({ type: 'floor', floor: setup });
  }, [hub, setup]);

  return { setup };
};

export { useSetupContext };
