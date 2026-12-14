import { useRef } from 'react';

import type { Fiber } from 'arm/three';

import type { Stays } from 'arm/client/home/stage/context';

import { useSceneContext } from 'arm/client/home/stage/scene/context';
import { useGrip } from 'arm/client/home/stage/scene/use-grip';

import { dragged } from './dragged';

type Event = Fiber.ThreeEvent<PointerEvent>;

// A press on what stays where it is (D164): once the pointer drags, it flashes red with why on the pile that keeps it, and the cursor says it can't move. Each step says whether it was this press's.
const useStuck = (id: string) => {
  const { flash, say } = useSceneContext();
  const view = useGrip();
  const stuck = useRef<{
    press: Event['nativeEvent'];
    said: boolean;
    stays: Stays;
  } | null>(null);

  return {
    press: (event: Event, stays: Stays | null) => {
      if (!stays) {
        return false;
      }

      stuck.current = { press: event.nativeEvent, said: false, stays };

      return true;
    },
    move: (event: Event) => {
      const now = stuck.current;

      if (!now) {
        return false;
      }

      if (now.said || !dragged({ at: event.nativeEvent, press: now.press })) {
        return true;
      }

      now.said = true;
      view.hold(true, 'not-allowed');
      flash(id);
      say(now.stays);

      return true;
    },
    up: () => {
      const was = stuck.current !== null;

      stuck.current = null;

      return was;
    },
  };
};

export { useStuck };
