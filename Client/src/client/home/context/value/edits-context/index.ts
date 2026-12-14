import { useCallback, useEffect, useRef, useState } from 'react';

import type { consoles } from 'arm/hub';

import { type Answered, type Applied, apply, type Change } from './apply';
import { answered } from './answered';
import { UNANSWERED } from './constants';
import { heard, type Out, type Queued } from './heard';
import { useArms } from './use-arms';
import { useSpots } from './use-spots';
import { useTell } from './use-tell';

// The visitor's changes to the stations and pallets wait their turn (D93): one edit is out at a time, and the next is applied to the floor the hub last answered, so a change made before the last was answered never undoes it. A change settles once it's refused, by the page or the hub, or once the hub has taken it, with the message it went as; a refusal is told through the bell unless its control flashes instead (D116).
const useEditsContext = (hub: consoles.Console) => {
  const floor = useRef<Answered>(UNANSWERED);
  const waiting = useRef<Queued[]>([]);
  const out = useRef<Out>(null);
  const sent = useRef(0);
  const [settled, setSettled] = useState(true);
  const arms = useArms(hub);
  const tell = useTell();

  const next = useCallback(() => {
    while (out.current === null && waiting.current.length) {
      const queued = waiting.current.shift()!;
      const applied = apply({
        change: queued.change,
        edit: sent.current + 1,
        floor: { ...floor.current, arms: arms.current },
      });

      if ('reason' in applied) {
        queued.settle(applied);

        continue;
      }

      sent.current += 1;
      out.current = { ...queued, edit: sent.current, message: applied.message };
      hub.send(applied.message);
    }

    setSettled(out.current === null && !waiting.current.length);
  }, [arms, hub]);

  useEffect(() => {
    return hub.listen((message) => {
      floor.current = answered({ floor: floor.current, message });

      if (heard({ message, out })) {
        next();
      }
    });
  }, [hub, next]);

  return {
    arms,
    settled,
    ...useSpots(hub),
    queue: useCallback(
      (one: Change) => {
        return new Promise<Applied>((resolve) => {
          waiting.current.push({
            change: one,
            settle: (outcome) => {
              tell({ change: one, outcome });
              resolve(outcome);
            },
          });
          next();
        });
      },
      [next, tell]
    ),
  };
};

export { useEditsContext };
export { landings, LENGTHS } from './apply';
export { nearest } from './nearest';
