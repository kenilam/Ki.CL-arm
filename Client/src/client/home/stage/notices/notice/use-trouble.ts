import { useSyncExternalStore } from 'react';

import { named } from 'arm/client/home/context';
import { hasStatus } from 'arm/client/home/say';

import { useStageContext } from 'arm/client/home/stage/context';

import { worst } from './worst';

// What the arm's badge shows (D142): a state while it lasts before any moment, and a moment only if it has words for its status. It's named as the floor stands now; nothing once what it names is gone.
const useTrouble = (arm: string) => {
  const home = useStageContext();
  const { moments = [], states = new Map() } =
    useSyncExternalStore(home.troubles.subscribe, home.troubles.read).get(
      arm
    ) ?? {};
  const line =
    worst([...states.values()]) ??
    worst(
      moments.filter(({ key }) => {
        return hasStatus(key);
      })
    );
  const names = line && named({ ...home, ...line, arm });

  return line && names ? { level: line.level, line: { ...line, names } } : null;
};

export { useTrouble };
