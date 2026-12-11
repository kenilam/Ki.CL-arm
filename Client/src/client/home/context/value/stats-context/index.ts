import { useEffect, useState } from 'react';

import type { consoles } from 'arm/hub';

import { EVERY } from './constants';
import { store } from './store';

// How hard the page and the floor work, for the performance readout (D186): the hub's report once a second, and the page's frames, measured on each one it draws.
const useStatsContext = (hub: consoles.Console) => {
  const [stats] = useState(store);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'stats') {
        return;
      }

      stats.reported(message);
    });
  }, [hub, stats]);

  useEffect(() => {
    let frame = requestAnimationFrame(function drawn(now) {
      stats.drawn(now);
      frame = requestAnimationFrame(drawn);
    });
    const told = setInterval(() => {
      stats.tell(performance.now());
    }, EVERY);

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(told);
    };
  }, [stats]);

  return { stats: stats.stats };
};

export { useStatsContext };
export { HISTORY } from './constants';
export type { Readout } from './types';
