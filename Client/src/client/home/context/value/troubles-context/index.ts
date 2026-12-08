import { useEffect } from 'react';

import type { consoles } from 'arm/hub';

import { handlers } from './handlers';
import { useStore } from './use-store';

// What each arm is in trouble with, as the floor shows it (D142): its states while they last, and its moments until it's clicked. A new floor starts clean.
const useTroublesContext = (hub: consoles.Console) => {
  const store = useStore();

  useEffect(() => {
    const on = handlers(store);

    return hub.listen((message) => {
      if (message.type === 'built') {
        return store.clear();
      }

      if (message.type === 'event') {
        on(message.arm, message.event);
      }
    });
  }, [hub, store]);

  return { settle: store.settle, troubles: store.troubles };
};

export { useTroublesContext };
