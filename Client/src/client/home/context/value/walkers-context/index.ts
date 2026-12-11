import { useEffect, useState } from 'react';

import type { consoles } from 'arm/hub';
import type { Obstacle } from 'arm/protocol';
import * as walker from 'arm/walker';

// Where each walker stands and what it's doing, as the hub last said (D188). Read every frame, so a store: a part that shows what changes less often subscribes, and redraws only when its part of it changes.
const useWalkersContext = (hub: consoles.Console) => {
  const [walkers] = useState(() => {
    let all = new Map<string, walker.Walker>();
    const listeners = new Set<() => void>();

    return {
      read: () => {
        return all;
      },
      set: (list: walker.Walker[]) => {
        all = new Map(
          list.map((one) => {
            return [one.id, one];
          })
        );
        listeners.forEach((listener) => {
          listener();
        });
      },
      subscribe: (listener: () => void) => {
        listeners.add(listener);

        return () => {
          listeners.delete(listener);
        };
      },
      // Where an obstacle stands now: a walker where it has walked to, any other where it was put.
      standing: (box: Obstacle): Obstacle => {
        const one = all.get(box.id);

        return one ? { ...walker.body(one), shape: box.shape } : box;
      },
    };
  });

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'walkers') {
        return;
      }

      walkers.set(message.walkers);
    });
  }, [hub, walkers]);

  return {
    walkers: { read: walkers.read, subscribe: walkers.subscribe },
    standing: walkers.standing,
    // A walker stands while it's dragged, and plans again from where it's put down.
    drag: (id: string | null) => {
      hub.send({ type: 'drag', id });
    },
  };
};

export { useWalkersContext };
