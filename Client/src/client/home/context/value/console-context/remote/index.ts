import { useCallback, useRef, useState, useSyncExternalStore } from 'react';

import { useSubscription } from '@apollo/client/react';

import { useNotificationContext } from 'notification';

import { Kicl_ArmCapacityChangedDocument } from 'arm/generated/graphql';
import type { consoles } from 'arm/hub';

import type { Kind } from './constants';
import { notice } from './notice';
import { useEndings } from './use-endings';
import { useHidden } from './use-hidden';
import { useHour } from './use-hour';
import { useReserve } from './use-reserve';

// Remote mode (D190, D211): the switch holds the visitor's wish, and the console says where the floor runs. Turning it on reserves a slot and moves the floor to the runner; each way it ends turns the wish off with a notice in the bell (D212), and `tell` gives one that doesn't, as why units stand by (D213). The free floors are counted while the page is open, since the switch is always in view (D219).
const useRemote = (hub: consoles.Console) => {
  const { push } = useNotificationContext();
  const side = useSyncExternalStore(hub.side.subscribe, hub.side.get);
  const [wish, setWish] = useState(false);
  const wished = useRef(false);
  const { data } = useSubscription(Kicl_ArmCapacityChangedDocument);
  const { shown, away } = useHidden(hub);

  const want = useCallback((on: boolean) => {
    wished.current = on;
    setWish(on);
  }, []);

  const tell = useCallback(
    (said: Parameters<typeof notice>[0]) => {
      push(notice(said));
    },
    [push]
  );

  const end = useCallback(
    (kind: Kind) => {
      want(false);
      tell({ kind });
    },
    [tell, want]
  );

  useEndings({ hub, wished, away, end });
  useHour({ hub, end });
  useReserve({ hub, wish, wished, here: side.on === 'local', shown, end });

  const turnOn = useCallback(() => {
    want(true);
  }, [want]);

  const turnOff = useCallback(() => {
    want(false);
    hub.local();
  }, [hub, want]);

  return {
    capacity: data?.armCapacityChanged ?? null,
    side,
    wish,
    turnOn,
    turnOff,
    tell,
  };
};

export { useRemote };
