import { useEffect, useRef } from 'react';

import type { Arms } from 'arm/edits';
import type { consoles } from 'arm/hub';
import type { Event } from 'arm/station/events';

type Carried = NonNullable<ReturnType<Arms['get']>>;

type Reported = Extract<Event, { type: 'cell' | 'pallet' | 'telemetry' }>;

type Reads = {
  [K in Reported['type']]: (
    event: Extract<Reported, { type: K }>,
    was: Carried
  ) => Carried;
};

const READS: Reads = {
  cell: ({ cases }, was) => {
    return { ...was, cases };
  },
  pallet: ({ at }, was) => {
    return { ...was, outbound: [...was.outbound, at] };
  },
  telemetry: ({ report }, was) => {
    return { ...was, joints: report.joints };
  },
};

const read = <K extends Reported['type']>(
  event: Extract<Reported, { type: K }>,
  was: Carried
) => {
  return (READS[event.type] as Reads[K])(event, was);
};

// What each arm last reported of what it carries, for checking a change as the hub does (D166); a ref, since its joints change every frame.
const useArms = (hub: consoles.Console) => {
  const arms = useRef<Arms>(new Map());

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'event' || !(message.event.type in READS)) {
        return;
      }

      const was = arms.current.get(message.arm) ?? {
        cases: [],
        outbound: [],
        joints: null,
      };

      arms.current.set(message.arm, read(message.event as Reported, was));
    });
  }, [hub]);

  return arms;
};

export { useArms };
