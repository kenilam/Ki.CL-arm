import { useEffect } from 'react';

import { Fiber } from 'arm/three';

import { useHomeContext } from 'arm/client/home/context';

import { KEYS, type Pressed } from './keys';

const useKeys = () => {
  const { obstacles, place, remove, room, select, selected, standing } =
    useHomeContext();
  const get = Fiber.useThree((state) => {
    return state.get;
  });

  useEffect(() => {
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
        controls: get().controls as unknown as Pressed['controls'],
        place,
        remove,
        room,
        select,
        standing,
      });
    };

    window.addEventListener('keydown', press);

    return () => {
      window.removeEventListener('keydown', press);
    };
  }, [get, obstacles, place, remove, room, select, selected, standing]);
};

export { useKeys };
