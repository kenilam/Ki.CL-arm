import { type RefObject, useEffect, useRef } from 'react';

import { useMutation } from '@apollo/client/react';

import { Kicl_ArmFloorReserveDocument } from 'arm/generated/graphql';
import type { consoles } from 'arm/hub';

import type { Kind } from './constants';
import { refused } from './refused';

// While remote mode is on, the floor is here and the tab is shown, a slot is reserved and the floor moved there: after the click, on the return from a hidden tab, after a close that was the hidden move (D214, D221), and after a runner stopped (D240).
const useReserve = ({
  hub,
  wish,
  wished,
  here,
  shown,
  end,
}: {
  hub: consoles.Console;
  wish: boolean;
  wished: RefObject<boolean>;
  here: boolean;
  shown: boolean;
  end: (kind: Kind) => void;
}) => {
  const [reserve] = useMutation(Kicl_ArmFloorReserveDocument);
  const reserving = useRef(false);

  useEffect(() => {
    if (!wish || !here || !shown || reserving.current) {
      return;
    }

    const move = async () => {
      reserving.current = true;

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
      } finally {
        reserving.current = false;
      }
    };

    void move();
  }, [end, here, hub, reserve, shown, wish, wished]);
};

export { useReserve };
