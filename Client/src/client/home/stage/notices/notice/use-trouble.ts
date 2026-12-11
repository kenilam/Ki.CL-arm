import { useSyncExternalStore } from 'react';

import { named } from 'arm/client/home/context';
import { hasStatus } from 'arm/client/home/say';

import { useStageContext } from 'arm/client/home/stage/context';

import { worst } from './worst';

// A walker walled in, worded as the floor's note about it (D188).
const walling = (id: string) => {
  return {
    key: 'walled' as const,
    level: 'warning' as const,
    values: { obstacles: [id] },
    at: 0,
    id: 0,
  };
};

// What the badge of an arm or a walker shows (D142): a state while it lasts before any moment, and a moment only if it has words for its status. It's named as the floor stands now; nothing once what it names is gone.
const useTrouble = (id: string) => {
  const home = useStageContext();
  const { moments = [], states = new Map() } =
    useSyncExternalStore(home.troubles.subscribe, home.troubles.read).get(id) ??
    {};
  const walled = useSyncExternalStore(home.walkers.subscribe, () => {
    return home.walkers.read().get(id)?.state === 'walled';
  });
  const line =
    worst([...states.values(), ...(walled ? [walling(id)] : [])]) ??
    worst(
      moments.filter(({ key }) => {
        return hasStatus(key);
      })
    );
  const names = line && named({ ...home, ...line });

  return line && names ? { level: line.level, line: { ...line, names } } : null;
};

export { useTrouble };
