import { useEffect, useRef } from 'react';

import type { Box } from 'arm/protocol';

import * as place from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

import { useRoom } from './use-room';

// How far one press of an arrow key raises or lowers an obstacle, in metres.
const STEP = 0.05;

const KEYS: Record<string, number> = { ArrowUp: STEP, ArrowDown: -STEP };

// With one selected, the up and down keys raise and lower it (D70), never into anything (D69).
const useKeys = () => {
  const { obstacles, place: put, selected } = useFloorContext();
  const room = useRoom();
  // What was last sent, until the hub's answer arrives, so presses in quick succession each add a step.
  const sentRef = useRef<Box | null>(null);

  useEffect(() => {
    sentRef.current = null;
  }, [obstacles]);

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const rise = Object.hasOwn(KEYS, event.key) ? KEYS[event.key] : 0;
      const box =
        sentRef.current?.id === selected
          ? sentRef.current
          : obstacles.find(({ id }) => {
              return id === selected;
            });
      const typing = (event.target as Element | null)?.closest(
        'input, textarea, select'
      );

      if (!rise || !box || typing) {
        return;
      }

      event.preventDefault();

      const moved = {
        ...box,
        min: { ...box.min, y: box.min.y + rise },
        max: { ...box.max, y: box.max.y + rise },
      };

      if (place.fits(room(), moved)) {
        sentRef.current = moved;
        put(moved);
      }
    };

    window.addEventListener('keydown', press);

    return () => {
      window.removeEventListener('keydown', press);
    };
  }, [obstacles, put, room, selected]);
};

export { useKeys };
