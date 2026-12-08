import { useRef } from 'react';

import type { Fiber } from 'arm/three';

import type { Kind } from 'arm/client/home/kinds';

import { useSceneContext } from 'arm/client/home/stage/scene/context';
import { onFloor } from 'arm/client/home/stage/scene/on-floor';
import { useHold } from 'arm/client/home/stage/scene/use-hold';

import { MOVERS } from './movers';
import { useLetGo } from './use-let-go';

type Group = Fiber.ThreeElements['group'];

// Pressed, it's held by where the pointer met it, its anchor at `from`; dragged, the spot it would land on is outlined; let go, it goes there or back.
const useDrag = ({
  from,
  id,
  kind,
}: {
  from: { x: number; z: number };
  id: string;
  kind: Kind;
}) => {
  const { answered, drag, grab, moving, show } = useSceneContext();
  const { hold } = useHold();
  const letGo = useLetGo();
  const mover = useRef<ReturnType<(typeof MOVERS)[Kind]> | null>(null);
  const held = () => {
    const now = moving.current;
    const mine = now?.kind === kind && now.id === id && now.state === 'held';

    return mine && mover.current
      ? { at: now.at, find: mover.current.find }
      : null;
  };

  return {
    onPointerDown: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      const point = onFloor(event);

      if (!point) {
        return;
      }

      event.stopPropagation();
      (event.target as Element).setPointerCapture(event.pointerId);
      mover.current = MOVERS[kind]({ floor: answered, id });
      grab({ event, from, id, kind, point, unit: mover.current.unit });
      hold(true);
    }) satisfies Group['onPointerDown'],
    onPointerMove: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      const now = held();
      const point = onFloor(event);

      if (!now || !point) {
        return;
      }

      drag({ point });
      show(now.find({ at: now.at }));
    }) satisfies Group['onPointerMove'],
    onPointerUp: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      const now = held();

      if (!now) {
        return;
      }

      (event.target as Element).releasePointerCapture(event.pointerId);
      hold(false);
      show(null);
      letGo({ event, id, landing: now.find({ at: now.at }) });
    }) satisfies Group['onPointerUp'],
  };
};

export { useDrag };
