import type { Fiber } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';
import { onFloor } from 'arm/client/home/stage/scene/on-floor';
import { useHold } from 'arm/client/home/stage/scene/use-hold';

import { useHolding } from './use-holding';
import { useLetGo } from './use-let-go';
import { useMover } from './use-mover';
import { useStays } from './use-stays';

type Group = Fiber.ThreeElements['group'];

// Pressed, it's held by where the pointer met it, its anchor at `from`; dragged, the floor holds (D163) and the spot it would land on is outlined; let go, it goes there or back, and the floor goes on once the hub has answered. One that stays where it is flashes red instead, with why by the pointer (D164).
const useDrag = ({
  from,
  id,
  kind,
}: Parameters<typeof useMover>[0] & { from: { x: number; z: number } }) => {
  const { drag, grab, show } = useSceneContext();
  const view = useHold();
  const letGo = useLetGo();
  const { held, press } = useMover({ id, kind });
  const stays = useStays(id);
  const holding = useHolding();

  return {
    onPointerDown: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      const point = onFloor(event);

      if (!point) {
        return;
      }

      event.stopPropagation();
      (event.target as Element).setPointerCapture(event.pointerId);
      view.hold(true);

      const mover = press();

      if (!stays.press(event, mover.stays)) {
        grab({ event, from, id, kind, point, unit: mover.unit });
      }
    }) satisfies Group['onPointerDown'],
    onPointerMove: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      const now = held();
      const point = onFloor(event);

      if (stays.move(event) || !now || !point) {
        return;
      }

      holding.drag({ at: event.nativeEvent, press: now.press });
      drag({ point });
      show(now.find({ at: now.at }));
    }) satisfies Group['onPointerMove'],
    onPointerUp: ((event: Fiber.ThreeEvent<PointerEvent>) => {
      (event.target as Element).releasePointerCapture(event.pointerId);
      view.hold(false);

      const now = held();

      if (stays.up() || !now) {
        return;
      }

      show(null);
      void letGo({ event, id, landing: now.find({ at: now.at }) }).then(
        holding.end()
      );
    }) satisfies Group['onPointerUp'],
  };
};

export { useDrag };
