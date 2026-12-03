import { useEffect } from 'react';

import type { Box } from 'arm/protocol';

import { Fiber, THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

import { useRoom } from 'arm/client/home/context';

import { centred, step } from './context';

type Keys = {
  box: Box;
  controls: { target: THREE.Vector3; update: () => void } | null;
};

// The selected obstacle's keys, as Unreal Engine's level editor has them.
const useKeys = () => {
  const { obstacles, place, remove, select, selected } = useFloorContext();
  const room = useRoom();
  const get = Fiber.useThree((state) => {
    return state.get;
  });

  useEffect(() => {
    const centre = ({ min, max }: Box) => {
      return new THREE.Vector3(
        (min.x + max.x) / 2,
        (min.y + max.y) / 2,
        (min.z + max.z) / 2
      );
    };
    const KEYS: Record<string, (keys: Keys) => void> = {
      // Drops it onto whatever is under it, or the floor (D69).
      End: ({ box }) => {
        const from = centre(box);
        const to = from.clone().setY((box.max.y - box.min.y) / 2);

        place(centred(box, step(room(), box, from, to)));
      },
      Delete: ({ box }) => {
        remove(box);
      },
      Backspace: ({ box }) => {
        remove(box);
      },
      // Turns the view round it.
      f: ({ box, controls }) => {
        controls?.target.copy(centre(box));
        controls?.update();
      },
      Escape: () => {
        select(null);
      },
    };
    const press = (event: KeyboardEvent) => {
      const box = obstacles.find(({ id }) => {
        return id === selected;
      });
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const typing = (event.target as Element | null)?.closest(
        'input, textarea, select'
      );

      if (
        !box ||
        typing ||
        event.defaultPrevented ||
        !Object.hasOwn(KEYS, key)
      ) {
        return;
      }

      event.preventDefault();
      KEYS[key]({
        box,
        controls: get().controls as unknown as Keys['controls'],
      });
    };

    window.addEventListener('keydown', press);

    return () => {
      window.removeEventListener('keydown', press);
    };
  }, [get, obstacles, place, remove, room, select, selected]);
};

export { useKeys };
