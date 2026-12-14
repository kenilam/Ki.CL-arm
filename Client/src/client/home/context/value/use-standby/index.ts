import { useEffect, useRef } from 'react';

import type { consoles } from 'arm/hub';

import type { useConsoleContext } from 'arm/client/home/context/value/console-context';

import { heard, none } from './heard';
import { notice } from './notice';

type Props = { hub: consoles.Console } & Pick<
  ReturnType<typeof useConsoleContext>,
  'remote'
> &
  Omit<Parameters<typeof notice>[0], 'machines' | 'standing'>;

// Each time units go from none standing by to some while the floor runs on our machines, why, in the bell (D213), heard from the hub's standby notes (D222). Every hub thread starts with none waiting, so a new floor or a move starts over.
const useStandby = (props: Props) => {
  const now = useRef(props);

  useEffect(() => {
    now.current = props;
  });

  useEffect(() => {
    let kept = none();

    const tell = () => {
      if (!kept.standing.size || props.hub.side.get().on !== 'remote') {
        return;
      }

      const found = notice({ ...now.current, ...kept });

      if (!found) {
        return;
      }

      now.current.remote.tell(found);
    };

    const unsubscribe = props.hub.side.subscribe(() => {
      kept = none();
    });
    const unlisten = props.hub.listen((message) => {
      const next = heard(kept, message);

      // The other units' notes come in the same batch, so the count waits for it to end.
      if (!kept.standing.size && next.standing.size) {
        queueMicrotask(tell);
      }

      kept = next;
    });

    return () => {
      unsubscribe();
      unlisten();
    };
  }, [props.hub]);
};

export { useStandby };
