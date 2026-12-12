import { useEffect, useRef } from 'react';

import type { consoles, Outbound } from 'arm/hub';

import type { useLogContext } from 'arm/client/home/context/value/log-context';
import { named } from 'arm/client/home/context/value/named';

import { from } from './from';
import { noted } from './noted';
import { sent } from './sent';
import { shared } from './shared';

type Props = { hub: consoles.Console } & Pick<
  ReturnType<typeof useLogContext>,
  'begin' | 'write'
> &
  Parameters<typeof from>[0] &
  Omit<Parameters<typeof named>[0], 'arm' | 'values'>;

// Each note goes into the playing run named as the floor stands once the batch it came in is handed out, since a station reports its cell's cases right after the note; each new floor begins a run (D143).
const useRecord = (props: Props) => {
  const now = useRef(props);

  useEffect(() => {
    now.current = props;
  });

  useEffect(() => {
    let pile = shared();
    let floor: Parameters<typeof sent>[0] = now.current;
    const record = (message: Outbound) => {
      if (message.type === 'built') {
        pile = shared();
        now.current.begin(from(now.current));

        return;
      }

      const found = noted(message);

      // A note said again words a state on the badge, not a line (D188).
      if (!found || found.event.repeat) {
        return;
      }

      const { type: _, ...note } = found.event;
      const names = named({
        ...now.current,
        ...floor,
        ...note,
        arm: found.arm,
      });

      if (!names) {
        return;
      }

      now.current.write({
        ...note,
        arm: found.arm,
        at: Date.now(),
        names: {
          ...names,
          pallet: pile(names.pallet),
          receival: pile(names.receival),
        },
      });
    };

    return props.hub.listen((message) => {
      floor = sent(floor, message);
      queueMicrotask(() => {
        record(message);
      });
    });
  }, [props.hub]);
};

export { useRecord };
