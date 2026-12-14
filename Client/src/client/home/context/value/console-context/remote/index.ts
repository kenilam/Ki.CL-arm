import { useCallback, useRef, useState, useSyncExternalStore } from 'react';

import { useMutation, useSubscription } from '@apollo/client/react';

import { useNotificationContext } from 'notification';

import {
  Kicl_ArmCapacityChangedDocument,
  Kicl_ArmFloorReserveDocument,
} from 'arm/generated/graphql';
import type { consoles } from 'arm/hub';

import type { Kind } from './constants';
import { notice } from './notice';
import { refused } from './refused';
import { useEndings } from './use-endings';

// Remote mode (D190, D211): the switch holds the visitor's wish, and the console says where the floor runs. Turning it on reserves a slot and moves the floor to the runner; each way it ends turns the wish off with a notice in the bell (D212). The free floors are counted while the page is open, since the switch is always in view (D219).
const useRemote = (hub: consoles.Console) => {
  const { push } = useNotificationContext();
  const side = useSyncExternalStore(hub.side.subscribe, hub.side.get);
  const [wish, setWish] = useState(false);
  const wished = useRef(false);
  const [reserve] = useMutation(Kicl_ArmFloorReserveDocument);
  const { data } = useSubscription(Kicl_ArmCapacityChangedDocument);

  const want = useCallback((on: boolean) => {
    wished.current = on;
    setWish(on);
  }, []);

  const end = useCallback(
    (kind: Kind) => {
      want(false);
      push(notice({ kind }));
    },
    [push, want]
  );

  useEndings({ hub, wished, end });

  const turnOn = useCallback(async () => {
    want(true);

    try {
      const { data } = await reserve();

      if (!wished.current || !data) {
        return;
      }

      hub.remote({ id: data.armFloorReserve.id });
    } catch (error) {
      if (!wished.current) {
        return;
      }

      end(refused({ error }));
    }
  }, [end, hub, reserve, want]);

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
  };
};

export { useRemote };
