import { useCallback, useEffect, useRef } from 'react';

import type { consoles } from 'arm/hub';

import { type Answered, apply, type Change } from './apply';
import { UNANSWERED } from './constants';
import { useTell } from './use-tell';

// The visitor's changes to the stations and pallets wait their turn (D93): one edit is out at a time, and the next is applied to the floor the hub last answered, so a change made before the last was answered never undoes it. What can't be applied, and what the hub refuses, is told through the bell.
const useEditsContext = (hub: consoles.Console) => {
  const floor = useRef<Answered>(UNANSWERED);
  const queue = useRef<Change[]>([]);
  const out = useRef<number | null>(null);
  const sent = useRef(0);

  const tell = useTell();

  const next = useCallback(() => {
    while (out.current === null && queue.current.length) {
      const applied = apply({
        change: queue.current.shift()!,
        edit: sent.current + 1,
        floor: floor.current,
      });

      if ('reason' in applied) {
        tell(applied.reason);

        continue;
      }

      sent.current += 1;
      out.current = sent.current;
      hub.send(applied.message);
    }
  }, [hub, tell]);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type === 'board') {
        floor.current = { ...floor.current, targets: message.targets };

        return;
      }

      if (message.type === 'layouts') {
        const { lines, stations, structure } = message;

        floor.current = { ...floor.current, lines, stations, structure };
      }

      if (
        (message.type !== 'layouts' && message.type !== 'refused') ||
        message.edit !== out.current
      ) {
        return;
      }

      out.current = null;

      if (message.type === 'refused') {
        tell(message.reason);
      }

      next();
    });
  }, [hub, next, tell]);

  return {
    change: useCallback(
      (one: Change) => {
        queue.current.push(one);
        next();
      },
      [next]
    ),
  };
};

export { useEditsContext };
