import { useEffect, useRef, useState } from 'react';

import type { Event } from 'arm/station/events';
import type { consoles } from 'arm/hub';

type Cell = Omit<Extract<Event, { type: 'cell' }>, 'type'>;

const ids = ({ aside, buffered, cases, holding, riders }: Cell) => {
  return [
    ...aside,
    '|',
    ...buffered,
    '|',
    ...cases.map(({ id, propped }) => {
      return propped ? `${id}/` : id;
    }),
    '|',
    ...riders.map(({ id }) => {
      return id;
    }),
    '|',
    holding?.id,
  ].join();
};

// Read every frame, so a ref; `stocked` goes up only when which cases a station has, which of them are propped on an edge, or which its buffer holds or queues, changes.
const useCellsContext = (hub: consoles.Console) => {
  const cells = useRef(new Map<string, Cell>());
  const had = useRef(new Map<string, string>());
  const [stocked, setStocked] = useState(0);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'event' || message.event.type !== 'cell') {
        return;
      }

      const { arm, event } = message;
      const now = ids(event);

      cells.current.set(arm, event);

      if (had.current.get(arm) === now) {
        return;
      }

      had.current.set(arm, now);
      setStocked((count) => {
        return count + 1;
      });
    });
  }, [hub]);

  return { cells, stocked };
};

export { useCellsContext };
