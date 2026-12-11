import type { Outbound } from 'arm/hub';

import { HISTORY } from './constants';
import { frames } from './frames';
import type { Readout } from './types';

/** The readout as a store its parts subscribe to, so nothing else renders each second (D186). The hub's reports are kept as they come, and the readout is told once a second with the page's frames. */
const store = () => {
  const listeners = new Set<() => void>();
  const page = frames();
  let reports = 0;
  let readout: Readout = {
    floor: null,
    pace: [],
    load: [],
    memory: [],
    frames: [],
    rate: 0,
    frame: 0,
    lows: { one: 0, tenth: 0 },
  };

  return {
    drawn: page.drawn,
    reported: (floor: Extract<Outbound, { type: 'stats' }>) => {
      reports += 1;
      readout = {
        ...readout,
        floor,
        pace: [...readout.pace, floor.pace].slice(-HISTORY.minute),
        load: [...readout.load, floor.load].slice(-HISTORY.minute),
        memory:
          reports % HISTORY.memory === 1
            ? [...readout.memory, floor.heap]
            : readout.memory,
      };
    },
    tell: (now: number) => {
      readout = { ...readout, ...page.read(now) };
      listeners.forEach((listener) => {
        listener();
      });
    },
    stats: {
      read: () => {
        return readout;
      },
      subscribe: (listener: () => void) => {
        listeners.add(listener);

        return () => {
          listeners.delete(listener);
        };
      },
    },
  };
};

export { store };
